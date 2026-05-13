import dayjs from 'dayjs'
import { SmartIotDataCollectionApi, SmartIotDataCollectionVO } from '@/api/smartiot/collection'
import { normalizeSmartIotOnlineStatus, SmartIotDeviceApi, SmartIotDeviceVO } from '@/api/smartiot/device'
import { SmartIotDeviceCategoryApi, SmartIotDeviceCategoryVO } from '@/api/smartiot/device-category'
import {
  fetchAllSmartIotDevices,
  filterDevicesToLeafCategories
} from '@/utils/smartiot/deviceOverviewScope'
import { SmartIotParkApi, SmartIotParkVO } from '@/api/smartiot/park'
import { SmartIotPlantPlanApi, SmartIotPlantPlanVO } from '@/api/smartiot/plan'
import { buildCropShareFromPlans, resolvePlanPlantingAreaMu } from '@/utils/smartiot/planVarietyShare'
import { SmartIotFarmRecordApi, SmartIotFarmRecordVO } from '@/api/smartiot/record'
import {
  SmartIotWarningMessageApi,
  SmartIotWarningMessageVO
} from '@/api/smartiot/warning-message'

export interface BigScreenIndustryMetricVO {
  label: string
  value: number
  unit: string
  trend: string
}

export interface BigScreenAreaDistributionVO {
  name: string
  value: number
}

export interface BigScreenBaseGalleryVO {
  name: string
  location: string
  imageUrl: string
  description: string
}

export interface BigScreenCropShareVO {
  name: string
  value: number
}

export interface BigScreenScaleAnalysisVO {
  name: string
  area: number
  outputValue: number
}

export interface BigScreenProductionTrendVO {
  month: string
  operationArea: number
  recordCount: number
}

export interface BigScreenSoilMonitorVO {
  baseName: string
  moisture: number
  temperature: number
  nitrogen: number
  phosphorus: number
  potassium: number
}

export interface BigScreenWeatherTrendVO {
  time: string
  /** 该时间桶内无对应采集时为 null，避免与实测 0℃ / 0% 混淆 */
  temperature: number | null
  humidity: number | null
  /** 无雨量记录时为 null；展示时可按 0 处理 */
  rainfall: number | null
}

export interface BigScreenDevicePointVO {
  id: number
  name: string
  type: string
  status: 'ONLINE' | 'OFFLINE' | 'WARNING'
  longitude: number
  latitude: number
  left: string
  top: string
}

export interface BigScreenEventVO {
  title: string
  level: string
  time: string
  detail: string
}

export interface BigScreenSummaryVO {
  countyName: string
  plantingAreaMu: number
  annualOutputTon: number
  onlineDeviceCount: number
  /** 离线设备台数（与在线设备同一口径：叶子分类下的设备，onlineStatus=3） */
  offlineDeviceCount: number
  warningCount: number
  baseCount: number
}

export interface BigScreenMapConfigVO {
  zoom: number
  centerLng?: number
  centerLat?: number
  minZoom?: number
  maxZoom?: number
  subdomains: string[]
}

export interface BigScreenOverviewVO {
  title: string
  summary: BigScreenSummaryVO
  industryMetrics: BigScreenIndustryMetricVO[]
  areaDistribution: BigScreenAreaDistributionVO[]
  baseGallery: BigScreenBaseGalleryVO[]
  cropShare: BigScreenCropShareVO[]
  scaleAnalysis: BigScreenScaleAnalysisVO[]
  productionTrend: BigScreenProductionTrendVO[]
  soilMonitors: BigScreenSoilMonitorVO[]
  weatherTrend: BigScreenWeatherTrendVO[]
  devicePoints: BigScreenDevicePointVO[]
  eventList: BigScreenEventVO[]
  mapConfig: BigScreenMapConfigVO
}

const DEFAULT_MAP_CONFIG: BigScreenMapConfigVO = {
  zoom: 11,
  centerLng: 111.5758,
  centerLat: 35.4911,
  minZoom: 9,
  maxZoom: 16,
  subdomains: ['0', '1', '2', '3', '4', '5', '6', '7']
}

const BIG_PAGE_SIZE = 200
/** 气象趋势单独按类型拉页：混表前 200 条常为土壤/虫情等，过滤后几乎没有最新气象点 */
const WEATHER_MONITOR_TYPES = ['空气温度', '空气湿度', '雨量'] as const
const ENABLE_BIGSCREEN_FALLBACK = true

type PageData<T> = {
  list: T[]
  total: number
}

const parseNumber = (value: unknown, fallback = 0) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : fallback
}

const emptyPage = <T>(): PageData<T> => ({
  list: [],
  total: 0
})

const safePageRequest = async <T>(requester: () => Promise<any>): Promise<PageData<T>> => {
  try {
    const data = await requester()
    return {
      list: Array.isArray(data?.list) ? data.list : [],
      total: parseNumber(data?.total)
    }
  } catch (error) {
    console.error('[bigscreen] page request failed', error)
    return emptyPage<T>()
  }
}

const safeListRequest = async <T>(requester: () => Promise<any>): Promise<T[]> => {
  try {
    const data = await requester()
    return Array.isArray(data) ? data : []
  } catch (error) {
    console.error('[bigscreen] list request failed', error)
    return []
  }
}

/** 各气象监测类型各取一页（按采集时间倒序），保证趋势图用的是最新时段数据 */
const fetchWeatherCollectionsForBigScreen = async (): Promise<SmartIotDataCollectionVO[]> => {
  const pages = await Promise.all(
    WEATHER_MONITOR_TYPES.map((monitorType) =>
      safePageRequest<SmartIotDataCollectionVO>(() =>
        SmartIotDataCollectionApi.getDataCollectionPage({
          pageNo: 1,
          pageSize: BIG_PAGE_SIZE,
          monitorType
        })
      )
    )
  )
  const merged = pages.flatMap((p) => (p?.list || []) as SmartIotDataCollectionVO[])
  const seen = new Set<number>()
  return merged.filter((item) => {
    const id = item.id
    if (id == null || id === 0) return true
    if (seen.has(id)) return false
    seen.add(id)
    return true
  })
}

const round = (value: number, digits = 1) => {
  const base = 10 ** digits
  return Math.round(value * base) / base
}

const toTon = (value: number, unit?: string) => {
  return unit === '公斤' ? value / 1000 : value
}

const formatMonthLabel = (value?: string) => {
  if (!value) return ''
  return dayjs(value).isValid() ? dayjs(value).format('M月') : value
}

const formatTimeLabel = (value?: string) => {
  if (!value) return ''
  return dayjs(value).isValid() ? dayjs(value).format('MM-DD HH:mm') : value
}

const buildStatus = (value?: unknown): BigScreenDevicePointVO['status'] => {
  const os = normalizeSmartIotOnlineStatus(value)
  if (os === 1) return 'ONLINE'
  if (os === 2) return 'WARNING'
  return 'OFFLINE'
}

const buildLevelLabel = (value?: string) => {
  if (value === 'level1') return '告警'
  if (value === 'level2') return '预警'
  return '提示'
}

const buildDevicePoint = (item: SmartIotDeviceVO): BigScreenDevicePointVO | null => {
  const longitude = parseNumber(item.longitude, NaN)
  const latitude = parseNumber(item.latitude, NaN)
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
    return null
  }
  return {
    id: item.id || 0,
    name: item.deviceName,
    type: item.monitorType || item.categoryName || '设备',
    status: buildStatus(item.onlineStatus),
    longitude,
    latitude,
    left: '50%',
    top: '50%'
  }
}

const sortByTimeDesc = <T>(list: T[], getTime: (item: T) => string | undefined) => {
  return [...list].sort((a, b) => dayjs(getTime(b)).valueOf() - dayjs(getTime(a)).valueOf())
}

const pickLatestValue = (
  list: SmartIotDataCollectionVO[],
  monitorType: string,
  baseName: string
) => {
  const record = sortByTimeDesc(
    list.filter((item) => item.monitorType === monitorType && item.baseName === baseName),
    (item) => item.collectTime
  )[0]
  return parseNumber(record?.value)
}

const buildAreaDistribution = (parks: SmartIotParkVO[]) => {
  return parks
    .map((park) => ({
      name: park.parkName,
      value: round(
        (park.plotList || []).reduce((sum, plot) => sum + parseNumber(plot.area), 0),
        1
      )
    }))
    .filter((item) => item.value > 0)
}

const buildProductionTrend = (records: SmartIotFarmRecordVO[]) => {
  const grouped = records.reduce(
    (acc, item) => {
      const month = formatMonthLabel(item.recordTime)
      if (!month) return acc
      if (!acc[month]) {
        acc[month] = { month, operationArea: 0, recordCount: 0, order: dayjs(item.recordTime).valueOf() }
      }
      acc[month].operationArea += parseNumber(item.landArea)
      acc[month].recordCount += 1
      return acc
    },
    {} as Record<string, { month: string; operationArea: number; recordCount: number; order: number }>
  )

  return Object.values(grouped)
    .sort((a, b) => a.order - b.order)
    .map((item) => ({
      month: item.month,
      operationArea: round(item.operationArea, 1),
      recordCount: item.recordCount
    }))
}

const pickParkCoverImage = (park: SmartIotParkVO): string => {
  const direct = (park.imageUrl && String(park.imageUrl).trim()) || ''
  if (direct) {
    return direct
  }
  for (const plot of park.plotList || []) {
    const u = plot.imageUrl && String(plot.imageUrl).trim()
    if (u) {
      return u
    }
  }
  return ''
}

const buildBaseGallery = (parks: SmartIotParkVO[]) => {
  return parks.slice(0, 5).map((park) => ({
    name: park.parkName,
    location: park.address || park.contactAddress || '绛县山楂产业基地',
    imageUrl: pickParkCoverImage(park),
    description: park.remark || '基地长势稳定，适合用于驾驶舱图片轮播展示。'
  }))
}

/** 列表接口常缺图片，对轮播前几条补拉详情，仅用接口返回的 imageUrl / 地块图 */
const enrichParksForGallery = async (parks: SmartIotParkVO[]): Promise<SmartIotParkVO[]> => {
  const head = parks.slice(0, 5)
  const rest = parks.slice(5)
  const merged = await Promise.all(
    head.map(async (park) => {
      if (pickParkCoverImage(park) || !park.id) {
        return park
      }
      try {
        const detail = await SmartIotParkApi.get(park.id)
        return {
          ...park,
          imageUrl: detail.imageUrl || park.imageUrl,
          plotList: detail.plotList?.length ? detail.plotList : park.plotList
        }
      } catch {
        return park
      }
    })
  )
  return [...merged, ...rest]
}

const buildScaleAnalysis = (parks: SmartIotParkVO[], plans: SmartIotPlantPlanVO[]) => {
  return parks.map((park) => {
    const basePlans = plans.filter((item) => item.baseName === park.parkName)
    const area = basePlans.reduce((sum, p) => sum + resolvePlanPlantingAreaMu(p, parks), 0)
    const outputValue = basePlans.reduce((sum, item) => sum + parseNumber(item.outputValue), 0)

    return {
      name: park.parkName,
      area: round(area, 1),
      // 计划表 outputValue 为「万元」，按基地汇总后仍为万元
      outputValue: round(outputValue, 1)
    }
  })
}

const buildSoilMonitors = (collections: SmartIotDataCollectionVO[]) => {
  const soilTypes = ['土壤湿度', '土壤温度', '土壤氮', '土壤磷', '土壤钾']
  const baseNames = Array.from(
    new Set(
      collections
        .filter((item) => soilTypes.includes(item.monitorType) && item.baseName)
        .map((item) => item.baseName as string)
    )
  )

  return baseNames.map((baseName) => ({
    baseName,
    moisture: pickLatestValue(collections, '土壤湿度', baseName),
    temperature: pickLatestValue(collections, '土壤温度', baseName),
    nitrogen: pickLatestValue(collections, '土壤氮', baseName),
    phosphorus: pickLatestValue(collections, '土壤磷', baseName),
    potassium: pickLatestValue(collections, '土壤钾', baseName)
  }))
}

/**
 * 按「MM-DD HH:mm」时间桶聚合；同一桶内各指标取 collectTime 最新的一条。
 * 某指标在该桶内无记录时输出 null，勿用 0 占位（否则会出现「只有雨量有数据却显示温湿度为 0」的假零点）。
 */
const buildWeatherTrend = (collections: SmartIotDataCollectionVO[]) => {
  const weatherTypeSet = new Set<string>(WEATHER_MONITOR_TYPES)
  type Slot = {
    time: string
    temperature: number
    humidity: number
    rainfall: number
    tempTs: number
    humTs: number
    rainTs: number
  }

  const slots: Record<string, Slot> = {}

  for (const item of collections) {
    if (!item.collectTime || !weatherTypeSet.has(item.monitorType)) {
      continue
    }
    const key = formatTimeLabel(item.collectTime)
    if (!key) continue
    const ts = dayjs(item.collectTime).valueOf()
    if (!Number.isFinite(ts)) continue

    if (!slots[key]) {
      slots[key] = {
        time: key,
        temperature: 0,
        humidity: 0,
        rainfall: 0,
        tempTs: -1,
        humTs: -1,
        rainTs: -1
      }
    }
    const slot = slots[key]
    if (item.monitorType === '空气温度' && ts >= slot.tempTs) {
      slot.tempTs = ts
      slot.temperature = parseNumber(item.value)
    } else if (item.monitorType === '空气湿度' && ts >= slot.humTs) {
      slot.humTs = ts
      slot.humidity = parseNumber(item.value)
    } else if (item.monitorType === '雨量' && ts >= slot.rainTs) {
      slot.rainTs = ts
      slot.rainfall = parseNumber(item.value)
    }
  }

  const orderOf = (s: Slot) => {
    const parts = [s.tempTs, s.humTs, s.rainTs].filter((t) => t >= 0)
    return parts.length ? Math.max(...parts) : 0
  }

  const rawRows = Object.values(slots)
    .map((slot) => ({
      time: slot.time,
      order: orderOf(slot),
      temperature: slot.tempTs >= 0 ? slot.temperature : null,
      humidity: slot.humTs >= 0 ? slot.humidity : null,
      rainfall: slot.rainTs >= 0 ? slot.rainfall : null
    }))
    .filter((row) => row.order > 0)
    .sort((a, b) => a.order - b.order)
    .slice(-8)
    .map(({ order, ...item }) => item)

  return forwardFillWeatherTempHumidity(rawRows)
}

/** 温度、湿度在时间上往往不同步上报，用上一时刻值填充缺失桶，便于曲线连续且 tooltip 不因缺字段显示假 0 */
const forwardFillWeatherTempHumidity = (rows: BigScreenWeatherTrendVO[]): BigScreenWeatherTrendVO[] => {
  let lastT: number | null = null
  let lastH: number | null = null
  return rows.map((row) => {
    const temperature = row.temperature != null ? row.temperature : lastT
    const humidity = row.humidity != null ? row.humidity : lastH
    if (row.temperature != null) lastT = row.temperature
    if (row.humidity != null) lastH = row.humidity
    return {
      ...row,
      temperature,
      humidity
    }
  })
}

const buildEventList = (
  warnings: SmartIotWarningMessageVO[],
  devices: SmartIotDeviceVO[]
): BigScreenEventVO[] => {
  const warningEvents = sortByTimeDesc(warnings, (item) => item.warningTime).map((item) => ({
    title: `${item.deviceName || '设备'}${item.warningType ? ` ${item.warningType}` : ''}`.trim(),
    level: buildLevelLabel(item.level),
    time: item.warningTime || '',
    detail: item.message || '系统触发预警，请及时处理。'
  }))

  const offlineEvents = devices
    .filter((item) => item.onlineStatus === 3)
    .map((item) => ({
      title: `${item.deviceName} 离线`,
      level: '告警',
      time: item.createTime ? String(item.createTime) : dayjs().format('YYYY-MM-DD HH:mm:ss'),
      detail: item.remark || '设备当前离线，请排查网络、供电和采集链路。'
    }))

  return [...warningEvents, ...offlineEvents].slice(0, 6)
}

const buildIndustryMetrics = (params: {
  totalArea: number
  totalYieldTon: number
  planCount: number
  recordCount: number
  taskArea: number
  onlineCount: number
  deviceCount: number
}) => {
  const onlineRate = params.deviceCount
    ? round((params.onlineCount / params.deviceCount) * 100, 1)
    : 0

  return [
    {
      label: '种植面积',
      value: round(params.totalArea, 1),
      unit: '亩',
      trend: `${params.planCount} 个计划`
    },
    {
      label: '预计产量',
      value: round(params.totalYieldTon, 1),
      unit: '吨',
      trend: `${params.planCount} 个计划`
    },
    {
      label: '农事记录',
      value: params.recordCount,
      unit: '条',
      trend: `${round(params.taskArea, 1)} 亩作业`
    },
    {
      label: '在线设备',
      value: params.onlineCount,
      unit: '台',
      trend: `${onlineRate}% 在线率`
    }
  ]
}

const buildMockOverview = (): BigScreenOverviewVO => ({
  title: '绛县山楂产业可视化驾驶舱',
  summary: {
    countyName: '山西省运城市绛县',
    plantingAreaMu: 28600,
    annualOutputTon: 52400,
    onlineDeviceCount: 126,
    offlineDeviceCount: 14,
    warningCount: 5,
    baseCount: 12
  },
  industryMetrics: [
    { label: '种植面积', value: 28600, unit: '亩', trend: '12 个基地' },
    { label: '预计产量', value: 52400, unit: '吨', trend: '18 个计划' },
    { label: '农事记录', value: 186, unit: '条', trend: '932.5 亩作业' },
    { label: '在线设备', value: 126, unit: '台', trend: '94.7% 在线率' }
  ],
  areaDistribution: [
    { name: '古绛镇示范园', value: 6200 },
    { name: '横水镇智慧果园', value: 7100 },
    { name: '安峪镇生态种植园', value: 5600 },
    { name: '南樊镇标准化基地', value: 4900 },
    { name: '卫庄镇联营果园', value: 4800 }
  ],
  baseGallery: [],
  cropShare: [
    { name: '大金星', value: 34 },
    { name: '粉口', value: 22 },
    { name: '大五棱', value: 18 },
    { name: '敞口', value: 14 },
    { name: '晚秋红', value: 12 }
  ],
  scaleAnalysis: [
    { name: '古绛镇示范园', area: 6200, outputValue: 1380 },
    { name: '横水镇智慧果园', area: 7100, outputValue: 1620 },
    { name: '安峪镇生态种植园', area: 5600, outputValue: 1180 },
    { name: '南樊镇标准化基地', area: 4900, outputValue: 1320 },
    { name: '卫庄镇联营果园', area: 4800, outputValue: 1090 }
  ],
  productionTrend: [
    { month: '3月', operationArea: 120, recordCount: 18 },
    { month: '4月', operationArea: 168, recordCount: 26 },
    { month: '5月', operationArea: 215, recordCount: 31 },
    { month: '6月', operationArea: 238, recordCount: 34 },
    { month: '7月', operationArea: 246, recordCount: 29 },
    { month: '8月', operationArea: 280, recordCount: 36 }
  ],
  soilMonitors: [
    {
      baseName: '横水镇智慧果园',
      moisture: 72,
      temperature: 66,
      nitrogen: 58,
      phosphorus: 62,
      potassium: 69
    },
    {
      baseName: '南樊镇标准化基地',
      moisture: 64,
      temperature: 61,
      nitrogen: 55,
      phosphorus: 57,
      potassium: 52
    },
    {
      baseName: '古绛镇示范园',
      moisture: 69,
      temperature: 63,
      nitrogen: 61,
      phosphorus: 60,
      potassium: 66
    }
  ],
  weatherTrend: [
    { time: '04-24 08:00', temperature: 18, humidity: 69, rainfall: 0 },
    { time: '04-24 10:00', temperature: 21, humidity: 63, rainfall: 0 },
    { time: '04-24 12:00', temperature: 24, humidity: 55, rainfall: 1.2 },
    { time: '04-24 14:00', temperature: 26, humidity: 51, rainfall: 0.6 },
    { time: '04-24 16:00', temperature: 23, humidity: 58, rainfall: 0 },
    { time: '04-24 18:00', temperature: 20, humidity: 64, rainfall: 0 }
  ],
  devicePoints: [
    {
      id: 1,
      name: '古绛东区气象站',
      type: '空气温度',
      status: 'ONLINE',
      longitude: 111.5624,
      latitude: 35.4892,
      left: '50%',
      top: '50%'
    },
    {
      id: 2,
      name: '横水南坡土壤墒情仪',
      type: '土壤湿度',
      status: 'WARNING',
      longitude: 111.4871,
      latitude: 35.512,
      left: '50%',
      top: '50%'
    },
    {
      id: 3,
      name: '南樊核心土壤钾传感器',
      type: '土壤钾',
      status: 'WARNING',
      longitude: 111.5216,
      latitude: 35.4634,
      left: '50%',
      top: '50%'
    },
    {
      id: 4,
      name: '卫庄东岭风速监测器',
      type: '风速',
      status: 'OFFLINE',
      longitude: 111.451,
      latitude: 35.5408,
      left: '50%',
      top: '50%'
    }
  ],
  eventList: [
    {
      title: '横水南坡土壤墒情仪 土壤湿度',
      level: '预警',
      time: '2026-06-14 10:05:00',
      detail: '土壤湿度低于 18%，建议立即补水。'
    },
    {
      title: '南樊核心土壤钾传感器 土壤钾',
      level: '预警',
      time: '2026-06-18 09:35:00',
      detail: '土壤钾低于 120mg/kg，建议补施高钾肥。'
    },
    {
      title: '卫庄东岭风速监测器 离线',
      level: '告警',
      time: '2026-04-24 09:00:00',
      detail: '设备通信异常，请尽快现场排查。'
    }
  ],
  mapConfig: DEFAULT_MAP_CONFIG
})

const shouldUseFallback = (data: BigScreenOverviewVO) => {
  return (
    data.summary.baseCount <= 0 &&
    data.industryMetrics.every((item) => item.value <= 0) &&
    data.areaDistribution.length === 0 &&
    data.productionTrend.length === 0 &&
    data.soilMonitors.length === 0 &&
    data.weatherTrend.length === 0 &&
    data.devicePoints.length === 0 &&
    data.eventList.length === 0
  )
}

const fetchAllParks = async (): Promise<SmartIotParkVO[]> => {
  const pageSize = BIG_PAGE_SIZE
  const acc: SmartIotParkVO[] = []
  let pageNo = 1
  let total = 0
  do {
    const data = await safePageRequest<SmartIotParkVO>(() =>
      SmartIotParkApi.getPage({
        pageNo,
        pageSize,
        parkName: '',
        plotName: '',
        contactName: ''
      })
    )
    total = data.total
    acc.push(...data.list)
    if (!data.list.length) break
    pageNo += 1
  } while (acc.length < total && pageNo <= 50)
  return acc
}

const fetchAllPlantPlans = async (): Promise<SmartIotPlantPlanVO[]> => {
  const pageSize = BIG_PAGE_SIZE
  const acc: SmartIotPlantPlanVO[] = []
  let pageNo = 1
  let total = 0
  do {
    const data = await safePageRequest<SmartIotPlantPlanVO>(() =>
      SmartIotPlantPlanApi.getPage({ pageNo, pageSize })
    )
    total = data.total
    acc.push(...data.list)
    if (!data.list.length) break
    pageNo += 1
  } while (acc.length < total && pageNo <= 50)
  return acc
}

export const MesBigScreenApi = {
  getOverview: async (): Promise<BigScreenOverviewVO> => {
    const [recordPage, devicesRaw, warningPage, collectionPage, plans, categoryTree, weatherRows] =
      await Promise.all([
        safePageRequest<SmartIotFarmRecordVO>(() =>
          SmartIotFarmRecordApi.getPage({ pageNo: 1, pageSize: BIG_PAGE_SIZE })
        ),
        fetchAllSmartIotDevices(),
        safePageRequest<SmartIotWarningMessageVO>(() =>
          SmartIotWarningMessageApi.getWarningMessagePage({ pageNo: 1, pageSize: BIG_PAGE_SIZE })
        ),
        safePageRequest<SmartIotDataCollectionVO>(() =>
          SmartIotDataCollectionApi.getDataCollectionPage({ pageNo: 1, pageSize: BIG_PAGE_SIZE })
        ),
        fetchAllPlantPlans(),
        safeListRequest<SmartIotDeviceCategoryVO>(() =>
          SmartIotDeviceCategoryApi.getSimpleDeviceCategoryList()
        ),
        fetchWeatherCollectionsForBigScreen()
      ])

    const devices = filterDevicesToLeafCategories(devicesRaw, categoryTree)

    let parks = await fetchAllParks()
    parks = await enrichParksForGallery(parks)

    const cropShareFromPlans = buildCropShareFromPlans(plans, parks)
    const records = (recordPage?.list || []) as SmartIotFarmRecordVO[]
    const warnings = (warningPage?.list || []) as SmartIotWarningMessageVO[]
    const collections = (collectionPage?.list || []) as SmartIotDataCollectionVO[]

    /** 驾驶舱种植面积、产值图表均以种植计划为口径汇总 */
    const totalPlanAreaMu = plans.reduce((sum, p) => sum + resolvePlanPlantingAreaMu(p, parks), 0)
    const totalYieldTon = plans.reduce(
      (sum, item) => sum + toTon(parseNumber(item.expectedYield), item.unit),
      0
    )
    const onlineCount = devices.filter((item) => normalizeSmartIotOnlineStatus(item.onlineStatus) === 1)
      .length
    const offlineCount = devices.filter((item) => normalizeSmartIotOnlineStatus(item.onlineStatus) === 3)
      .length
    const pendingWarningCount = warnings.filter((item) => item.status !== 2).length
    const taskArea = records.reduce((sum, item) => sum + parseNumber(item.landArea), 0)

    const overview: BigScreenOverviewVO = {
      title: '绛县山楂产业可视化驾驶舱',
      summary: {
        countyName: '山西省运城市绛县',
        plantingAreaMu: round(totalPlanAreaMu, 1),
        annualOutputTon: round(totalYieldTon, 1),
        onlineDeviceCount: onlineCount,
        offlineDeviceCount: offlineCount,
        warningCount: pendingWarningCount,
        baseCount: parks.length
      },
      industryMetrics: buildIndustryMetrics({
        totalArea: totalPlanAreaMu,
        totalYieldTon,
        planCount: plans.length,
        recordCount: records.length,
        taskArea,
        onlineCount,
        deviceCount: devices.length
      }),
      areaDistribution: buildAreaDistribution(parks),
      baseGallery: buildBaseGallery(parks),
      cropShare: cropShareFromPlans,
      scaleAnalysis: buildScaleAnalysis(parks, plans),
      productionTrend: buildProductionTrend(records),
      soilMonitors: buildSoilMonitors(collections),
      weatherTrend: buildWeatherTrend(weatherRows),
      devicePoints: devices
        .map((item) => buildDevicePoint(item))
        .filter((item): item is BigScreenDevicePointVO => !!item),
      eventList: buildEventList(warnings, devices),
      mapConfig: DEFAULT_MAP_CONFIG
    }

    if (ENABLE_BIGSCREEN_FALLBACK && shouldUseFallback(overview)) {
      return buildMockOverview()
    }

    return overview
  }
}
