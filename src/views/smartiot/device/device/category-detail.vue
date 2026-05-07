<template>
  <ContentWrap>
    <div class="device-category-page__header">
      <div>
        <div class="device-category-page__title">{{ pageTitle }}</div>
        <div class="device-category-page__desc">
          支持按设备名称、设备编号、设备类型、监测类型、设备状态检索，并可切换卡片或列表展示。
        </div>
      </div>
      <div class="device-category-page__actions">
        <el-radio-group v-model="viewMode">
          <el-radio-button label="card">卡片展示</el-radio-button>
          <el-radio-button label="table">列表展示</el-radio-button>
        </el-radio-group>
        <el-button @click="router.back()">返回</el-button>
      </div>
    </div>
  </ContentWrap>

  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="80px"
    >
      <el-form-item label="设备名称" prop="deviceName">
        <el-input
          v-model="queryParams.deviceName"
          class="!w-220px"
          clearable
          placeholder="请输入设备名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="设备编号" prop="deviceNo">
        <el-input
          v-model="queryParams.deviceNo"
          class="!w-220px"
          clearable
          placeholder="请输入设备编号"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="设备类型" prop="categoryId">
        <el-tree-select
          v-model="queryParams.categoryId"
          :data="categoryTree"
          :props="{ label: 'name', value: 'id' }"
          class="!w-220px"
          check-strictly
          clearable
          default-expand-all
          node-key="id"
          placeholder="请选择设备类型"
        />
      </el-form-item>
      <el-form-item label="监测类型" prop="monitorType">
        <el-select
          v-model="queryParams.monitorType"
          class="!w-220px"
          clearable
          filterable
          placeholder="请选择监测类型"
        >
          <el-option v-for="item in monitorTypeOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="设备状态" prop="onlineStatus">
        <el-select
          v-model="queryParams.onlineStatus"
          class="!w-180px"
          clearable
          placeholder="请选择设备状态"
        >
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button class="business-blue-btn" @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />搜索
        </el-button>
        <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" />重置</el-button>
        <el-button plain type="primary" @click="openForm('create')">
          <Icon class="mr-5px" icon="ep:plus" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap v-if="viewMode === 'card'">
    <el-empty v-if="!loading && deviceList.length === 0" description="暂无设备数据" />
    <div v-else v-loading="loading" class="device-card-grid">
      <el-card v-for="device in deviceList" :key="device.id" class="device-card" shadow="hover">
        <div class="device-card__media">
          <el-image
            :src="device.picUrl || currentCategoryImage || defaultImage"
            fit="cover"
            class="device-card__image"
            :preview-src-list="[device.picUrl || currentCategoryImage || defaultImage]"
            preview-teleported
          >
            <template #error>
              <div class="device-card__image device-card__image--fallback">
                <Icon icon="ep:picture" :size="28" />
              </div>
            </template>
          </el-image>
        </div>
        <div class="device-card__top">
          <div>
            <div class="device-card__name">{{ device.deviceName || '-' }}</div>
            <div class="device-card__no">设备编号：{{ device.deviceNo || '-' }}</div>
          </div>
          <el-tag :type="getStatusTag(device.onlineStatus)">
            {{ getStatusLabel(device.onlineStatus) }}
          </el-tag>
        </div>
        <div class="device-card__meta">
          <div><span>设备类型</span><span>{{ device.categoryName || '-' }}</span></div>
          <div>
            <span>监测类型</span><span>{{ formatDeviceMonitorTypesDisplay(device.monitorType) || '-' }}</span>
          </div>
          <div><span>设备点位</span><span>{{ device.pointName || '-' }}</span></div>
          <div><span>经纬度</span><span>{{ formatLocation(device) }}</span></div>
        </div>
        <div class="device-card__remark">{{ device.remark || '暂无设备说明' }}</div>
        <div class="device-card__actions">
          <el-button link type="primary" @click="goDeviceDetail(device.id)">查看数据</el-button>
          <el-button link type="primary" @click="openForm('update', device.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(device.id!)">删除</el-button>
        </div>
      </el-card>
    </div>
  </ContentWrap>

  <ContentWrap v-else>
    <el-table v-loading="loading" :data="deviceList" stripe>
      <el-table-column label="设备图片" min-width="120">
        <template #default="scope">
          <el-image
            :src="scope.row.picUrl || currentCategoryImage || defaultImage"
            fit="cover"
            class="device-table-image"
            :preview-src-list="[scope.row.picUrl || currentCategoryImage || defaultImage]"
            preview-teleported
          />
        </template>
      </el-table-column>
      <el-table-column label="设备名称" prop="deviceName" min-width="160" />
      <el-table-column label="设备编号" prop="deviceNo" min-width="160" />
      <el-table-column label="设备类型" prop="categoryName" min-width="160" />
      <el-table-column label="监测类型" prop="monitorType" min-width="200">
        <template #default="scope">
          {{ formatDeviceMonitorTypesDisplay(scope.row.monitorType) || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="设备状态" min-width="120">
        <template #default="scope">
          <el-tag :type="getStatusTag(scope.row.onlineStatus)">
            {{ getStatusLabel(scope.row.onlineStatus) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="设备点位" prop="pointName" min-width="160" />
      <el-table-column label="经纬度" min-width="180">
        <template #default="scope">{{ formatLocation(scope.row) }}</template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" min-width="180">
        <template #default="scope">
          <el-button link type="primary" @click="goDeviceDetail(scope.row.id)">查看数据</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <DeviceForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import {
  SmartIotDeviceApi,
  SmartIotDeviceVO,
  SMART_IOT_ONLINE_STATUS_OPTIONS
} from '@/api/smartiot/device'
import {
  SmartIotDeviceCategoryApi,
  SmartIotDeviceCategoryVO
} from '@/api/smartiot/device-category'
import DeviceForm from './DeviceForm.vue'
import { deviceMonitorTypesInclude, formatDeviceMonitorTypesDisplay } from '@/utils/smartiot/deviceMonitorType'

defineOptions({ name: 'SmartIotDeviceCategoryDetail' })

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const message = useMessage()

const loading = ref(false)
const queryFormRef = ref()
const formRef = ref()
const viewMode = ref<'card' | 'table'>('card')
const rawDeviceList = ref<SmartIotDeviceVO[]>([])
const categoryTree = ref<SmartIotDeviceCategoryVO[]>([])
const defaultImage = '/logo.gif'
const statusOptions = SMART_IOT_ONLINE_STATUS_OPTIONS

const initialCategoryId = computed(() => {
  const value = Number(route.query.categoryId || 0)
  return value || undefined
})

const queryParams = reactive({
  pageNo: 1,
  pageSize: 200,
  deviceName: '',
  deviceNo: '',
  categoryId: undefined as number | undefined,
  monitorType: '',
  onlineStatus: undefined as number | undefined
})

const getStatusLabel = (value?: number) =>
  statusOptions.find((item) => item.value === value)?.label || '-'
const getStatusTag = (value?: number) =>
  (statusOptions.find((item) => item.value === value)?.type || 'info') as any

const formatLocation = (item: SmartIotDeviceVO) =>
  item.longitude && item.latitude ? `${item.longitude}, ${item.latitude}` : '-'

const findCategoryById = (
  list: SmartIotDeviceCategoryVO[],
  id?: number
): SmartIotDeviceCategoryVO | undefined => {
  if (!id) {
    return undefined
  }
  for (const item of list) {
    if (item.id === id) {
      return item
    }
    const matched = findCategoryById(item.children || [], id)
    if (matched) {
      return matched
    }
  }
  return undefined
}

const collectMonitorTypes = (list: SmartIotDeviceCategoryVO[]) => {
  const values: string[] = []
  const walk = (nodes: SmartIotDeviceCategoryVO[]) => {
    nodes.forEach((node) => {
      ;(node.monitorTypeList || []).forEach((item) => {
        const value = item.monitorType?.trim()
        if (value && !values.includes(value)) {
          values.push(value)
        }
      })
      if (node.children?.length) {
        walk(node.children)
      }
    })
  }
  walk(list)
  return values
}

const currentCategory = computed(() => findCategoryById(categoryTree.value, queryParams.categoryId))

const currentCategoryImage = computed(() => currentCategory.value?.imageUrl || '')

const pageTitle = computed(() => `${currentCategory.value?.name || route.query.categoryName || '设备'}详情`)

const monitorTypeOptions = computed(() => {
  if (currentCategory.value) {
    return collectMonitorTypes([currentCategory.value])
  }
  return collectMonitorTypes(categoryTree.value)
})

const deviceList = computed(() =>
  rawDeviceList.value
    .filter((item) => !queryParams.deviceName || (item.deviceName || '').includes(queryParams.deviceName))
    .filter((item) => !queryParams.deviceNo || (item.deviceNo || '').includes(queryParams.deviceNo))
    .filter((item) => !queryParams.categoryId || item.categoryId === queryParams.categoryId)
    .filter(
      (item) =>
        !queryParams.monitorType || deviceMonitorTypesInclude(item.monitorType, queryParams.monitorType)
    )
    .filter((item) => !queryParams.onlineStatus || item.onlineStatus === queryParams.onlineStatus)
)

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotDeviceApi.getDevicePage({
      pageNo: 1,
      pageSize: 200
    })
    rawDeviceList.value = data.list || []
  } finally {
    loading.value = false
  }
}

const handleQuery = async () => {
  await getList()
}

const resetQuery = async () => {
  queryFormRef.value?.resetFields()
  queryParams.categoryId = initialCategoryId.value
  await getList()
}

watch(
  () => [queryParams.categoryId, monitorTypeOptions.value.join('|')],
  () => {
    if (queryParams.monitorType && !monitorTypeOptions.value.includes(queryParams.monitorType)) {
      queryParams.monitorType = ''
    }
  }
)

const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const goDeviceDetail = (id?: number) => {
  if (!id) {
    return
  }
  router.push({ name: 'SmartIotDeviceDetail', query: { id } })
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotDeviceApi.deleteDevice(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  categoryTree.value = await SmartIotDeviceCategoryApi.getSimpleDeviceCategoryList()
  queryParams.categoryId = initialCategoryId.value
  await getList()
})
</script>

<style scoped lang="scss">
.device-category-page__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.device-category-page__title {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
}

.device-category-page__desc {
  margin-top: 6px;
  color: #6b7280;
}

.device-category-page__actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.device-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 18px;
}

.device-card {
  border-radius: 16px;
  border: 1px solid #dbe7ff;
}

.device-card__media {
  margin-bottom: 16px;
}

.device-card__image {
  width: 100%;
  height: 180px;
  border-radius: 12px;
  overflow: hidden;
  background: linear-gradient(180deg, #f8fbff 0%, #eef4ff 100%);
}

.device-card__image--fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
}

.device-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.device-card__name {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.device-card__no {
  margin-top: 6px;
  color: #909399;
}

.device-card__meta {
  margin-top: 16px;
  display: grid;
  gap: 10px;
}

.device-card__meta div {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: 8px;
  color: #606266;
}

.device-card__meta div span:last-child {
  color: #303133;
  word-break: break-all;
}

.device-card__remark {
  margin-top: 14px;
  min-height: 44px;
  color: #7b8794;
  line-height: 1.6;
}

.device-card__actions {
  margin-top: 16px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.device-table-image {
  width: 72px;
  height: 72px;
  border-radius: 10px;
  overflow: hidden;
}

.business-blue-btn {
  --el-button-bg-color: #2563eb;
  --el-button-border-color: #2563eb;
  --el-button-hover-bg-color: #1d4ed8;
  --el-button-hover-border-color: #1d4ed8;
  --el-button-active-bg-color: #1e40af;
  --el-button-active-border-color: #1e40af;
  --el-button-text-color: #ffffff;
}

@media (max-width: 768px) {
  .device-category-page__header {
    flex-direction: column;
  }

  .device-category-page__actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .device-card-grid {
    grid-template-columns: 1fr;
  }
}
</style>
