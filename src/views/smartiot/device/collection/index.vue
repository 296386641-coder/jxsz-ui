<template>
  <ContentWrap class="collection-page">
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="collection-query-form"
      label-width="90px"
    >
      <el-form-item label="设备分类" prop="categoryId">
        <el-select
          v-model="queryParams.categoryId"
          class="!w-240px"
          clearable
          filterable
          placeholder="请选择"
        >
          <el-option
            v-for="item in categoryOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="监测类型" prop="monitorType">
        <el-select
          v-model="queryParams.monitorType"
          class="!w-240px"
          clearable
          filterable
          placeholder="请选择监测类型"
        >
          <el-option v-for="item in monitorTypeOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="采集时间" prop="collectTimeRange">
        <el-date-picker
          v-model="queryParams.collectTimeRange"
          class="!w-320px"
          end-placeholder="结束时间"
          range-separator="-"
          start-placeholder="开始时间"
          type="daterange"
          value-format="YYYY-MM-DD"
        />
      </el-form-item>
      <el-form-item label="设备名称" prop="deviceId">
        <el-select
          v-model="queryParams.deviceId"
          class="!w-240px"
          clearable
          filterable
          placeholder="请选择"
        >
          <el-option
            v-for="item in deviceOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="通道编码" prop="channelNo">
        <el-select
          v-model="queryParams.channelNo"
          class="!w-240px"
          clearable
          filterable
          placeholder="请选择"
        >
          <el-option
            v-for="item in channelOptions"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="终端编码" prop="deviceNo">
        <el-select
          v-model="queryParams.deviceNo"
          class="!w-240px"
          clearable
          filterable
          placeholder="请选择"
        >
          <el-option
            v-for="item in deviceNoOptions"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item class="collection-query-form__actions">
        <el-button class="business-blue-btn" @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />搜索
        </el-button>
        <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" />重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <div class="mb-16px flex flex-wrap gap-12px">
      <el-button plain type="primary" class="business-blue-btn is-plain" @click="openForm('create')">
        <Icon class="mr-5px" icon="ep:plus" />新增
      </el-button>
      <el-button @click="handleExport"><Icon class="mr-5px" icon="ep:download" />导出</el-button>
    </div>
    <el-table v-loading="loading" :data="pageList" :show-overflow-tooltip="true" :stripe="true">
      <el-table-column label="设备分类" align="center" min-width="140">
        <template #default="scope">
          {{ scope.row.categoryName || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="监测类型" align="center" prop="monitorType" min-width="120" />
      <el-table-column label="设备名称" align="center" prop="deviceName" min-width="150" />
      <el-table-column label="通道编码" align="center" prop="channelNo" min-width="120" />
      <el-table-column label="终端编码" align="center" prop="deviceNo" min-width="140" />
      <el-table-column label="数据值" align="center" min-width="120">
        <template #default="scope">
          {{ formatCollectionValue(scope.row) }}{{ isLampStatusType(scope.row.monitorType) ? '' : ` ${scope.row.unit || ''}` }}
        </template>
      </el-table-column>
      <el-table-column label="基地名称" align="center" prop="baseName" min-width="120" />
      <el-table-column label="地块名称" align="center" prop="plotName" min-width="120" />
      <el-table-column label="采集时间" align="center" width="180">
        <template #default="scope">
          {{ formatCollectTime(scope.row.collectTime) || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="160">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="filteredList.length"
      @pagination="handlePageChange"
    />
  </ContentWrap>
  <DataCollectionForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { formatDate } from '@/utils/formatTime'
import { SmartIotDeviceApi, SmartIotOptionVO } from '@/api/smartiot/device'
import {
  SmartIotDeviceCategoryApi,
  SmartIotDeviceCategoryVO
} from '@/api/smartiot/device-category'
import {
  SmartIotDataCollectionApi,
  SmartIotDataCollectionVO
} from '@/api/smartiot/collection'
import DataCollectionForm from './DataCollectionForm.vue'

defineOptions({ name: 'SmartIotDataCollection' })

type CollectionRow = SmartIotDataCollectionVO & {
  categoryId?: number
  categoryName?: string
  channelNo?: string
  deviceNo?: string
}

const { t } = useI18n()
const message = useMessage()
const loading = ref(false)
const rawList = ref<CollectionRow[]>([])
const queryFormRef = ref()
const formRef = ref()
const categoryTree = ref<SmartIotDeviceCategoryVO[]>([])
const deviceList = ref<SmartIotOptionVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  categoryId: undefined as number | undefined,
  monitorType: '',
  collectTimeRange: [] as string[],
  deviceId: undefined as number | undefined,
  channelNo: '',
  deviceNo: ''
})
const lampStatusTypes = ['诱虫灯状态', '风扇状态']

const normalizeTimeNumber = (value?: string | number | Date) => {
  if (value === undefined || value === null || value === '') {
    return 0
  }
  if (typeof value === 'number') {
    return value < 1000000000000 ? value * 1000 : value
  }
  if (value instanceof Date) {
    return value.getTime()
  }
  const raw = String(value).trim()
  if (/^\d{10,13}$/.test(raw)) {
    const numeric = Number(raw)
    return raw.length === 10 ? numeric * 1000 : numeric
  }
  const parsed = new Date(raw).getTime()
  return Number.isNaN(parsed) ? 0 : parsed
}

const formatCollectTime = (value?: string | number | Date, format = 'YYYY-MM-DD HH:mm:ss') => {
  const time = normalizeTimeNumber(value)
  if (!time) {
    return value ? String(value) : ''
  }
  return formatDate(new Date(time), format)
}

const categoryOptions = computed(() => {
  const values: SmartIotDeviceCategoryVO[] = []
  const walk = (list: SmartIotDeviceCategoryVO[]) => {
    list.forEach((item) => {
      if (!item.children?.length) {
        values.push(item)
      } else {
        walk(item.children)
      }
    })
  }
  walk(categoryTree.value)
  return values
})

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
        const monitorType = item.monitorType?.trim()
        if (monitorType && !values.includes(monitorType)) {
          values.push(monitorType)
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

const monitorTypeOptions = computed(() => {
  const currentCategory = findCategoryById(categoryTree.value, queryParams.categoryId)
  if (currentCategory) {
    return collectMonitorTypes([currentCategory])
  }
  return collectMonitorTypes(categoryTree.value)
})

const baseDeviceOptions = computed(() =>
  deviceList.value.filter((item) => {
    if (queryParams.categoryId && item.categoryId !== queryParams.categoryId) {
      return false
    }
    if (
      queryParams.monitorType &&
      !getDeviceMonitorTypes(item.categoryId).includes(queryParams.monitorType)
    ) {
      return false
    }
    return true
  })
)

const channelOptions = computed(() =>
  Array.from(new Set(baseDeviceOptions.value.map((item) => item.channelNo).filter(Boolean) as string[]))
)

const deviceNoOptions = computed(() =>
  Array.from(new Set(baseDeviceOptions.value.map((item) => item.deviceNo).filter(Boolean) as string[]))
)

const deviceOptions = computed(() =>
  baseDeviceOptions.value.filter((item) => {
    if (queryParams.channelNo && item.channelNo !== queryParams.channelNo) {
      return false
    }
    if (queryParams.deviceNo && item.deviceNo !== queryParams.deviceNo) {
      return false
    }
    return true
  })
)

const deviceMap = computed(() =>
  deviceList.value.reduce(
    (acc, item) => {
      acc[item.id] = item
      return acc
    },
    {} as Record<number, SmartIotOptionVO>
  )
)

const getDeviceMonitorTypes = (categoryId?: number) => {
  const category = findCategoryById(categoryTree.value, categoryId)
  return (category?.monitorTypeList || [])
    .map((item) => item.monitorType?.trim())
    .filter((item): item is string => !!item)
}

const isLampStatusType = (monitorType?: string) => lampStatusTypes.includes(monitorType || '')

const formatCollectionValue = (item: CollectionRow) =>
  isLampStatusType(item.monitorType) ? (String(item.value ?? '') === '1' ? '开' : '关') : item.value

const filteredList = computed(() =>
  rawList.value.filter((item) => {
    if (queryParams.categoryId && item.categoryId !== queryParams.categoryId) {
      return false
    }
    if (queryParams.monitorType && item.monitorType !== queryParams.monitorType) {
      return false
    }
    if (queryParams.deviceId && item.deviceId !== queryParams.deviceId) {
      return false
    }
    if (queryParams.channelNo && item.channelNo !== queryParams.channelNo) {
      return false
    }
    if (queryParams.deviceNo && item.deviceNo !== queryParams.deviceNo) {
      return false
    }
    if (queryParams.collectTimeRange.length === 2) {
      const time = normalizeTimeNumber(item.collectTime)
      const start = new Date(`${queryParams.collectTimeRange[0]} 00:00:00`).getTime()
      const end = new Date(`${queryParams.collectTimeRange[1]} 23:59:59`).getTime()
      if (!time || time < start || time > end) {
        return false
      }
    }
    return true
  })
)

const pageList = computed(() => {
  const start = (queryParams.pageNo - 1) * queryParams.pageSize
  return filteredList.value.slice(start, start + queryParams.pageSize)
})

const loadOptions = async () => {
  categoryTree.value = await SmartIotDeviceCategoryApi.getSimpleDeviceCategoryList()
  deviceList.value = await SmartIotDeviceApi.getSimpleDeviceList()
}

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotDataCollectionApi.getDataCollectionPage({
      pageNo: 1,
      pageSize: 200,
      monitorType: queryParams.monitorType || undefined,
      deviceId: queryParams.deviceId
    })
    rawList.value = (data.list || []).map((item: CollectionRow) => {
      const device = item.deviceId ? deviceMap.value[item.deviceId] : undefined
      return {
        ...item,
        collectTime: formatCollectTime(item.collectTime),
        categoryId: device?.categoryId,
        categoryName: device?.categoryName,
        channelNo: device?.channelNo,
        deviceNo: device?.deviceNo
      }
    })
  } finally {
    loading.value = false
  }
}

const handleQuery = async () => {
  queryParams.pageNo = 1
  await getList()
}

const handlePageChange = () => {
  queryParams.pageNo = Math.max(queryParams.pageNo, 1)
}

const resetQuery = async () => {
  queryFormRef.value?.resetFields()
  queryParams.collectTimeRange = []
  queryParams.pageNo = 1
  await getList()
}

const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotDataCollectionApi.deleteDataCollection(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

const handleExport = () => {
  const header = ['设备分类', '监测类型', '设备名称', '通道编码', '终端编码', '数据值', '基地名称', '地块名称', '采集时间']
  const lines = filteredList.value.map((item) =>
    [
      item.categoryName || '',
      item.monitorType || '',
      item.deviceName || '',
      item.channelNo || '',
      item.deviceNo || '',
      `${item.value ?? ''}${item.unit ? ` ${item.unit}` : ''}`,
      item.baseName || '',
      item.plotName || '',
      item.collectTime || ''
    ]
      .map((value) => `"${String(value).replace(/"/g, '""')}"`)
      .join(',')
  )
  const content = [header.join(','), ...lines].join('\n')
  const blob = new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'smartiot-data-collection.csv'
  link.click()
  URL.revokeObjectURL(link.href)
}

watch(
  () => [queryParams.categoryId, monitorTypeOptions.value.join('|')],
  () => {
    if (queryParams.monitorType && !monitorTypeOptions.value.includes(queryParams.monitorType)) {
      queryParams.monitorType = ''
    }
  }
)

watch(
  () => [queryParams.channelNo, queryParams.deviceNo, deviceOptions.value.map((item) => item.id).join('|')],
  () => {
    if (queryParams.deviceId && !deviceOptions.value.some((item) => item.id === queryParams.deviceId)) {
      queryParams.deviceId = undefined
    }
  }
)

watch(
  () => baseDeviceOptions.value.map((item) => item.channelNo).join('|'),
  () => {
    if (queryParams.channelNo && !channelOptions.value.includes(queryParams.channelNo)) {
      queryParams.channelNo = ''
    }
  }
)

watch(
  () => baseDeviceOptions.value.map((item) => item.deviceNo).join('|'),
  () => {
    if (queryParams.deviceNo && !deviceNoOptions.value.includes(queryParams.deviceNo)) {
      queryParams.deviceNo = ''
    }
  }
)

onMounted(async () => {
  await loadOptions()
  await getList()
})
</script>

<style scoped lang="scss">
.collection-page {
  :deep(.el-card__body) {
    padding-bottom: 10px;
  }
}

.collection-query-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;

  :deep(.el-form-item) {
    margin-right: 22px;
    margin-bottom: 18px;
  }
}

.collection-query-form__actions {
  :deep(.el-form-item__content) {
    display: flex;
    gap: 12px;
  }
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

.business-blue-btn.is-plain {
  --el-button-bg-color: #eff6ff;
  --el-button-border-color: #93c5fd;
  --el-button-text-color: #2563eb;
  --el-button-hover-text-color: #ffffff;
}
</style>
