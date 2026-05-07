<template>
  <ContentWrap>
    <div class="device-detail-header">
      <div class="device-detail-header__main">
        <el-image
          class="device-detail-header__image"
          :src="device.picUrl || defaultImage"
          fit="cover"
          :preview-src-list="[device.picUrl || defaultImage]"
          preview-teleported
        >
          <template #error>
            <div class="device-detail-header__image device-detail-header__image--fallback">
              <Icon icon="ep:picture" :size="42" />
            </div>
          </template>
        </el-image>
        <div class="device-detail-header__info">
          <div class="device-detail-header__top">
            <div>
              <div class="device-detail-header__title">{{ device.deviceName || '-' }}</div>
              <div class="device-detail-header__subtitle">设备编号：{{ device.deviceNo || '-' }}</div>
            </div>
            <el-tag :type="statusTag">{{ statusLabel }}</el-tag>
          </div>
          <div class="device-detail-header__meta">
            <div>
              <span>监测类型</span><span>{{ formatDeviceMonitorTypesDisplay(device.monitorType) || '-' }}</span>
            </div>
            <div><span>设备类型</span><span>{{ device.categoryName || '-' }}</span></div>
            <div><span>设备点位</span><span>{{ device.pointName || '-' }}</span></div>
            <div><span>设备位置</span><span>{{ locationText }}</span></div>
          </div>
        </div>
      </div>
      <div class="device-detail-header__actions">
        <el-button v-if="showReturnBigscreen" type="primary" plain @click="goToBigscreen">
          <Icon icon="ep:monitor" class="mr-5px" />返回驾驶舱
        </el-button>
        <el-button @click="router.back()">返回</el-button>
        <el-button type="primary" @click="getData">刷新数据</el-button>
      </div>
    </div>
  </ContentWrap>

  <template v-if="isVideoDevice">
    <ContentWrap>
      <div class="media-panel">
        <div class="media-panel__header">
          <div class="media-panel__title">实时视频画面</div>
          <div class="media-panel__desc">已预留视频流接口，后续接入摄像头实时画面</div>
        </div>
        <div class="media-placeholder">
          <Icon icon="ep:video-camera" :size="42" />
          <div class="media-placeholder__title">视频流接口待接入</div>
          <div class="media-placeholder__text">
            当前预留 `videoStreamUrl` / `wsVideoStreamUrl` 接口位，接入后直接替换播放器数据源。
          </div>
        </div>
      </div>
    </ContentWrap>
  </template>

  <template v-else-if="isGrowthDevice">
    <ContentWrap>
      <div class="media-panel">
        <div class="media-panel__header">
          <div class="media-panel__title">生长过程图片</div>
          <div class="media-panel__desc">展示生长记录仪采集的阶段图片</div>
        </div>
        <el-empty v-if="!growthImageList.length" description="暂无生长图片" />
        <div v-else class="growth-gallery">
          <el-card
            v-for="item in growthImageList"
            :key="`${item.collectTime}-${item.imageUrl}`"
            class="growth-gallery__card"
            shadow="never"
          >
            <el-image
              :src="item.imageUrl || defaultImage"
              fit="cover"
              class="growth-gallery__image"
              :preview-src-list="growthImagePreviewList"
              preview-teleported
            />
            <div class="growth-gallery__meta">
              <div>{{ item.collectTime || '-' }}</div>
              <div>{{ item.remark || '已采集生长记录图片' }}</div>
            </div>
          </el-card>
        </div>
      </div>
    </ContentWrap>

    <ContentWrap>
      <div class="media-panel">
        <div class="media-panel__header">
          <div class="media-panel__title">实时视频画面</div>
          <div class="media-panel__desc">已预留视频流接口，后续接入生长记录仪实时画面</div>
        </div>
        <div class="media-placeholder">
          <Icon icon="ep:camera" :size="42" />
          <div class="media-placeholder__title">实时视频接口待接入</div>
          <div class="media-placeholder__text">
            当前预留 `growthLiveVideoUrl` / `growthLiveSnapshotUrl` 接口位，接入后展示实时画面。
          </div>
        </div>
      </div>
    </ContentWrap>
  </template>

  <template v-else>
    <ContentWrap>
      <el-form :inline="true" :model="queryParams" label-width="90px" class="-mb-15px">
        <el-form-item label="数据类型">
          <el-select
            v-model="queryParams.monitorType"
            class="!w-240px"
            clearable
            filterable
            placeholder="请选择数据类型"
          >
            <el-option
              v-for="item in monitorTypeOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="采集方式">
          <el-select
            v-model="queryParams.collectionType"
            class="!w-220px"
            clearable
            placeholder="请选择采集方式"
          >
            <el-option
              v-for="item in collectionTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="数据时间段">
          <el-date-picker
            v-model="queryParams.timeRange"
            class="!w-360px"
            type="datetimerange"
            value-format="YYYY-MM-DD HH:mm:ss"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            range-separator="至"
          />
        </el-form-item>
        <el-form-item label="图表类型">
          <el-radio-group v-model="queryParams.chartType">
            <el-radio-button label="line">折线图</el-radio-button>
            <el-radio-button label="bar">柱状图</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="applyFilters">
            <Icon icon="ep:search" class="mr-5px" />查询
          </el-button>
          <el-button @click="resetQuery">
            <Icon icon="ep:refresh" class="mr-5px" />重置
          </el-button>
        </el-form-item>
      </el-form>
    </ContentWrap>

    <ContentWrap v-if="isLampDevice">
      <div class="lamp-status-panel">
        <div class="lamp-status-panel__header">
          <div class="lamp-status-panel__title">设备运行状态</div>
          <div class="lamp-status-panel__desc">展示物联网杀虫灯当前诱虫灯和风扇的开关状态</div>
        </div>
        <div class="lamp-status-grid">
          <el-card
            v-for="item in lampStatusCards"
            :key="item.type"
            class="lamp-status-card"
            shadow="never"
          >
            <div class="lamp-status-card__label">{{ item.type }}</div>
            <div
              class="lamp-status-card__value"
              :class="item.isOn ? 'is-on' : 'is-off'"
            >
              {{ item.label }}
            </div>
            <div class="lamp-status-card__time">最近更新时间：{{ item.collectTime || '-' }}</div>
          </el-card>
        </div>
      </div>
    </ContentWrap>

    <ContentWrap>
      <div v-loading="loading">
        <div class="device-chart-toolbar">
          <div class="device-chart-toolbar__title">{{ chartTitle }}</div>
          <div class="device-chart-toolbar__desc">
            横坐标为时间，纵坐标为当前所选监测类型的监测值，可查看实时与历史数据。
          </div>
        </div>
        <el-empty v-if="!filteredData.length" description="当前筛选条件下暂无数据" />
        <Echart v-else :height="360" :options="chartOptions" />
      </div>
    </ContentWrap>

    <ContentWrap>
      <el-table v-loading="loading" :data="filteredData" :show-overflow-tooltip="true" stripe>
        <el-table-column label="采集时间" prop="collectTime" min-width="180" />
        <el-table-column label="数据类型" prop="monitorType" min-width="120" />
        <el-table-column label="采集方式" prop="collectionType" min-width="120">
          <template #default="scope">
            {{ getCollectionTypeLabel(scope.row.collectionType) }}
          </template>
        </el-table-column>
        <el-table-column label="数据值" min-width="140">
          <template #default="scope">
            {{ formatDataValue(scope.row) }}{{ isSwitchMonitorType(scope.row.monitorType) ? '' : ` ${scope.row.unit || ''}` }}
          </template>
        </el-table-column>
        <el-table-column label="基地名称" prop="baseName" min-width="140" />
        <el-table-column label="地块名称" prop="plotName" min-width="140" />
        <el-table-column label="备注" prop="remark" min-width="220" />
      </el-table>
    </ContentWrap>
  </template>
</template>

<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import { propTypes } from '@/utils/propTypes'
import { formatDate } from '@/utils/formatTime'
import {
  SmartIotDeviceApi,
  SmartIotDeviceVO,
  SMART_IOT_ONLINE_STATUS_OPTIONS
} from '@/api/smartiot/device'
import {
  SmartIotDataCollectionApi,
  SmartIotDataCollectionVO,
  SMART_IOT_COLLECTION_TYPE_OPTIONS
} from '@/api/smartiot/collection'
import {
  formatDeviceMonitorTypesDisplay,
  splitDeviceMonitorTypes
} from '@/utils/smartiot/deviceMonitorType'

defineOptions({ name: 'SmartIotDeviceDetail' })

const router = useRouter()
const route = useRoute()
const message = useMessage()
const props = defineProps({ id: propTypes.oneOfType([Number, String]).def('') })

const currentId = computed(() => Number(props.id || route.query.id || route.params.id || 0))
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
const loading = ref(false)
const device = ref<SmartIotDeviceVO>({} as SmartIotDeviceVO)
const dataList = ref<SmartIotDataCollectionVO[]>([])
const queryParams = reactive({
  monitorType: '',
  collectionType: '',
  timeRange: [] as string[],
  chartType: 'line'
})

const defaultImage = '/logo.gif'
const statusLabel = computed(
  () => SMART_IOT_ONLINE_STATUS_OPTIONS.find((item) => item.value === device.value.onlineStatus)?.label || '-'
)
const statusTag = computed(
  () => (SMART_IOT_ONLINE_STATUS_OPTIONS.find((item) => item.value === device.value.onlineStatus)?.type || 'info') as any
)
const locationText = computed(() =>
  device.value.longitude && device.value.latitude
    ? `${device.value.longitude}, ${device.value.latitude}`
    : device.value.address || '-'
)

const collectionTypeOptions = SMART_IOT_COLLECTION_TYPE_OPTIONS
const deviceConfiguredMonitorTypes = computed(() => splitDeviceMonitorTypes(device.value.monitorType))

const isVideoDevice = computed(() => deviceConfiguredMonitorTypes.value.includes('视频监控'))
const isGrowthDevice = computed(
  () => !isVideoDevice.value && deviceConfiguredMonitorTypes.value.includes('生长记录')
)
const isLampDevice = computed(() => device.value.categoryName === '物联网杀虫灯')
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

const growthImageList = computed(() =>
  [...dataList.value]
    .filter((item) => !!item.imageUrl)
    .sort((a, b) => normalizeTimeNumber(b.collectTime) - normalizeTimeNumber(a.collectTime))
)
const growthImagePreviewList = computed(() =>
  growthImageList.value.map((item) => item.imageUrl || defaultImage)
)
const monitorTypeOptions = computed(() => {
  const values = Array.from(new Set(dataList.value.map((item) => item.monitorType).filter(Boolean)))
  const merged = [...values]
  for (const c of deviceConfiguredMonitorTypes.value) {
    if (c && !merged.includes(c)) {
      merged.unshift(c)
    }
  }
  if (queryParams.monitorType && !merged.includes(queryParams.monitorType)) {
    return [queryParams.monitorType, ...merged]
  }
  return merged
})

const filteredData = computed(() => {
  return [...dataList.value]
    .filter((item) => !queryParams.monitorType || item.monitorType === queryParams.monitorType)
    .filter((item) => {
      if (!queryParams.timeRange.length || !item.collectTime) {
        return true
      }
      const time = normalizeTimeNumber(item.collectTime)
      const start = normalizeTimeNumber(queryParams.timeRange[0])
      const end = normalizeTimeNumber(queryParams.timeRange[1])
      return !!time && time >= start && time <= end
    })
    .sort((a, b) => normalizeTimeNumber(a.collectTime) - normalizeTimeNumber(b.collectTime))
})

const lampStatusCards = computed(() =>
  lampStatusTypes.map((type) => {
    const latest = [...dataList.value]
      .filter((item) => item.monitorType === type)
      .sort((a, b) => normalizeTimeNumber(b.collectTime) - normalizeTimeNumber(a.collectTime))[0]
    return {
      type,
      label: formatSwitchStatus(latest?.value),
      isOn: isSwitchOn(latest?.value),
      collectTime: formatCollectTime(latest?.collectTime) || ''
    }
  })
)

const chartTitle = computed(
  () =>
    `${queryParams.monitorType || formatDeviceMonitorTypesDisplay(device.value.monitorType) || '设备'}实时数据`
)

const isSwitchOn = (value: unknown) => ['1', '1.0', '开', 'true', 'TRUE'].includes(String(value ?? ''))

const isSwitchMonitorType = (monitorType?: string) => lampStatusTypes.includes(monitorType || '')

const formatSwitchStatus = (value: unknown) => (isSwitchOn(value) ? '开' : '关')

const formatDataValue = (row: SmartIotDataCollectionVO) =>
  isSwitchMonitorType(row.monitorType) ? formatSwitchStatus(row.value) : row.value

const getChartDataValue = (row: SmartIotDataCollectionVO) =>
  isSwitchMonitorType(row.monitorType) ? (isSwitchOn(row.value) ? 1 : 0) : Number(row.value || 0)

const chartOptions = computed<EChartsOption>(() => ({
  tooltip: {
    trigger: 'axis',
    valueFormatter: (value) =>
      isSwitchMonitorType(queryParams.monitorType)
        ? formatSwitchStatus(value)
        : `${value ?? '-'}${filteredData.value[0]?.unit ? ` ${filteredData.value[0]?.unit}` : ''}`
  },
  grid: {
    left: 48,
    right: 28,
    top: 48,
    bottom: 48
  },
  xAxis: {
    type: 'category',
    data: filteredData.value.map((item) => formatCollectTime(item.collectTime, 'MM-DD HH:mm') || '-'),
    boundaryGap: queryParams.chartType === 'bar'
  },
  yAxis: {
    type: 'value',
    name: isSwitchMonitorType(queryParams.monitorType) ? '状态' : filteredData.value[0]?.unit || '',
    min: isSwitchMonitorType(queryParams.monitorType) ? 0 : undefined,
    max: isSwitchMonitorType(queryParams.monitorType) ? 1 : undefined,
    interval: isSwitchMonitorType(queryParams.monitorType) ? 1 : undefined,
    axisLabel: isSwitchMonitorType(queryParams.monitorType)
      ? {
          formatter: (value: number) => (value === 1 ? '开' : '关')
        }
      : undefined
  },
  series: [
    {
      name: chartTitle.value,
      type: queryParams.chartType,
      smooth: queryParams.chartType === 'line',
      data: filteredData.value.map((item) => getChartDataValue(item)),
      symbolSize: 8,
      areaStyle: queryParams.chartType === 'line' ? { opacity: 0.12 } : undefined,
      lineStyle: queryParams.chartType === 'line' ? { width: 3 } : undefined,
      itemStyle: {
        color: '#2f7cf6'
      },
      barMaxWidth: queryParams.chartType === 'bar' ? 36 : undefined
    }
  ]
}))

const getCollectionTypeLabel = (value?: string) =>
  collectionTypeOptions.find((item) => item.value === value)?.label || '-'

const initDefaultType = () => {
  const currentTypes = Array.from(new Set(dataList.value.map((item) => item.monitorType).filter(Boolean)))
  const configuredFirst = deviceConfiguredMonitorTypes.value[0] || ''
  if (!currentTypes.length) {
    queryParams.monitorType = configuredFirst
    return
  }
  if (isLampDevice.value) {
    const lampType = lampStatusTypes.find((item) => currentTypes.includes(item))
    if (lampType) {
      queryParams.monitorType = lampType
      return
    }
  }
  if (!queryParams.monitorType || !currentTypes.includes(queryParams.monitorType)) {
    queryParams.monitorType = currentTypes[0]
  }
}

const initDefaultTimeRange = () => {
  if (queryParams.timeRange.length || !dataList.value.length) {
    return
  }
  const sorted = [...dataList.value]
    .map((item) => item.collectTime)
    .filter(Boolean)
    .sort((a, b) => normalizeTimeNumber(a as string) - normalizeTimeNumber(b as string))
  if (sorted.length) {
    queryParams.timeRange = [
      formatCollectTime(sorted[0] as string),
      formatCollectTime(sorted[sorted.length - 1] as string)
    ]
  }
}

const getDeviceInfo = async () => {
  device.value = await SmartIotDeviceApi.getDevice(currentId.value)
}

const getData = async () => {
  loading.value = true
  try {
    const data = await SmartIotDataCollectionApi.getDataCollectionPage({
      pageNo: 1,
      pageSize: 200,
      deviceId: currentId.value,
      collectionType: queryParams.collectionType || undefined
    })
    dataList.value = (data.list || []).map((item) => ({
      ...item,
      collectTime: formatCollectTime(item.collectTime),
      sampleTime: formatCollectTime(item.sampleTime),
      confirmTime: formatCollectTime(item.confirmTime)
    }))
    initDefaultType()
    initDefaultTimeRange()
  } finally {
    loading.value = false
  }
}

const applyFilters = async () => {
  await getData()
}

const resetQuery = async () => {
  queryParams.monitorType = ''
  queryParams.collectionType = ''
  queryParams.timeRange = []
  queryParams.chartType = 'line'
  await getData()
}

onMounted(async () => {
  if (!currentId.value) {
    message.warning('设备参数不存在')
    router.back()
    return
  }
  await getDeviceInfo()
  await getData()
})
</script>

<style scoped lang="scss">
.device-detail-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
}

.device-detail-header__main {
  display: flex;
  gap: 18px;
  flex: 1;
  min-width: 0;
}

.device-detail-header__image {
  width: 180px;
  height: 180px;
  border-radius: 14px;
  overflow: hidden;
  background: #f5f7fa;
}

.device-detail-header__image--fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
}

.device-detail-header__info {
  flex: 1;
  min-width: 0;
}

.device-detail-header__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.device-detail-header__title {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
}

.device-detail-header__subtitle {
  margin-top: 8px;
  color: #909399;
}

.device-detail-header__meta {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(2, minmax(220px, 1fr));
  gap: 12px 18px;
}

.device-detail-header__meta div {
  display: grid;
  grid-template-columns: 88px 1fr;
  gap: 8px;
  color: #606266;
}

.device-detail-header__meta div span:last-child {
  color: #303133;
  word-break: break-all;
}

.device-detail-header__actions {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}

.device-chart-toolbar {
  margin-bottom: 12px;
}

.device-chart-toolbar__title,
.media-panel__title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.device-chart-toolbar__desc,
.media-panel__desc {
  margin-top: 6px;
  color: #909399;
}

.media-panel__header {
  margin-bottom: 16px;
}

.media-placeholder {
  min-height: 320px;
  border: 1px dashed #bfd3f2;
  border-radius: 14px;
  background: linear-gradient(180deg, #f8fbff 0%, #eef5ff 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #6b7280;
  text-align: center;
  padding: 24px;
}

.media-placeholder__title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.media-placeholder__text {
  max-width: 540px;
  line-height: 1.7;
}

.growth-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.growth-gallery__card {
  border-radius: 12px;
}

.growth-gallery__image {
  width: 100%;
  height: 180px;
  border-radius: 10px;
  overflow: hidden;
  background: #f5f7fa;
}

.growth-gallery__meta {
  margin-top: 12px;
  display: grid;
  gap: 8px;
  color: #606266;
  line-height: 1.6;
}

.lamp-status-panel__header {
  margin-bottom: 16px;
}

.lamp-status-panel__title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.lamp-status-panel__desc {
  margin-top: 6px;
  color: #909399;
}

.lamp-status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}

.lamp-status-card {
  border-radius: 14px;
  border: 1px solid #dbe7ff;
  background: linear-gradient(180deg, #f8fbff 0%, #eef4ff 100%);
}

.lamp-status-card__label {
  font-size: 15px;
  color: #606266;
}

.lamp-status-card__value {
  margin-top: 14px;
  font-size: 32px;
  font-weight: 700;
  line-height: 1;
}

.lamp-status-card__value.is-on {
  color: #2f7cf6;
}

.lamp-status-card__value.is-off {
  color: #909399;
}

.lamp-status-card__time {
  margin-top: 14px;
  color: #909399;
}

@media (max-width: 768px) {
  .device-detail-header,
  .device-detail-header__main {
    flex-direction: column;
  }

  .device-detail-header__image {
    width: 100%;
    height: 220px;
  }

  .device-detail-header__meta {
    grid-template-columns: 1fr;
  }
}
</style>
