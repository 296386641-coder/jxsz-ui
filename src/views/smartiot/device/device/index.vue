<template>
  <ContentWrap>
    <el-empty v-if="!loading && categoryCards.length === 0" description="暂无设备数据" />
    <div v-else v-loading="loading" class="device-overview-layout">
      <el-card shadow="never" class="device-overview-tree">
        <div class="device-overview-tree__header">
          <div class="device-overview-tree__title">设备分类</div>
          <el-button link type="primary" @click="handleSelectAll">全部</el-button>
        </div>
        <el-scrollbar class="device-overview-tree__scroll">
          <el-tree
            :data="treeOptions"
            node-key="id"
            highlight-current
            :current-node-key="selectedTreeId"
            :expand-on-click-node="false"
            :default-expanded-keys="defaultExpandedKeys"
            :props="{ label: 'label', children: 'children' }"
            @node-click="handleNodeClick"
          >
            <template #default="{ data }">
              <div
                class="device-overview-tree__node"
                :class="{ 'is-root': data.id === TREE_ROOT_ID }"
              >
                <span class="device-overview-tree__node-label">{{ data.label }}</span>
                <span class="device-overview-tree__node-count">{{ data.count }}</span>
              </div>
            </template>
          </el-tree>
        </el-scrollbar>
      </el-card>

      <div class="device-overview-main">
        <div class="device-overview-main__toolbar">
          <div class="device-overview-main__title">{{ currentTreeTitle }}</div>
          <div class="device-overview-main__meta">
            共 {{ filteredCategoryCards.length }} 个设备类型
          </div>
        </div>

        <div class="category-card-grid">
          <el-card
            v-for="category in filteredCategoryCards"
            :key="category.key"
            class="category-card"
            shadow="hover"
          >
            <div class="category-card__summary">
              <div class="category-card__media">
                <el-image
                  :src="category.image || defaultImage"
                  fit="cover"
                  class="category-card__image"
                  :preview-src-list="[category.image || defaultImage]"
                  preview-teleported
                >
                  <template #error>
                    <div class="category-card__image category-card__image--fallback">
                      <Icon icon="ep:picture" :size="34" />
                    </div>
                  </template>
                </el-image>
              </div>
              <div class="category-card__content">
                <div class="category-card__header">
                  <div class="category-card__header-main">
                    <div class="category-card__title">{{ category.categoryName }}</div>
                    <div class="category-card__subtitle">
                      监测类型：{{ category.monitorTypes.join(' / ') || '-' }}
                    </div>
                  </div>
                  <el-button link type="primary" @click="goCategoryDevices(category)">
                    展开详情
                  </el-button>
                </div>
                <div class="category-card__stats">
                  <div class="category-card__stat">
                    <span>设备总数</span>
                    <strong>{{ category.totalCount }}</strong>
                  </div>
                  <div class="category-card__stat">
                    <span>在线数</span>
                    <strong class="is-online">{{ category.onlineCount }}</strong>
                  </div>
                  <div class="category-card__stat">
                    <span>离线数</span>
                    <strong class="is-offline">{{ category.offlineCount }}</strong>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
          <el-empty
            v-if="!loading && filteredCategoryCards.length === 0"
            description="当前分类下暂无设备"
            class="category-card-grid__empty"
          />
        </div>
      </div>
    </div>
  </ContentWrap>
</template>

<script setup lang="ts">
import {
  normalizeSmartIotOnlineStatus,
  SmartIotDeviceApi,
  SmartIotDeviceVO
} from '@/api/smartiot/device'
import {
  SmartIotDeviceCategoryApi,
  SmartIotDeviceCategoryVO
} from '@/api/smartiot/device-category'

defineOptions({ name: 'SmartIotDevice' })

const TREE_ROOT_ID = 0

type DeviceCategoryCard = {
  key: string
  categoryId?: number
  categoryName: string
  image: string
  totalCount: number
  onlineCount: number
  offlineCount: number
  monitorTypes: string[]
}

type DeviceCategoryTreeOption = {
  id: number
  label: string
  count: number
  children?: DeviceCategoryTreeOption[]
}

const router = useRouter()
const loading = ref(false)
const rawList = ref<SmartIotDeviceVO[]>([])
const categoryTree = ref<SmartIotDeviceCategoryVO[]>([])
const defaultImage = '/logo.gif'
const selectedTreeId = ref<number>(TREE_ROOT_ID)

const leafCategoryIdSetMap = computed<Record<number, Set<number>>>(() => {
  const map: Record<number, Set<number>> = {}

  const walk = (node: SmartIotDeviceCategoryVO): Set<number> => {
    const currentId = Number(node.id || 0)
    if (!node.children?.length) {
      const currentSet = new Set<number>()
      if (currentId) {
        currentSet.add(currentId)
      }
      map[currentId] = currentSet
      return currentSet
    }

    const childSet = new Set<number>()
    node.children.forEach((child) => {
      walk(child).forEach((id) => childSet.add(id))
    })
    map[currentId] = childSet
    return childSet
  }

  categoryTree.value.forEach((node) => {
    walk(node).forEach(() => undefined)
  })

  map[TREE_ROOT_ID] = new Set(
    Object.values(map)
      .flatMap((item) => Array.from(item))
      .filter((id) => id !== TREE_ROOT_ID)
  )

  return map
})

const categoryCards = computed<DeviceCategoryCard[]>(() => {
  const leafCategories: SmartIotDeviceCategoryVO[] = []
  const walk = (list: SmartIotDeviceCategoryVO[]) => {
    list
      .slice()
      .sort((a, b) => Number(a.sort || 0) - Number(b.sort || 0))
      .forEach((item) => {
        if (item.children?.length) {
          walk(item.children)
          return
        }
        leafCategories.push(item)
      })
  }
  walk(categoryTree.value)

  const cards = leafCategories.map<DeviceCategoryCard>((category) => ({
    key: String(category.id),
    categoryId: category.id,
    categoryName: category.name || '未分类设备',
    image: category.imageUrl || '',
    totalCount: 0,
    onlineCount: 0,
    offlineCount: 0,
    monitorTypes: (category.monitorTypeList || [])
      .map((monitorItem) => monitorItem.monitorType?.trim())
      .filter((monitorItem): monitorItem is string => !!monitorItem)
  }))

  const cardMap = cards.reduce(
    (acc, item) => {
      acc[item.key] = item
      return acc
    },
    {} as Record<string, DeviceCategoryCard>
  )

  rawList.value.forEach((item) => {
    const current = cardMap[String(item.categoryId || '')]
    if (!current) {
      return
    }
    current.totalCount += 1
    if (normalizeSmartIotOnlineStatus(item.onlineStatus) === 1) {
      current.onlineCount += 1
    } else {
      current.offlineCount += 1
    }
    if (!current.image && item.picUrl) {
      current.image = item.picUrl
    }
  })

  return cards
})

const cardCountMap = computed<Record<number, number>>(() => {
  return categoryCards.value.reduce(
    (acc, item) => {
      const id = Number(item.categoryId || 0)
      if (id) {
        acc[id] = item.totalCount
      }
      return acc
    },
    {} as Record<number, number>
  )
})

const buildTreeOptions = (list: SmartIotDeviceCategoryVO[]): DeviceCategoryTreeOption[] => {
  return list
    .slice()
    .sort((a, b) => Number(a.sort || 0) - Number(b.sort || 0))
    .map((item) => {
      const children = item.children?.length ? buildTreeOptions(item.children) : undefined
      const currentIds = leafCategoryIdSetMap.value[Number(item.id || 0)] || new Set<number>()
      const count = Array.from(currentIds).reduce(
        (sum, id) => sum + Number(cardCountMap.value[id] || 0),
        0
      )
      return {
        id: Number(item.id || 0),
        label: item.name || '未命名分类',
        count,
        children
      }
    })
}

const treeOptions = computed<DeviceCategoryTreeOption[]>(() => [
  {
    id: TREE_ROOT_ID,
    label: '全部设备类型',
    count: categoryCards.value.reduce((sum, item) => sum + item.totalCount, 0),
    children: buildTreeOptions(categoryTree.value)
  }
])

const defaultExpandedKeys = computed<number[]>(() =>
  treeOptions.value.flatMap((item) => [item.id, ...(item.children || []).map((child) => child.id)])
)

const currentTreeTitle = computed(() => {
  const findLabel = (list: DeviceCategoryTreeOption[]): string | undefined => {
    for (const item of list) {
      if (item.id === selectedTreeId.value) {
        return item.label
      }
      if (item.children?.length) {
        const result = findLabel(item.children)
        if (result) {
          return result
        }
      }
    }
    return undefined
  }
  return findLabel(treeOptions.value) || '全部设备类型'
})

const filteredCategoryCards = computed<DeviceCategoryCard[]>(() => {
  if (selectedTreeId.value === TREE_ROOT_ID) {
    return categoryCards.value
  }
  const allowedIds = leafCategoryIdSetMap.value[selectedTreeId.value]
  if (!allowedIds?.size) {
    return categoryCards.value.filter((item) => Number(item.categoryId) === selectedTreeId.value)
  }
  return categoryCards.value.filter((item) => allowedIds.has(Number(item.categoryId || 0)))
})

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotDeviceApi.getDevicePage({
      pageNo: 1,
      pageSize: 200
    })
    rawList.value = data.list || []
  } finally {
    loading.value = false
  }
}

const goCategoryDevices = (category: DeviceCategoryCard) => {
  router.push({
    name: 'SmartIotDeviceCategoryDetail',
    query: {
      categoryId: category.categoryId,
      categoryName: category.categoryName
    }
  })
}

const handleNodeClick = (data: DeviceCategoryTreeOption) => {
  selectedTreeId.value = Number(data.id || TREE_ROOT_ID)
}

const handleSelectAll = () => {
  selectedTreeId.value = TREE_ROOT_ID
}

onMounted(async () => {
  categoryTree.value = await SmartIotDeviceCategoryApi.getSimpleDeviceCategoryList()
  await getList()
})
</script>

<style scoped lang="scss">
.device-overview-layout {
  display: grid;
  grid-template-columns: 228px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

.device-overview-tree {
  position: sticky;
  top: 0;

  :deep(.el-card__body) {
    padding: 14px 0 10px;
  }
}

.device-overview-tree__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 14px 10px;
  border-bottom: 1px solid #edf1f7;
}

.device-overview-tree__title {
  font-size: 15px;
  font-weight: 600;
  color: #24324a;
}

.device-overview-tree__scroll {
  max-height: calc(100vh - 220px);
  padding: 8px 8px 0;
}

.device-overview-tree__node {
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 6px 0 0;
}

.device-overview-tree__node-label {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.device-overview-tree__node-count {
  flex: 0 0 auto;
  min-width: 24px;
  padding: 0 8px;
  line-height: 22px;
  font-size: 12px;
  color: #3b82f6;
  text-align: center;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.1);
}

.device-overview-main {
  min-width: 0;
}

.device-overview-main__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
  padding: 0 2px;
}

.device-overview-main__title {
  font-size: 17px;
  font-weight: 600;
  color: #24324a;
}

.device-overview-main__meta {
  font-size: 12px;
  color: #8a94a6;
}

.category-card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.category-card-grid__empty {
  grid-column: 1 / -1;
  padding: 36px 0;
}

.category-card {
  min-width: 0;

  :deep(.el-card__body) {
    min-height: 178px;
    padding: 14px;
  }
}

.category-card__summary {
  display: flex;
  gap: 12px;
  align-items: stretch;
}

.category-card__media {
  flex: 0 0 126px;
}

.category-card__image {
  width: 126px;
  height: 126px;
  border-radius: 14px;
  overflow: hidden;
  background: linear-gradient(180deg, #eef5fd 0%, #e4f1ff 100%);
  box-shadow: inset 0 0 0 1px rgba(47, 124, 246, 0.06);
}

.category-card__image--fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
}

.category-card__content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.category-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.category-card__header-main {
  min-width: 0;
}

.category-card__title {
  font-size: 17px;
  font-weight: 600;
  color: #303133;
  line-height: 1.25;
}

.category-card__subtitle {
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.45;
  color: #7b8794;
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.category-card__stats {
  margin-top: auto;
  display: grid;
  grid-template-columns: repeat(3, minmax(72px, 1fr));
  gap: 8px;
}

.category-card__stat {
  min-height: 68px;
  padding: 10px 8px;
  border-radius: 12px;
  background: linear-gradient(180deg, #f8fbff 0%, #f2f6fb 100%);
  box-shadow: inset 0 0 0 1px rgba(148, 163, 184, 0.12);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 6px;
  text-align: center;
}

.category-card__stat span {
  line-height: 1.4;
  font-size: 12px;
  color: #8a94a6;
  white-space: normal;
}

.category-card__stat strong {
  line-height: 1;
  font-size: 24px;
  font-weight: 700;
  color: #303133;
}

.category-card__stat .is-online {
  color: #67c23a;
}

.category-card__stat .is-offline {
  color: #f56c6c;
}

@media (min-width: 1700px) {
  .category-card-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1500px) {
  .category-card-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 992px) {
  .device-overview-layout {
    grid-template-columns: 1fr;
  }

  .device-overview-tree {
    position: static;
  }

  .device-overview-tree__scroll {
    max-height: none;
  }
}

@media (max-width: 768px) {
  .category-card__summary {
    flex-direction: column;
  }

  .category-card__media,
  .category-card__image {
    width: 100%;
    height: 220px;
  }

  .category-card__stats {
    margin-top: 16px;
    grid-template-columns: 1fr;
  }

  .device-overview-main__toolbar {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
