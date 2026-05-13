<template>
  <div class="iot-statistics-viewport">
  <ContentWrap class="iot-statistics-page iot-statistics-page--compact-top">
    <div class="iot-statistics-page__hero">
      <div>
        <div class="iot-statistics-page__title">智能统计</div>
        <div class="iot-statistics-page__desc">设备数据的统计展示。</div>
      </div>
      <div class="iot-statistics-page__hero-actions">
        <div class="iot-statistics-page__switch iot-statistics-page__switch--tabs">
          <button
            v-for="group in monitorGroups"
            :key="group.key"
            type="button"
            class="iot-stat-tab"
            :class="{ 'is-active': activeGroup === group.key }"
            @click="selectMonitoringGroup(group.key)"
          >
            {{ group.label }}
          </button>
        </div>
      </div>
    </div>
  </ContentWrap>

  <template v-if="statsReady">
  <div class="iot-statistics-dashboard">
  <ContentWrap v-loading="loading" class="iot-statistics-dashboard__snapshot">
    <div class="iot-statistics-device-panel">
      <template v-if="currentDevice">
      <div class="iot-statistics-device-panel__row">
        <div class="iot-statistics-device-panel__fields">
          <div class="iot-statistics-device-panel__item">
            <span class="iot-statistics-device-panel__k">设备名称</span>
            <span class="iot-statistics-device-panel__v">{{ currentDevice.deviceName || '--' }}</span>
          </div>
          <div class="iot-statistics-device-panel__item">
            <span class="iot-statistics-device-panel__k">设备编号</span>
            <span class="iot-statistics-device-panel__v">{{ currentDevice.deviceNo || '--' }}</span>
          </div>
          <div class="iot-statistics-device-panel__item iot-statistics-device-panel__item--type">
            <span class="iot-statistics-device-panel__k">监测类型</span>
            <span
              class="iot-statistics-device-panel__v"
              :title="currentDevice.monitorType || ''"
            >{{ currentDevice.monitorType || '--' }}</span>
          </div>
          <div class="iot-statistics-device-panel__item">
            <span class="iot-statistics-device-panel__k">设备分类</span>
            <span class="iot-statistics-device-panel__v">{{ currentDevice.categoryName || '--' }}</span>
          </div>
          <div class="iot-statistics-device-panel__item">
            <span class="iot-statistics-device-panel__k">所属基地</span>
            <span class="iot-statistics-device-panel__v">{{ currentDevice.parkName || '--' }}</span>
          </div>
          <div class="iot-statistics-device-panel__item">
            <span class="iot-statistics-device-panel__k">所属地块</span>
            <span class="iot-statistics-device-panel__v">{{ currentDevice.plotName || '--' }}</span>
          </div>
        </div>
        <div class="iot-statistics-device-panel__switch-inline">
          <span class="iot-statistics-device-panel__toolbar-label">切换设备</span>
          <el-select
            :model-value="selectedDeviceId"
            class="iot-statistics-device-panel__select"
            filterable
            placeholder="同类型其它设备"
            @update:model-value="onInlineDeviceIdChange"
          >
            <el-option
              v-for="d in devicesForActiveGroup"
              :key="d.id"
              :label="formatDeviceSelectLabel(d)"
              :value="Number(d.id)"
            />
          </el-select>
        </div>
      </div>
      </template>
      <el-alert
        v-else
        type="info"
        :closable="false"
        show-icon
        title="未在设备列表中找到当前设备缓存，请刷新页面或重新选择监测类型。"
      />
    </div>

    <!-- 生长记录仪 / 视频监控：与设备详情「查看数据」一致，展示图片墙或视频占位 -->
    <div v-if="isMediaStatisticsGroup" class="iot-statistics-media">
      <template v-if="activeGroup === 'video'">
        <div class="iot-statistics-media-panel">
          <div class="iot-statistics-media-panel__header">
            <div class="iot-statistics-media-panel__title">实时视频画面</div>
            <div class="iot-statistics-media-panel__desc">已预留视频流接口，后续接入摄像头实时画面</div>
          </div>
          <div class="iot-statistics-media-placeholder">
            <Icon icon="ep:video-camera" :size="42" />
            <div class="iot-statistics-media-placeholder__title">视频流接口待接入</div>
            <div class="iot-statistics-media-placeholder__text">
              当前预留 `videoStreamUrl` / `wsVideoStreamUrl` 接口位，接入后直接替换播放器数据源。
            </div>
          </div>
        </div>
      </template>
      <template v-else>
        <div class="iot-statistics-media-panel">
          <div class="iot-statistics-media-panel__header">
            <div class="iot-statistics-media-panel__title">生长过程图片</div>
            <div class="iot-statistics-media-panel__desc">展示生长记录仪采集的阶段图片</div>
          </div>
          <el-empty v-if="!growthImageList.length" description="暂无生长图片" />
          <div v-else class="iot-statistics-growth-gallery">
            <el-card
              v-for="item in growthImageList"
              :key="`${item.collectTime}-${item.imageUrl}`"
              class="iot-statistics-growth-gallery__card"
              shadow="never"
            >
              <el-image
                :src="item.imageUrl || defaultImage"
                fit="cover"
                class="iot-statistics-growth-gallery__image"
                :preview-src-list="growthImagePreviewList"
                preview-teleported
              />
              <div class="iot-statistics-growth-gallery__meta">
                <div>{{ formatDateTime(String(item.collectTime)) || '-' }}</div>
                <div>{{ item.remark || '已采集生长记录图片' }}</div>
              </div>
            </el-card>
          </div>
        </div>
        <div class="iot-statistics-media-panel">
          <div class="iot-statistics-media-panel__header">
            <div class="iot-statistics-media-panel__title">实时视频画面</div>
            <div class="iot-statistics-media-panel__desc">已预留视频流接口，后续接入生长记录仪实时画面</div>
          </div>
          <div class="iot-statistics-media-placeholder">
            <Icon icon="ep:camera" :size="42" />
            <div class="iot-statistics-media-placeholder__title">实时视频接口待接入</div>
            <div class="iot-statistics-media-placeholder__text">
              当前预留 `growthLiveVideoUrl` / `growthLiveSnapshotUrl` 接口位，接入后展示实时画面。
            </div>
          </div>
        </div>
      </template>
    </div>

    <el-row v-else :gutter="12" class="iot-statistics-layout">
      <el-col :xs="24" :md="10" :lg="9" :xl="8">
        <div class="iot-statistics-kpis iot-statistics-kpis--grid">
          <div
            v-for="card in currentCards"
            :key="`${activeGroup}-${card.monitorType}`"
            class="iot-statistics-kpi iot-statistics-kpi--compact"
            :class="{ 'is-active': selectedMonitorType === card.monitorType }"
            @click="handleMonitorChange(card.monitorType)"
          >
            <div class="iot-statistics-kpi__header">
              <span class="iot-statistics-kpi__name">{{ card.monitorType }}</span>
              <el-tag size="small" type="primary">最新</el-tag>
            </div>
            <div class="iot-statistics-kpi__value">
              {{ formatValue(card.value) }}
              <span v-if="card.unit" class="iot-statistics-kpi__unit">{{ card.unit }}</span>
            </div>
            <div class="iot-statistics-kpi__time">更新时间：{{ formatDateTime(card.updateTime) || '--' }}</div>
          </div>
          <el-empty
            v-if="!currentCards.length"
            class="iot-statistics-kpis__empty"
            description="暂无监测数据"
          />
        </div>
      </el-col>
      <el-col :xs="24" :md="14" :lg="15" :xl="16">
        <el-card shadow="never" class="iot-statistics-card iot-statistics-card--trend">
          <template #header>
            <div class="iot-statistics-card__header iot-statistics-card__header--compact">
              <div>
                <div class="iot-statistics-card__title iot-statistics-card__title--sm">
                  {{ selectedMonitorType }} · 24小时趋势
                </div>
              </div>
              <el-button
                size="small"
                class="business-blue-btn"
                :loading="trendLoading"
                @click="loadTrend(selectedMonitorType)"
              >
                <Icon icon="ep:refresh" class="mr-5px" />
                刷新
              </el-button>
            </div>
          </template>
          <Echart :height="trendChartPx" :options="trendChartOptions" />
        </el-card>
      </el-col>
    </el-row>
  </ContentWrap>

  <ContentWrap v-if="!isMediaStatisticsGroup" class="iot-statistics-dashboard__history">
    <el-card shadow="never" class="iot-statistics-card iot-statistics-card--history">
      <template #header>
        <div class="iot-statistics-card__header iot-statistics-card__header--compact">
          <div class="iot-statistics-card__title iot-statistics-card__title--sm">
            {{ selectedMonitorType }} · 历史数据
          </div>
        </div>
      </template>

      <div class="iot-statistics-history__body">
      <el-form :inline="true" :model="historyQuery" class="-mb-15px iot-statistics-history__form">
        <el-form-item label="数据时间段">
          <el-date-picker
            v-model="historyQuery.timeRange"
            class="!w-360px"
            type="datetimerange"
            value-format="YYYY-MM-DD HH:mm:ss"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            range-separator="至"
          />
        </el-form-item>
        <el-form-item label="图表类型">
          <el-radio-group v-model="historyQuery.chartType">
            <el-radio-button label="line">折线图</el-radio-button>
            <el-radio-button label="bar">柱状图</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-button class="business-blue-btn" :loading="historyLoading" @click="loadHistoryData">
            <Icon icon="ep:search" class="mr-5px" />
            查询历史
          </el-button>
          <el-button @click="resetHistoryQuery">
            <Icon icon="ep:refresh" class="mr-5px" />
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <div class="mt-12px">
        <el-empty v-if="!historyFilteredRows.length" description="当前时间段暂无历史数据" />
        <Echart v-else :height="historyChartPx" :options="historyChartOptions" />
      </div>

      <el-table
        v-if="historyFilteredRows.length"
        class="mt-12px iot-statistics-history__table"
        :data="historyFilteredRows"
        :show-overflow-tooltip="true"
        stripe
      >
        <el-table-column label="采集时间" prop="collectTime" min-width="180" />
        <el-table-column label="监测类型" prop="monitorType" min-width="140" />
        <el-table-column label="数据值" min-width="140">
          <template #default="scope">
            {{ formatValue(scope.row.value) }}{{ scope.row.unit ? ` ${scope.row.unit}` : '' }}
          </template>
        </el-table-column>
        <el-table-column label="采集方式" prop="collectionType" min-width="120">
          <template #default="scope">
            {{ getCollectionTypeLabel(scope.row.collectionType) }}
          </template>
        </el-table-column>
        <el-table-column label="基地名称" prop="baseName" min-width="160" />
        <el-table-column label="地块名称" prop="plotName" min-width="160" />
        <el-table-column label="设备名称" prop="deviceName" min-width="160" />
      </el-table>
      </div>
    </el-card>
  </ContentWrap>
  </div>
  </template>
  <ContentWrap v-else class="iot-statistics-viewport__empty">
    <el-empty :description="emptyDescription" />
  </ContentWrap>
  </div>
</template>

<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import {
  SmartIotDataCollectionApi,
  SMART_IOT_COLLECTION_TYPE_OPTIONS,
  type SmartIotDataCollectionVO
} from '@/api/smartiot/collection'
import type { SmartIotDeviceVO } from '@/api/smartiot/device'
import {
  SmartIotDeviceCategoryApi,
  type SmartIotDeviceCategoryVO
} from '@/api/smartiot/device-category'
import {
  collectLeafCategoryIds,
  fetchAllSmartIotDevices,
  filterDevicesToLeafCategories
} from '@/utils/smartiot/deviceOverviewScope'
import type { SmartIotStatisticsCardVO, SmartIotStatisticsTrendVO } from '@/api/smartiot/statistics'

defineOptions({ name: 'SmartIotStatistics' })

/** 紧凑布局：主视图一屏展示；历史区单独滚动 */
const trendChartPx = 220
const historyChartPx = 200
type MonitorGroupKey = 'weather' | 'soil' | 'pest' | 'lamp' | 'growth' | 'video'

/** 各分组展示的监测项（与设备总览常见类型对齐） */
const GROUP_MONITOR_TYPES: Record<MonitorGroupKey, readonly string[]> = {
  weather: ['空气温度', '空气湿度', '光照强度', '雨量', '风速', '风向', '气压'],
  soil: ['土壤温度', '土壤湿度', '土壤氮', '土壤磷', '土壤钾'],
  pest: ['虫情', '虫体种类', '虫体数量'],
  lamp: ['诱虫灯状态', '风扇状态'],
  growth: ['生长记录'],
  video: ['视频监控']
}

const monitorGroups: { key: MonitorGroupKey; label: string }[] = [
  { key: 'weather', label: '气象监测' },
  { key: 'soil', label: '土壤监测' },
  { key: 'pest', label: '虫情监测' },
  { key: 'lamp', label: '物联网杀虫灯' },
  { key: 'growth', label: '生长记录仪' },
  { key: 'video', label: '视频监控' }
]

const loading = ref(false)
const trendLoading = ref(false)
const historyLoading = ref(false)
/** 当前监测分类（点击即切换并加载该类型默认 001 设备） */
const activeGroup = ref<MonitorGroupKey | null>(null)
const devicesLoaded = ref(false)
const selectedMonitorType = ref('')
const selectedDeviceId = ref<number | undefined>(undefined)
const currentCards = ref<SmartIotStatisticsCardVO[]>([])

const allDevices = ref<SmartIotDeviceVO[]>([])
const lastDeviceIdByGroup = reactive<Partial<Record<MonitorGroupKey, number>>>({})

const statsReady = computed(
  () => activeGroup.value != null && selectedDeviceId.value != null && selectedDeviceId.value > 0
)

/** 与设备详情页一致：生长记录仪 / 视频监控用媒体区展示，不走数值 KPI 与历史图表 */
const isMediaStatisticsGroup = computed(
  () => activeGroup.value === 'growth' || activeGroup.value === 'video'
)

const defaultImage = '/logo.gif'
const mediaCollectionRows = ref<SmartIotDataCollectionVO[]>([])

const emptyDescription = computed(() => {
  if (!devicesLoaded.value) return '正在加载设备列表…'
  if (!allDevices.value.length) {
    return '设备总览口径下暂无可选设备（仅统计已归属到叶子设备分类的设备），请在设备总览中维护分类与设备。'
  }
  if (activeGroup.value) {
    return '当前监测类型下暂无可关联设备，请切换其它监测类型或在设备总览中核对分类、监测类型字段。'
  }
  return '未找到可默认展示的监测类型，请检查设备分类与监测类型字段。'
})

/** 按分类筛设备（与监测分组大致对应；无匹配时对话框内改为展示全部设备） */
const deviceMatchesGroup = (d: SmartIotDeviceVO, group: MonitorGroupKey): boolean => {
  const blob = `${d.categoryName || ''} ${d.monitorType || ''} ${d.deviceName || ''}`
  switch (group) {
    case 'weather':
      return /气象|空气温度|空气湿度|光照|雨量|风速|风向|气压/.test(blob)
    case 'soil':
      return /土|壤|土层|氮|磷|钾|传感器/.test(blob) && !/水质/.test(blob)
    case 'pest':
      return /虫情|虫体|测报/.test(blob) && !/杀虫/.test(blob)
    case 'lamp':
      return /杀虫|诱虫|风扇|灯/.test(blob)
    case 'growth':
      return /生长/.test(blob)
    case 'video':
      return /视频|监控|球机/.test(blob)
    default:
      return false
  }
}

/** 编号含 001 的设备优先（便于各类型统计页默认对准典型设备） */
const deviceNoHas001 = (d: SmartIotDeviceVO) => String(d.deviceNo || '').includes('001')

const sortDevicesPrefer001 = (devices: SmartIotDeviceVO[]) => {
  return [...devices].sort((a, b) => {
    const da = deviceNoHas001(a) ? 0 : 1
    const db = deviceNoHas001(b) ? 0 : 1
    if (da !== db) return da - db
    return String(a.deviceNo || '').localeCompare(String(b.deviceNo || ''), 'zh-CN', { numeric: true })
  })
}

/** 当前监测分类下的设备列表（无匹配时退化为全部），并已按 001 优先排序 */
const getFilteredDevicesForGroup = (group: MonitorGroupKey): SmartIotDeviceVO[] => {
  const list = allDevices.value.filter((d) => d.id != null)
  const hit = list.filter((d) => deviceMatchesGroup(d, group))
  const useList = hit.length ? hit : list
  return sortDevicesPrefer001(useList)
}

const devicesForActiveGroup = computed(() => {
  if (!activeGroup.value) return []
  return getFilteredDevicesForGroup(activeGroup.value)
})

const currentDevice = computed(() => {
  const id = selectedDeviceId.value
  if (id == null) return null
  return allDevices.value.find((d) => Number(d.id) === id) ?? null
})

const formatDeviceSelectLabel = (d: SmartIotDeviceVO) =>
  `${d.deviceName || '设备'}（${d.deviceNo || '-'}）`

/** 该类型下默认用于统计的设备：优先编号含 001，否则列表第一台（已按 001 优先排序） */
const defaultDeviceIdForGroup = (key: MonitorGroupKey): number | undefined => {
  const candidates = getFilteredDevicesForGroup(key)
  if (!candidates.length) return undefined
  const preferred = candidates.find((d) => deviceNoHas001(d)) ?? candidates[0]
  return preferred?.id != null ? Number(preferred.id) : undefined
}

const trendRows = ref<SmartIotStatisticsTrendVO[]>([])
const historyRows = ref<SmartIotDataCollectionVO[]>([])
const historyQuery = reactive({
  timeRange: [] as string[],
  chartType: 'line'
})

const collectionTypeOptions = SMART_IOT_COLLECTION_TYPE_OPTIONS

const formatDateTime = (value?: string) => {
  if (!value) return ''
  const parsed = dayjs(value)
  return parsed.isValid() ? parsed.format('YYYY-MM-DD HH:mm:ss') : value
}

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

const growthImageList = computed(() =>
  [...mediaCollectionRows.value]
    .filter((item) => !!item.imageUrl)
    .sort((a, b) => normalizeTimeNumber(b.collectTime) - normalizeTimeNumber(a.collectTime))
)

const growthImagePreviewList = computed(() =>
  growthImageList.value.map((item) => item.imageUrl || defaultImage)
)

const getCollectionTypeLabel = (value?: string) =>
  collectionTypeOptions.find((item) => item.value === value)?.label || value || '-'

const formatValue = (value?: number | string) => {
  if (value === undefined || value === null || value === '') return '--'
  return value
}

const historyFilteredRows = computed(() => {
  return [...historyRows.value]
    .filter((item) => {
      if (!historyQuery.timeRange.length || !item.collectTime) {
        return true
      }
      const time = normalizeTimeNumber(item.collectTime)
      const start = normalizeTimeNumber(historyQuery.timeRange[0])
      const end = normalizeTimeNumber(historyQuery.timeRange[1])
      return !!time && time >= start && time <= end
    })
    .map((item) => ({
      ...item,
      collectTime: formatDateTime(item.collectTime)
    }))
    .sort((a, b) => normalizeTimeNumber(a.collectTime) - normalizeTimeNumber(b.collectTime))
})

/** 从采集分页数据中按监测类型取最新一条（接口按采集时间倒序，每种类型首次出现即为最新） */
const buildCardsFromRows = (
  types: readonly string[],
  rows: SmartIotDataCollectionVO[]
): SmartIotStatisticsCardVO[] => {
  const latestByType = new Map<string, SmartIotDataCollectionVO>()
  for (const row of rows) {
    const mt = row.monitorType
    if (!mt || !types.includes(mt) || latestByType.has(mt)) continue
    latestByType.set(mt, row)
  }
  return types.map((monitorType) => {
    const latest = latestByType.get(monitorType)
    return {
      monitorType,
      value: latest?.value ?? undefined,
      unit: latest?.unit,
      updateTime: latest?.collectTime
    } as SmartIotStatisticsCardVO
  })
}

/** 后端限制每页最多 200 条，超出会报「每页条数最大值为 200」 */
const MAX_COLLECTION_PAGE_SIZE = 200

const fetchCollectionPage = async (
  pageNo: number,
  deviceId?: number,
  monitorType?: string
): Promise<{ list: SmartIotDataCollectionVO[]; total: number }> => {
  const params: Record<string, unknown> = {
    pageNo,
    pageSize: MAX_COLLECTION_PAGE_SIZE
  }
  if (deviceId != null) params.deviceId = deviceId
  if (monitorType) params.monitorType = monitorType
  const data = await SmartIotDataCollectionApi.getDataCollectionPage(params)
  return { list: data.list || [], total: Number(data.total) || 0 }
}

/** 设备详情「查看数据」同款：拉取该设备下采集记录（不分监测项），供生长图片墙等使用 */
const fetchMediaCollectionRows = async (deviceId: number): Promise<SmartIotDataCollectionVO[]> => {
  const merged: SmartIotDataCollectionVO[] = []
  const maxPages = 10
  for (let pageNo = 1; pageNo <= maxPages; pageNo++) {
    const { list, total } = await fetchCollectionPage(pageNo, deviceId, undefined)
    merged.push(...list)
    if (!list.length) break
    if (total > 0 && merged.length >= total) break
  }
  return merged
}

/** 无 monitorType：多页合并（时间倒序），直到当前分组各监测类型都有最新值或达到页数上限 */
const fetchCollectionRowsForCardBuild = async (
  deviceId: number | undefined,
  types: readonly string[]
): Promise<SmartIotDataCollectionVO[]> => {
  const merged: SmartIotDataCollectionVO[] = []
  const covered = new Set<string>()
  const maxPages = 15
  for (let pageNo = 1; pageNo <= maxPages; pageNo++) {
    const { list, total } = await fetchCollectionPage(pageNo, deviceId, undefined)
    merged.push(...list)
    for (const row of list) {
      const mt = row.monitorType
      if (mt && types.includes(mt)) covered.add(mt)
    }
    if (covered.size >= types.length || !list.length) break
    if (total > 0 && merged.length >= total) break
  }
  return merged
}

/** 单设备单指标趋势：多页合并，最多 5 页 */
const fetchTrendRowsForDevice = async (
  deviceId: number,
  monitorType: string
): Promise<SmartIotDataCollectionVO[]> => {
  const merged: SmartIotDataCollectionVO[] = []
  const maxPages = 5
  for (let pageNo = 1; pageNo <= maxPages; pageNo++) {
    const { list, total } = await fetchCollectionPage(pageNo, deviceId, monitorType)
    merged.push(...list)
    if (!list.length) break
    if (total > 0 && merged.length >= total) break
  }
  return merged
}

const refreshCurrentCards = async () => {
  if (!statsReady.value || activeGroup.value == null || selectedDeviceId.value == null) {
    currentCards.value = []
    return
  }
  const types = GROUP_MONITOR_TYPES[activeGroup.value]
  const devId = selectedDeviceId.value
  try {
    const rows = await fetchCollectionRowsForCardBuild(devId, types)
    currentCards.value = buildCardsFromRows(types, rows)
  } catch {
    currentCards.value = []
  }
}

const normalizeMonitorSelection = async () => {
  const cards = currentCards.value
  if (!cards.length) {
    selectedMonitorType.value = ''
    trendRows.value = []
    return
  }
  if (!cards.some((item) => item.monitorType === selectedMonitorType.value)) {
    selectedMonitorType.value = cards[0].monitorType
  }
  await loadTrend(selectedMonitorType.value)
}

/** 与设备总览 / 在线监测列表一致：仅叶子分类下的设备参与可选与统计 */
const loadAllDevices = async () => {
  devicesLoaded.value = false
  try {
    const [devicesRaw, tree] = await Promise.all([
      fetchAllSmartIotDevices(),
      SmartIotDeviceCategoryApi.getSimpleDeviceCategoryList().catch((): SmartIotDeviceCategoryVO[] => [])
    ])
    const filtered =
      tree?.length && collectLeafCategoryIds(tree).size > 0
        ? filterDevicesToLeafCategories(devicesRaw, tree)
        : devicesRaw
    allDevices.value = filtered
  } catch {
    allDevices.value = []
  } finally {
    devicesLoaded.value = true
  }
  if (statsReady.value && activeGroup.value && selectedDeviceId.value) {
    const stillInList = allDevices.value.some((d) => Number(d.id) === selectedDeviceId.value)
    if (!stillInList) {
      await selectMonitoringGroup(activeGroup.value)
    }
  }
}

/** 切换监测类型：始终默认该类型下「编号含 001」的设备（无则第一台），立即拉取统计 */
const selectMonitoringGroup = async (key: MonitorGroupKey) => {
  activeGroup.value = key
  const id = defaultDeviceIdForGroup(key)
  if (id == null || !Number.isFinite(id)) {
    selectedDeviceId.value = undefined
    currentCards.value = []
    trendRows.value = []
    historyRows.value = []
    mediaCollectionRows.value = []
    selectedMonitorType.value = ''
    const label = monitorGroups.find((g) => g.key === key)?.label || key
    ElMessage.warning(`「${label}」下暂无可关联设备`)
    return
  }
  selectedDeviceId.value = id
  lastDeviceIdByGroup[key] = id
  loading.value = true
  try {
    if (key === 'growth' || key === 'video') {
      mediaCollectionRows.value = await fetchMediaCollectionRows(id)
      currentCards.value = []
      selectedMonitorType.value = ''
      trendRows.value = []
      historyRows.value = []
      return
    }
    mediaCollectionRows.value = []
    await refreshCurrentCards()
    await normalizeMonitorSelection()
  } finally {
    loading.value = false
  }
}

/** 进入页面：自动选中第一个「有设备」的监测类型并加载默认 001 设备统计 */
const trySelectInitialGroup = async () => {
  for (const g of monitorGroups) {
    if (defaultDeviceIdForGroup(g.key) != null) {
      await selectMonitoringGroup(g.key)
      return
    }
  }
}

const onInlineDeviceIdChange = async (id: number | string | undefined) => {
  const num = id == null || id === '' ? NaN : Number(id)
  if (!Number.isFinite(num) || !activeGroup.value) return
  selectedDeviceId.value = num
  lastDeviceIdByGroup[activeGroup.value] = num
  loading.value = true
  try {
    if (activeGroup.value === 'growth' || activeGroup.value === 'video') {
      mediaCollectionRows.value = await fetchMediaCollectionRows(num)
      return
    }
    await refreshCurrentCards()
    await normalizeMonitorSelection()
  } finally {
    loading.value = false
  }
}

const rowsToTrend = (rows: SmartIotDataCollectionVO[]): SmartIotStatisticsTrendVO[] => {
  const sorted = [...rows]
    .filter((r) => r.collectTime != null && r.collectTime !== '')
    .sort((a, b) => normalizeTimeNumber(a.collectTime) - normalizeTimeNumber(b.collectTime))
  const tail = sorted.slice(-48)
  return tail.map((r) => {
    const ct = r.collectTime
    let timeStr = ''
    if (ct != null && ct !== '') {
      if (typeof ct === 'number') timeStr = String(ct)
      else if (ct instanceof Date) timeStr = ct.toISOString()
      else timeStr = String(ct)
    }
    return {
      time: timeStr,
      value: Number(r.value ?? 0)
    }
  })
}

/** 24h 趋势横轴：用统一时间戳解析，避免仅日期或解析失败导致全部为 00:00 */
const buildTrendXAxisLabels = (rows: SmartIotStatisticsTrendVO[]): string[] => {
  if (!rows.length) return []
  const msList = rows.map((item) => normalizeTimeNumber(item.time))
  const validMs = msList.filter((m) => m > 0)
  if (!validMs.length) {
    return rows.map((r) => (r.time ? String(r.time) : '--'))
  }
  const minMs = Math.min(...validMs)
  const maxMs = Math.max(...validMs)
  const dMin = dayjs(minMs)
  const dMax = dayjs(maxMs)
  const sameCalendarDay =
    dMin.isValid() && dMax.isValid() && dMin.isSame(dMax, 'day')

  let labels = msList.map((ms, idx) => {
    if (!ms) return rows[idx]?.time ? String(rows[idx].time) : '--'
    const d = dayjs(ms)
    if (!d.isValid()) return String(rows[idx]?.time ?? '--')
    return sameCalendarDay ? d.format('HH:mm') : d.format('MM-DD HH:mm')
  })

  const uniq = new Set(labels.filter((l) => l !== '--'))
  if (labels.length > 1 && uniq.size === 1) {
    labels = msList.map((ms, idx) => {
      if (!ms) return rows[idx]?.time ? String(rows[idx].time) : '--'
      const d = dayjs(ms)
      if (!d.isValid()) return String(rows[idx]?.time ?? '--')
      return d.format('MM-DD HH:mm')
    })
  }
  const uniq2 = new Set(labels.filter((l) => l !== '--'))
  if (labels.length > 1 && uniq2.size === 1) {
    labels = msList.map((ms) => {
      if (!ms) return '--'
      const d = dayjs(ms)
      return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : '--'
    })
  }
  return labels
}

const loadTrend = async (monitorType?: string) => {
  if (!monitorType || !statsReady.value || selectedDeviceId.value == null) {
    trendRows.value = []
    return
  }
  trendLoading.value = true
  try {
    const list = await fetchTrendRowsForDevice(selectedDeviceId.value, monitorType)
    trendRows.value = rowsToTrend(list)
    selectedMonitorType.value = monitorType
    await loadHistoryData()
  } finally {
    trendLoading.value = false
  }
}

const handleMonitorChange = async (monitorType: string) => {
  if (!monitorType || monitorType === selectedMonitorType.value) return
  await loadTrend(monitorType)
}

const loadHistoryData = async () => {
  if (!selectedMonitorType.value) {
    historyRows.value = []
    return
  }
  historyLoading.value = true
  try {
    const params: Record<string, unknown> = {
      pageNo: 1,
      pageSize: 200,
      monitorType: selectedMonitorType.value
    }
    if (statsReady.value && selectedDeviceId.value != null) {
      params.deviceId = selectedDeviceId.value
    }
    const data = await SmartIotDataCollectionApi.getDataCollectionPage(params)
    historyRows.value = data.list || []
  } finally {
    historyLoading.value = false
  }
}

const resetHistoryQuery = async () => {
  historyQuery.timeRange = []
  historyQuery.chartType = 'line'
  await loadHistoryData()
}

const trendChartOptions = computed<EChartsOption>(() => {
  const rows = trendRows.value || []
  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const point = params?.[0]
        if (!point) return ''
        const idx = typeof point.dataIndex === 'number' ? point.dataIndex : 0
        const ms = normalizeTimeNumber(rows[idx]?.time)
        const when =
          ms && dayjs(ms).isValid() ? dayjs(ms).format('YYYY-MM-DD HH:mm:ss') : point.axisValue
        return `${when}<br/>${selectedMonitorType.value}：${point.data}`
      }
    },
    grid: { left: 36, right: 16, top: 28, bottom: 22, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: buildTrendXAxisLabels(rows),
      axisLabel: { interval: 'auto', hideOverlap: true }
    },
    yAxis: {
      type: 'value',
      name: selectedMonitorType.value,
      nameTextStyle: { fontSize: 11 }
    },
    series: [
      {
        name: selectedMonitorType.value,
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        itemStyle: { color: '#1d4ed8' },
        areaStyle: {
          color: 'rgba(29, 78, 216, 0.12)'
        },
        lineStyle: { width: 2 },
        data: rows.map((item) => Number(item.value || 0))
      }
    ]
  }
})

/** 历史图表横轴：日期与时间分两行，减轻挤压 */
const formatHistoryChartAxisLabel = (collectTimeLabel: string) => {
  const ms = normalizeTimeNumber(collectTimeLabel)
  if (!ms) return collectTimeLabel || '-'
  const d = dayjs(ms)
  if (!d.isValid()) return collectTimeLabel || '-'
  return `${d.format('YYYY-MM-DD')}\n${d.format('HH:mm')}`
}

const historyChartOptions = computed<EChartsOption>(() => {
  const rows = historyFilteredRows.value || []
  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const point = params?.[0]
        if (!point) return ''
        const axis = String(point.axisValue ?? '').replace(/\n/g, ' ')
        return `${axis}<br/>${selectedMonitorType.value}：${point.data}`
      }
    },
    grid: { left: 36, right: 16, top: 28, bottom: 44, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: historyQuery.chartType === 'bar',
      data: rows.map((item) => formatHistoryChartAxisLabel(item.collectTime)),
      axisLabel: {
        interval: 'auto',
        hideOverlap: true,
        fontSize: 11,
        lineHeight: 14
      }
    },
    yAxis: {
      type: 'value',
      name: selectedMonitorType.value,
      nameTextStyle: { fontSize: 11 }
    },
    series: [
      {
        name: selectedMonitorType.value,
        type: historyQuery.chartType,
        smooth: historyQuery.chartType === 'line',
        symbol: historyQuery.chartType === 'line' ? 'circle' : 'none',
        symbolSize: 8,
        itemStyle: { color: '#1d4ed8' },
        areaStyle:
          historyQuery.chartType === 'line'
            ? {
                color: 'rgba(29, 78, 216, 0.12)'
              }
            : undefined,
        lineStyle: historyQuery.chartType === 'line' ? { width: 2 } : undefined,
        barMaxWidth: historyQuery.chartType === 'bar' ? 28 : undefined,
        data: rows.map((item) => Number(item.value || 0))
      }
    ]
  }
})

onMounted(async () => {
  await loadAllDevices()
  await trySelectInitialGroup()
})
</script>

<style scoped lang="scss">
.iot-statistics-viewport {
  display: block;
}

.iot-statistics-viewport__empty {
  margin-top: 8px;
}

.iot-statistics-dashboard {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.iot-statistics-dashboard__snapshot {
  :deep(.el-card) {
    margin-bottom: 0 !important;
  }

  :deep(.el-card__body) {
    padding: 10px 12px;
  }
}

.iot-statistics-dashboard__history {
  :deep(.el-card) {
    margin-bottom: 0 !important;
  }
}

.iot-statistics-card--history {
  :deep(.el-card__header) {
    padding: 10px 12px;
    min-height: auto;
  }

  :deep(.el-card__body) {
    padding: 10px 12px !important;
  }
}

.iot-statistics-history__body {
  display: block;
}

.iot-statistics-history__form {
  flex-wrap: wrap;
}

.iot-statistics-page--compact-top :deep(.el-card) {
  margin-bottom: 8px !important;
}

.iot-statistics-page__hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.iot-statistics-page__hero-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
}

.iot-statistics-page__switch--tabs {
  display: flex;
  flex-wrap: wrap;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  background: #fff;
}

.iot-stat-tab {
  padding: 6px 12px;
  margin: 0;
  border: none;
  border-right: 1px solid #e2e8f0;
  background: #fff;
  color: #64748b;
  font-size: 14px;
  cursor: pointer;
  transition:
    background 0.15s ease,
    color 0.15s ease;

  &:last-of-type {
    border-right: none;
  }

  &:hover {
    color: #2563eb;
    background: #f8fafc;
  }

  &.is-active {
    background: linear-gradient(180deg, #eff6ff 0%, #e0ecff 100%);
    color: #1d4ed8;
    font-weight: 700;
  }
}

.iot-statistics-page__title {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
}

.iot-statistics-page__desc {
  margin-top: 4px;
  color: #64748b;
  font-size: 13px;
  line-height: 1.5;
}

.iot-statistics-device-panel {
  margin-bottom: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: linear-gradient(180deg, #fafbff 0%, #f1f5f9 100%);
}

.iot-statistics-device-panel__row {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  min-width: 0;
}

.iot-statistics-device-panel__fields {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px 20px;
  flex: 1;
  min-width: 0;
}

.iot-statistics-device-panel__item {
  display: flex;
  flex-direction: column;
  /* 标签行与数值行间距：在原先约 1px 基础上加倍，并保证可读 */
  gap: 10px;
  flex: 0 1 auto;
  min-width: 0;
  max-width: none;
}

/* 不占满剩余宽度，避免出现监测类型与后续字段之间大块空白 */
.iot-statistics-device-panel__item--type {
  flex: 0 1 auto;
  min-width: 120px;
  max-width: min(560px, 100%);
}

.iot-statistics-device-panel__switch-inline {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 20px;
  border-left: 1px solid #e2e8f0;
}

@media (max-width: 1200px) {
  .iot-statistics-device-panel__row {
    flex-wrap: wrap;
  }

  .iot-statistics-device-panel__fields {
    flex-wrap: wrap;
  }

  .iot-statistics-device-panel__switch-inline {
    width: 100%;
    border-left: none;
    padding-left: 0;
    padding-top: 8px;
    border-top: 1px solid #e2e8f0;
  }
}

.iot-statistics-device-panel__k {
  font-size: 11px;
  color: #64748b;
  font-weight: 600;
}

.iot-statistics-device-panel__v {
  font-size: 12px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.5;
  white-space: normal;
  word-break: break-word;
}

.iot-statistics-device-panel__toolbar-label {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  flex-shrink: 0;
}

.iot-statistics-device-panel__select {
  width: 200px;
}

.iot-statistics-layout {
  align-items: stretch;
}

.iot-statistics-kpis--grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  align-content: start;
}

.iot-statistics-kpis__empty {
  grid-column: 1 / -1;
}

.iot-statistics-kpi {
  padding: 18px;
  border-radius: 18px;
  background: linear-gradient(180deg, #f8fbff 0%, #eef5ff 100%);
  border: 1px solid #dbeafe;
  cursor: pointer;
  transition: all 0.2s ease;
}

.iot-statistics-kpi--compact {
  padding: 5px 6px;
  border-radius: 6px;
  width: 100%;
  box-sizing: border-box;
  min-width: 0;
}

.iot-statistics-kpi--compact .iot-statistics-kpi__header {
  gap: 6px;
}

.iot-statistics-kpi--compact .iot-statistics-kpi__name {
  font-size: 12px;
}

.iot-statistics-kpi--compact .iot-statistics-kpi__value {
  margin-top: 4px;
  font-size: 16px;
}

.iot-statistics-kpi--compact .iot-statistics-kpi__time {
  margin-top: 4px;
  font-size: 10px;
}

.iot-statistics-kpi--compact .iot-statistics-kpi__unit {
  font-size: 11px;
}

.iot-statistics-kpi:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.08);
}

.iot-statistics-kpi.is-active {
  border-color: #3b82f6;
  box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.35);
  background: linear-gradient(180deg, #eff6ff 0%, #e0ecff 100%);
}

.iot-statistics-kpi__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.iot-statistics-kpi__name {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}

.iot-statistics-kpi__value {
  margin-top: 18px;
  font-size: 30px;
  font-weight: 700;
  color: #1d4ed8;
}

.iot-statistics-kpi__unit {
  margin-left: 6px;
  font-size: 14px;
  color: #64748b;
}

.iot-statistics-kpi__time {
  margin-top: 12px;
  color: #64748b;
  font-size: 13px;
}

.iot-statistics-card {
  height: 100%;
}

.iot-statistics-card--trend {
  :deep(.el-card__header) {
    padding: 8px 12px;
    min-height: auto;
  }

  :deep(.el-card__body) {
    padding: 8px 12px 10px;
  }
}

.iot-statistics-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.iot-statistics-card__header--compact {
  align-items: center;
  gap: 10px;
}

.iot-statistics-card__title {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
}

.iot-statistics-card__title--sm {
  font-size: 14px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.3;
}

.iot-statistics-card__desc {
  margin-top: 6px;
  color: #64748b;
  font-size: 13px;
}

@media (max-width: 768px) {
  .iot-statistics-card__header {
    flex-direction: column;
  }

  .iot-statistics-page__hero-actions {
    align-items: stretch;
    width: 100%;
  }
}

/* 与设备详情「查看数据」中生长 / 视频区块视觉对齐 */
.iot-statistics-media {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.iot-statistics-media-panel {
  padding: 4px 0;
}

.iot-statistics-media-panel__header {
  margin-bottom: 12px;
}

.iot-statistics-media-panel__title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.iot-statistics-media-panel__desc {
  margin-top: 4px;
  color: #909399;
  font-size: 13px;
}

.iot-statistics-media-placeholder {
  min-height: 280px;
  border: 1px dashed #bfd3f2;
  border-radius: 12px;
  background: linear-gradient(180deg, #f8fbff 0%, #eef5ff 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #6b7280;
  text-align: center;
  padding: 20px;
}

.iot-statistics-media-placeholder__title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.iot-statistics-media-placeholder__text {
  max-width: 520px;
  line-height: 1.65;
  font-size: 13px;
}

.iot-statistics-growth-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 14px;
}

.iot-statistics-growth-gallery__card {
  border-radius: 10px;
}

.iot-statistics-growth-gallery__image {
  width: 100%;
  height: 168px;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f7fa;
}

.iot-statistics-growth-gallery__meta {
  margin-top: 8px;
  font-size: 12px;
  color: #606266;
  line-height: 1.5;
}
</style>
