<template>
  <ContentWrap>
    <el-alert
      class="!mb-15px"
      type="info"
      :closable="false"
      show-icon
      title="列表与「设备总览」统计口径一致：仅展示已归属到叶子设备分类下的设备；未挂载到叶子分类的设备不会在总览卡片中计数，此处亦不展示。"
    />
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="90px"
    >
      <el-form-item label="设备名称" prop="deviceName">
        <el-input
          v-model="queryParams.deviceName"
          class="!w-240px"
          clearable
          placeholder="请输入设备名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="在线状态" prop="onlineStatus">
        <el-select
          v-model="queryParams.onlineStatus"
          class="!w-240px"
          clearable
          placeholder="请选择在线状态"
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
        <el-button v-if="showReturnBigscreen" type="primary" plain @click="goToBigscreen">
          <Icon class="mr-5px" icon="ep:monitor" />返回驾驶舱
        </el-button>
        <el-button @click="handleQuery"><Icon class="mr-5px" icon="ep:search" />搜索</el-button>
        <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" />重置</el-button>
        <el-button plain type="primary" @click="goDeviceOverview">
          <Icon class="mr-5px" icon="ep:monitor" />设备总览
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true">
      <el-table-column label="设备名称" align="center" prop="deviceName" min-width="160" />
      <el-table-column label="设备类型" align="center" prop="categoryName" min-width="120" />
      <el-table-column label="监测类型" align="center" prop="monitorType" min-width="160">
        <template #default="scope">
          {{ formatDeviceMonitorTypesDisplay(scope.row.monitorType) || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="连接属性" align="center" min-width="120">
        <template #default>
          {{ defaultConnectionLabel }}
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="onlineStatus" width="100">
        <template #default="scope">
          <el-tag :type="getStatusTag(scope.row.onlineStatus)">
            {{ getStatusLabel(scope.row.onlineStatus) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180"
      />
      <el-table-column label="操作" align="center" width="120">
        <template #default="scope">
          <el-button link type="primary" @click="openDeviceDetail(scope.row.id)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="handlePagination"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { SmartIotDeviceApi, SmartIotDeviceVO, SMART_IOT_ONLINE_STATUS_OPTIONS } from '@/api/smartiot/device'
import {
  SmartIotDeviceCategoryApi,
  SmartIotDeviceCategoryVO
} from '@/api/smartiot/device-category'
import { formatDeviceMonitorTypesDisplay } from '@/utils/smartiot/deviceMonitorType'

defineOptions({ name: 'SmartIotOnlineMonitor' })

const router = useRouter()
const route = useRoute()
const loading = ref(false)

const showReturnBigscreen = computed(
  () => route.query.fromBigscreen === '1' || route.query.fromBigscreen === 'true'
)
const goToBigscreen = () => {
  if (router.hasRoute('MesScreenBigscreen')) {
    router.push({ name: 'MesScreenBigscreen' })
  } else {
    router.push({ path: '/bigscreen/index' })
  }
}
const list = ref<SmartIotDeviceVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const statusOptions = SMART_IOT_ONLINE_STATUS_OPTIONS
const defaultConnectionLabel = '长连接设备'

const categoryTree = ref<SmartIotDeviceCategoryVO[]>([])
/** 与设备总览一致：仅叶子分类下的设备计入卡片，此处列表也按同一集合过滤 */
const filteredFullList = ref<SmartIotDeviceVO[]>([])

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  deviceName: '',
  onlineStatus: undefined as number | undefined
})

const collectLeafCategoryIds = (nodes: SmartIotDeviceCategoryVO[]): Set<number> => {
  const set = new Set<number>()
  const walk = (list: SmartIotDeviceCategoryVO[]) => {
    list.forEach((node) => {
      if (node.children?.length) {
        walk(node.children)
      } else if (node.id) {
        set.add(Number(node.id))
      }
    })
  }
  walk(nodes)
  return set
}

const leafCategoryIdSet = computed(() => collectLeafCategoryIds(categoryTree.value))

/** 驾驶舱等入口带 ?onlineStatus=1|2|3 时预填筛选 */
const applyOnlineStatusFromRoute = () => {
  const raw = route.query.onlineStatus
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    queryParams.onlineStatus = undefined
    return
  }
  const first = Array.isArray(raw) ? raw[0] : raw
  const n = Number(first)
  if (Number.isFinite(n) && [1, 2, 3].includes(n)) {
    queryParams.onlineStatus = n
  }
}

const getStatusLabel = (value?: number) =>
  statusOptions.find((item) => item.value === value)?.label || '-'
const getStatusTag = (value?: number) =>
  (statusOptions.find((item) => item.value === value)?.type || 'info') as any

const applyClientPagination = () => {
  const n = filteredFullList.value.length
  total.value = n
  const pageSize = Math.max(1, queryParams.pageSize)
  const maxPage = Math.max(1, Math.ceil(n / pageSize))
  if (queryParams.pageNo > maxPage) {
    queryParams.pageNo = maxPage
  }
  const start = (queryParams.pageNo - 1) * pageSize
  list.value = filteredFullList.value.slice(start, start + pageSize)
}

/** 拉全量满足筛选条件的设备（与总览单次 pageSize=200 一致，多页则循环） */
const fetchAllDevicesForFilter = async (): Promise<SmartIotDeviceVO[]> => {
  const acc: SmartIotDeviceVO[] = []
  let pageNo = 1
  const pageSize = 200
  let serverTotal = 0
  do {
    const data = await SmartIotDeviceApi.getDevicePage({
      pageNo,
      pageSize,
      deviceName: queryParams.deviceName || undefined,
      onlineStatus: queryParams.onlineStatus
    })
    serverTotal = Number(data.total ?? 0)
    acc.push(...(data.list || []))
    if (!(data.list || []).length) {
      break
    }
    pageNo += 1
  } while (acc.length < serverTotal && pageNo <= 50)
  return acc
}

const refetchFilteredList = async () => {
  loading.value = true
  try {
    if (!categoryTree.value.length) {
      categoryTree.value = await SmartIotDeviceCategoryApi.getSimpleDeviceCategoryList()
    }
    const raw = await fetchAllDevicesForFilter()
    const leaf = leafCategoryIdSet.value
    filteredFullList.value = raw.filter((d) => {
      const cid = Number(d.categoryId || 0)
      return cid > 0 && leaf.has(cid)
    })
    applyClientPagination()
  } finally {
    loading.value = false
  }
}

const handleQuery = async () => {
  queryParams.pageNo = 1
  await refetchFilteredList()
}

const resetQuery = async () => {
  queryFormRef.value?.resetFields()
  queryParams.onlineStatus = undefined
  queryParams.pageNo = 1
  await refetchFilteredList()
}

const handlePagination = () => {
  applyClientPagination()
}

const goDeviceOverview = () => {
  router.push('/smartiot/device/device')
}

const openDeviceDetail = (id?: number) => {
  if (!id) return
  router.push({ path: '/smartiot/device/detail', query: { id: String(id) } })
}

onMounted(() => {
  applyOnlineStatusFromRoute()
  refetchFilteredList()
})

watch(
  () => route.query.onlineStatus,
  async () => {
    applyOnlineStatusFromRoute()
    queryParams.pageNo = 1
    await refetchFilteredList()
  }
)
</script>
