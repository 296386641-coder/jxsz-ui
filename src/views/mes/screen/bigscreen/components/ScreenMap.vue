<template>
  <div
    ref="mapContainerRef"
    class="screen-map-stage"
    @pointerdown="handlePointerDown"
    @wheel.prevent="handleWheel"
  >
    <div class="screen-map-stage__viewport">
      <template v-for="layer in activeLayers" :key="layer.code">
        <img
          v-for="tile in visibleTiles"
          :key="`${layer.code}-${tile.key}`"
          class="screen-map-stage__tile"
          :src="buildTileUrl(layer.code, tile.x, tile.y, tile.subdomain)"
          :style="{ transform: `translate(${tile.left}px, ${tile.top}px)` }"
          :alt="`${layer.label}-${tile.key}`"
          draggable="false"
          @error="handleTileError"
        />
      </template>

      <svg
        v-if="overlayMode === 'plots' && plotOverlayParkPaths.length"
        class="screen-map-stage__fence-overlay screen-map-stage__fence-overlay--parks"
      >
        <defs>
          <filter id="bigscreen-park-fence-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="2" flood-color="#60a5fa" flood-opacity="0.35" />
          </filter>
        </defs>
        <path
          v-for="item in plotOverlayParkPaths"
          :key="item.key"
          :d="item.path"
          class="screen-map-stage__park-fence-fill"
          filter="url(#bigscreen-park-fence-glow)"
          @pointerdown.stop
          @click.stop="selectFence(item.fence)"
        />
        <path
          v-for="item in plotOverlayParkPaths"
          :key="`${item.key}-stroke`"
          :d="item.path"
          class="screen-map-stage__park-fence-stroke"
          pointer-events="none"
        />
      </svg>

      <svg
        v-if="overlayMode === 'plots' && plotOverlayPlotPaths.length"
        class="screen-map-stage__fence-overlay screen-map-stage__fence-overlay--plots"
      >
        <defs>
          <filter id="bigscreen-plot-fence-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="2" flood-color="#fbbf24" flood-opacity="0.35" />
          </filter>
        </defs>
        <path
          v-for="item in plotOverlayPlotPaths"
          :key="item.key"
          :d="item.path"
          class="screen-map-stage__plot-fence-fill"
          filter="url(#bigscreen-plot-fence-glow)"
          @pointerdown.stop
          @click.stop="selectFence(item.fence)"
        />
        <path
          v-for="item in plotOverlayPlotPaths"
          :key="`${item.key}-stroke`"
          :d="item.path"
          class="screen-map-stage__plot-fence-stroke"
          pointer-events="none"
        />
      </svg>

      <svg v-if="boundaryPolygons.length" class="screen-map-stage__boundary-overlay">
        <defs>
          <linearGradient id="county-border-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fff6cc" />
            <stop offset="45%" stop-color="#ffd54a" />
            <stop offset="100%" stop-color="#d4a017" />
          </linearGradient>
          <filter id="county-gold-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#fff8dc" flood-opacity="0.98" />
            <feDropShadow dx="0" dy="0" stdDeviation="11" flood-color="#ffe082" flood-opacity="0.82" />
            <feDropShadow dx="0" dy="0" stdDeviation="20" flood-color="#ffc107" flood-opacity="0.58" />
            <feDropShadow dx="0" dy="0" stdDeviation="32" flood-color="#ff9800" flood-opacity="0.35" />
            <feDropShadow dx="0" dy="0" stdDeviation="44" flood-color="#e65100" flood-opacity="0.2" />
          </filter>
        </defs>
        <path
          v-for="(polygon, index) in boundaryPolygons"
          :key="`county-stroke-${index}`"
          :d="polygon.path"
          class="screen-map-stage__boundary-stroke"
        />
      </svg>

      <div
        v-for="device in projectedPoints"
        :key="device.id"
        class="screen-map-stage__marker"
        :class="{
          'is-clickable': overlayMode === 'devices',
          'is-marker-pulse': device.pulse,
          'is-marker-offline': !device.pulse
        }"
        :style="{
          transform: `translate(${device.left}px, ${device.top}px)`,
          ...device.markerCssVars
        }"
        @pointerdown.stop
        @click.stop="openDevicePopup(device)"
      >
        <div class="screen-map-stage__marker-bubble">
          <img
            class="screen-map-stage__marker-icon"
            :src="device.iconUrl"
            :alt="device.type || '设备'"
            draggable="false"
          />
        </div>
      </div>

      <div
        v-if="selectedDevice && overlayMode === 'devices'"
        class="screen-map-stage__device-popup"
        :style="{ left: `${popupOffset.left}px`, top: `${popupOffset.top}px` }"
        @pointerdown.stop
        @click.stop
      >
        <div class="screen-map-stage__device-popup-title">{{ selectedDevice.name }}</div>
        <div class="screen-map-stage__device-popup-row">
          <span class="label">设备状态</span>
          <span class="value" :class="`is-${selectedDevice.status.toLowerCase()}`">{{
            deviceStatusLabel(selectedDevice.status)
          }}</span>
        </div>
        <div class="screen-map-stage__device-popup-latest">
          <div class="screen-map-stage__device-popup-latest-hd">最新数据</div>
          <div v-if="deviceLatestLoading" class="screen-map-stage__device-popup-muted">加载中…</div>
          <template v-else>
            <template v-if="deviceLatestPreviewRows.length">
              <div
                v-for="(row, idx) in deviceLatestPreviewRows"
                :key="`dl-${selectedDevice.id}-${idx}`"
                class="screen-map-stage__device-popup-sample"
              >
                <span class="sample-mt">{{ row.monitorType || '数据' }}</span>
                <span class="sample-val">{{ formatLatestSampleValue(row) }}</span>
              </div>
              <div v-if="latestDataTimeLabel" class="screen-map-stage__device-popup-time">
                {{ latestDataTimeLabel }}
              </div>
            </template>
            <div v-else class="screen-map-stage__device-popup-muted">暂无采集数据</div>
          </template>
        </div>
        <button type="button" class="screen-map-stage__device-popup-btn" @click="goDeviceDataPage">
          更多数据
        </button>
      </div>

      <div
        v-if="selectedFence && overlayMode === 'plots'"
        class="screen-map-stage__fence-popup"
        :style="{ left: `${fencePopupOffset.left}px`, top: `${fencePopupOffset.top}px` }"
        @pointerdown.stop
        @click.stop
      >
        <template v-if="selectedFence.layer === 'park'">
          <div class="screen-map-stage__fence-popup-title">{{ selectedFence.parkName }}</div>
          <div v-if="selectedFence.parkImageUrl" class="screen-map-stage__fence-popup-media">
            <img :src="selectedFence.parkImageUrl" :alt="selectedFence.parkName" />
          </div>
          <div class="screen-map-stage__fence-popup-address">
            {{ selectedFence.parkAddress || '暂无地址' }}
          </div>
          <button type="button" class="screen-map-stage__device-popup-btn" @click="goParkCardView">
            基地详情
          </button>
        </template>
        <template v-else>
          <div class="screen-map-stage__fence-popup-base-label">所属基地</div>
          <div class="screen-map-stage__fence-popup-title">{{ selectedFence.parkName }}</div>
          <div class="screen-map-stage__fence-popup-plot-tag">地块：{{ selectedFence.plotName }}</div>
          <div v-if="selectedFence.plotImageUrl" class="screen-map-stage__fence-popup-media">
            <img :src="selectedFence.plotImageUrl" :alt="selectedFence.plotName" />
          </div>
          <div v-else class="screen-map-stage__fence-popup-muted">暂无地块图片</div>
          <div class="screen-map-stage__fence-popup-actions">
            <button type="button" class="screen-map-stage__fence-popup-action-btn is-primary" @click="goPlotCardView">
              地块详情
            </button>
            <button type="button" class="screen-map-stage__fence-popup-action-btn" @click="goParkCardView">
              基地详情
            </button>
          </div>
        </template>
      </div>
    </div>

    <div class="screen-map-stage__mask"></div>

    <div class="screen-map-stage__toolbar" @pointerdown.stop>
      <div class="screen-map-stage__toolbar-group">
        <button
          v-for="option in layerOptions"
          :key="option.value"
          class="screen-map-stage__button"
          :class="{ 'is-active': option.value === currentLayer }"
          type="button"
          @pointerdown.stop
          @click.stop="currentLayer = option.value"
        >
          {{ option.label }}
        </button>
      </div>
      <div class="screen-map-stage__toolbar-group">
        <button class="screen-map-stage__button" type="button" @pointerdown.stop @click.stop="zoomBy(1)">+</button>
        <button class="screen-map-stage__button" type="button" @pointerdown.stop @click.stop="zoomBy(-1)">-</button>
        <button class="screen-map-stage__button" type="button" @pointerdown.stop @click.stop="resetView">复位</button>
      </div>
    </div>

    <div v-if="mapMessage" class="screen-map-stage__message">
      {{ mapMessage }}
    </div>

    <div
      v-if="overlayMode === 'devices'"
      class="screen-map-stage__device-legend"
      @pointerdown.stop
    >
      <div class="screen-map-stage__device-legend__items">
        <div
          v-for="row in deviceLegendItems"
          :key="row.key"
          class="screen-map-stage__device-legend__item"
        >
          <div
            class="screen-map-stage__device-legend__icon-wrap is-pulse-swatch"
            :style="row.swatchStyle"
          >
            <img
              class="screen-map-stage__device-legend__icon"
              :src="row.iconUrl"
              :alt="row.label"
              draggable="false"
            />
          </div>
          <span class="screen-map-stage__device-legend__label">{{ row.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { BigScreenDevicePointVO, BigScreenMapConfigVO } from '@/api/mes/screen/bigscreen'
import {
  SmartIotDataCollectionApi,
  type SmartIotDataCollectionVO
} from '@/api/smartiot/collection'
import { normalizeSmartIotOnlineStatus, type SmartIotDeviceVO } from '@/api/smartiot/device'
import {
  SmartIotDeviceCategoryApi,
  type SmartIotDeviceCategoryVO
} from '@/api/smartiot/device-category'
import {
  collectLeafCategoryIds,
  fetchAllSmartIotDevices,
  filterDevicesToLeafCategories
} from '@/utils/smartiot/deviceOverviewScope'
import { SmartIotParkApi, type SmartIotParkVO } from '@/api/smartiot/park'
import jiangxianGeoJson from '@/assets/map/json/jiangxian.json'
import {
  getPolygonCenter,
  parseParkMapMeta,
  parsePolygonString
} from '@/views/smartiot/base/park/parkMap'
import dayjs from 'dayjs'

const router = useRouter()

type LayerMode = 'vector' | 'satellite' | 'terrain'
type LayerDefinition = { code: string; label: string }
type VisibleTile = { key: string; x: number; y: number; left: number; top: number; subdomain: string }
type Point = { lng: number; lat: number }
type BoundaryPolygon = { path: string }

/** 大屏基地概览：基地围栏 + 地块围栏（用于绘制与点击） */
type ScreenPlotFenceItem = {
  key: string
  layer: 'park' | 'plot'
  ring: Point[]
  parkId?: number
  parkName: string
  parkImageUrl?: string
  parkAddress?: string
  plotId?: number
  plotName?: string
  plotImageUrl?: string
}

type FencePathItem = { key: string; path: string; fence: ScreenPlotFenceItem }

const TILE_SIZE = 256
const DEFAULT_CENTER = { lng: 111.5758, lat: 35.4911 }

/** 按设备类型着色（不含红色；离线单独红色静态光晕） */
const DEVICE_TYPE_GLOW_PALETTE = [
  '#22d3ee',
  '#38bdf8',
  '#34d399',
  '#a78bfa',
  '#f59e0b',
  '#e879f9',
  '#2dd4bf',
  '#818cf8',
  '#4ade80',
  '#c084fc'
]
const OFFLINE_MARKER_HEX = '#ef4444'

/** 与驾驶舱「设备总览」卡片一致的六类设备（图例固定六项） */
const DEVICE_OVERVIEW_LEGEND_TYPES = [
  '气象站',
  '多土层传感器',
  '虫情监测',
  '物联网杀虫灯',
  '生长记录仪',
  '视频监控球机'
] as const

type DeviceOverviewLegendType = (typeof DEVICE_OVERVIEW_LEGEND_TYPES)[number]

const isCanonicalLegendType = (s: string): s is DeviceOverviewLegendType =>
  (DEVICE_OVERVIEW_LEGEND_TYPES as readonly string[]).includes(s)

const hashTypeKey = (s: string) => {
  const str = s || 'default'
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i)
  }
  return Math.abs(h)
}

/** 将分类 / 监测项归一为上述六类之一，保证图例与地图色点一致 */
const resolveDeviceOverviewType = (
  categoryName?: string,
  monitorType?: string
): DeviceOverviewLegendType => {
  const parts = [categoryName, monitorType]
    .filter((x): x is string => !!x && String(x).trim().length > 0)
    .map((x) => String(x).trim())
  for (const p of parts) {
    if (isCanonicalLegendType(p)) return p
  }
  const cat = (categoryName || '').trim()
  const mon = (monitorType || '').trim()
  const combined = `${cat} ${mon}`.trim()

  if (cat.includes('物联网杀虫灯') || (cat.includes('杀虫灯') && !cat.includes('虫情'))) {
    return '物联网杀虫灯'
  }
  if (cat.includes('虫情')) return '虫情监测'
  if (cat.includes('生长记录')) return '生长记录仪'
  if (cat.includes('视频') || cat.includes('球机')) return '视频监控球机'
  if (cat.includes('多土层') || cat.includes('土层传感')) return '多土层传感器'
  if (cat.includes('气象')) return '气象站'

  if (mon.includes('视频监控')) return '视频监控球机'
  if (mon.includes('生长记录')) return '生长记录仪'
  if (['虫情', '虫体种类', '虫体数量'].some((k) => mon.includes(k))) return '虫情监测'
  if (['诱虫灯状态', '风扇状态'].some((k) => mon.includes(k))) return '物联网杀虫灯'
  if (/土壤/.test(mon)) return '多土层传感器'
  if (/(空气|光照|雨量|风速|风向|气压|二氧化碳)/.test(mon)) return '气象站'

  if (combined.includes('杀虫灯')) return '物联网杀虫灯'
  if (combined.includes('虫情') || combined.includes('虫体')) return '虫情监测'
  if (combined.includes('视频') || combined.includes('球机')) return '视频监控球机'
  if (combined.includes('生长记录')) return '生长记录仪'
  if (combined.includes('土层') || combined.includes('土壤')) return '多土层传感器'
  if (combined.includes('气象')) return '气象站'

  const idx = hashTypeKey(combined || 'device') % DEVICE_OVERVIEW_LEGEND_TYPES.length
  return DEVICE_OVERVIEW_LEGEND_TYPES[idx]
}

/** 设备类型图标（`public/bigscreen/devices/`，由 TB 素材复制并统一英文文件名） */
const DEVICE_TYPE_ICON_BASE = `${import.meta.env.BASE_URL}bigscreen/devices/`
const DEVICE_OVERVIEW_TYPE_ICON: Record<DeviceOverviewLegendType, string> = {
  气象站: `${DEVICE_TYPE_ICON_BASE}weather-station.png`,
  多土层传感器: `${DEVICE_TYPE_ICON_BASE}multi-soil-sensor.png`,
  虫情监测: `${DEVICE_TYPE_ICON_BASE}pest-monitor.png`,
  物联网杀虫灯: `${DEVICE_TYPE_ICON_BASE}iot-insect-lamp.png`,
  生长记录仪: `${DEVICE_TYPE_ICON_BASE}growth-recorder.png`,
  视频监控球机: `${DEVICE_TYPE_ICON_BASE}video-dome.png`
}

const iconUrlForLegendType = (typeKey: string): string => {
  const key = isCanonicalLegendType(typeKey)
    ? typeKey
    : resolveDeviceOverviewType(undefined, typeKey || '')
  return DEVICE_OVERVIEW_TYPE_ICON[key]
}

const hexToRgb = (hex: string) => {
  let v = hex.replace('#', '').trim()
  if (v.length === 3) {
    v = v
      .split('')
      .map((c) => c + c)
      .join('')
  }
  return {
    r: parseInt(v.slice(0, 2), 16),
    g: parseInt(v.slice(2, 4), 16),
    b: parseInt(v.slice(4, 6), 16)
  }
}

const markerCssVarsForPulseType = (typeKey: string): Record<string, string> => {
  const hex =
    DEVICE_TYPE_GLOW_PALETTE[hashTypeKey(typeKey) % DEVICE_TYPE_GLOW_PALETTE.length]
  const { r, g, b } = hexToRgb(hex)
  return {
    '--marker-core': hex,
    '--marker-glow': `rgba(${r},${g},${b},0.95)`,
    '--marker-glow-soft': `rgba(${r},${g},${b},0.48)`
  }
}

const markerCssVarsOffline = (): Record<string, string> => {
  const { r, g, b } = hexToRgb(OFFLINE_MARKER_HEX)
  return {
    '--marker-core': OFFLINE_MARKER_HEX,
    '--marker-glow': `rgba(${r},${g},${b},0.92)`,
    '--marker-glow-soft': `rgba(${r},${g},${b},0.42)`
  }
}

type ProjectedDeviceMarker = BigScreenDevicePointVO & {
  left: number
  top: number
  pulse: boolean
  markerCssVars: Record<string, string>
  iconUrl: string
}

const props = withDefaults(
  defineProps<{
    token: string
    countyName: string
    devicePoints: BigScreenDevicePointVO[]
    mapConfig: BigScreenMapConfigVO
    /** 左侧浮层在屏幕上的占位宽度（px），县域适配时只在中间可视带内取最大缩放 */
    fitInsetLeftPx?: number
    /** 右侧浮层在屏幕上的占位宽度（px） */
    fitInsetRightPx?: number
  }>(),
  {
    fitInsetLeftPx: 0,
    fitInsetRightPx: 0
  }
)

const mapContainerRef = ref<HTMLElement>()
const currentLayer = ref<LayerMode>('satellite')
const zoom = ref(props.mapConfig.zoom || 11)
const center = reactive({
  lng: props.mapConfig.centerLng || DEFAULT_CENTER.lng,
  lat: props.mapConfig.centerLat || DEFAULT_CENTER.lat
})
const viewport = reactive({ width: 0, height: 0 })
const tileErrorCount = ref(0)
const countyBoundary = ref<Point[][]>([])
const hasInitializedViewport = ref(false)
const overlayMode = ref<'devices' | 'plots' | null>(null)
const overlayLoading = ref(false)
const fetchedDevicePoints = ref<BigScreenDevicePointVO[]>([])
const plotOverlayFences = ref<ScreenPlotFenceItem[]>([])
const selectedDeviceId = ref<number | null>(null)
const selectedFenceKey = ref<string | null>(null)

const deviceLatestLoading = ref(false)
const deviceLatestRows = ref<SmartIotDataCollectionVO[]>([])

const normalizeCollectTimeMs = (value?: string | number | Date) => {
  if (value === undefined || value === null || value === '') return 0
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

const deviceLatestPreviewRows = computed(() => deviceLatestRows.value.slice(0, 5))

const latestDataTimeLabel = computed(() => {
  const rows = deviceLatestPreviewRows.value
  if (!rows.length) return ''
  let maxMs = 0
  for (const r of rows) {
    const t = normalizeCollectTimeMs(r.collectTime)
    if (t > maxMs) maxMs = t
  }
  if (!maxMs) return ''
  return dayjs(maxMs).isValid() ? dayjs(maxMs).format('YYYY-MM-DD HH:mm') : ''
})

const formatLatestSampleValue = (row: SmartIotDataCollectionVO) => {
  const v = row.value
  if (v === undefined || v === null || v === '') return '--'
  const u = row.unit ? ` ${row.unit}` : ''
  return `${v}${u}`
}

const loadDeviceLatestCollection = async (deviceId: number) => {
  deviceLatestLoading.value = true
  deviceLatestRows.value = []
  try {
    const data = await SmartIotDataCollectionApi.getDataCollectionPage({
      pageNo: 1,
      pageSize: 80,
      deviceId
    })
    const list = data.list || []
    const sorted = [...list].sort(
      (a, b) => normalizeCollectTimeMs(b.collectTime) - normalizeCollectTimeMs(a.collectTime)
    )
    deviceLatestRows.value = sorted.slice(0, 5)
  } catch (error) {
    console.error('[ScreenMap] load device latest collection failed', error)
    deviceLatestRows.value = []
  } finally {
    deviceLatestLoading.value = false
  }
}

watch(selectedDeviceId, (id) => {
  if (id == null) {
    deviceLatestRows.value = []
    deviceLatestLoading.value = false
    return
  }
  loadDeviceLatestCollection(id)
})

const devicePopupHeightPx = computed(() => {
  const base = 128
  if (selectedDeviceId.value == null) return base
  if (deviceLatestLoading.value) return base + 30
  const n = deviceLatestPreviewRows.value.length
  if (n === 0) return base + 22
  return Math.min(base + 44 + Math.min(n, 5) * 16 + (latestDataTimeLabel.value ? 14 : 0), 260)
})

const deviceStatusLabel = (status: BigScreenDevicePointVO['status']) => {
  switch (status) {
    case 'ONLINE':
      return '在线'
    case 'WARNING':
      return '告警'
    case 'OFFLINE':
      return '离线'
    default:
      return status
  }
}

const openDevicePopup = (device: ProjectedDeviceMarker) => {
  if (overlayMode.value !== 'devices') return
  selectedDeviceId.value = device.id
}

const BIGSCREEN_RETURN_QUERY = { fromBigscreen: '1' } as const

const goDeviceDataPage = () => {
  const id = selectedDeviceId.value
  if (!id) return
  router.push({
    name: 'SmartIotDeviceDetail',
    query: { id: String(id), ...BIGSCREEN_RETURN_QUERY }
  })
}

const selectedFence = computed(() => {
  if (!selectedFenceKey.value) return null
  return plotOverlayFences.value.find((f) => f.key === selectedFenceKey.value) ?? null
})

const selectFence = (fence: ScreenPlotFenceItem) => {
  if (overlayMode.value !== 'plots') return
  selectedFenceKey.value = fence.key
}

const fencePopupOffset = computed(() => {
  const fence = selectedFence.value
  if (!fence?.ring.length || !viewport.width || !viewport.height) {
    return { left: 12, top: 12 }
  }
  const c = getPolygonCenter(fence.ring)
  if (!c) return { left: 12, top: 12 }
  const projected = lngLatToWorld(c.lng, c.lat)
  const px = projected.x - topLeftWorld.value.x
  const py = projected.y - topLeftWorld.value.y
  const popupW = 248
  const popupH = fence.layer === 'plot' ? 248 : 220
  let left = px + 18
  let top = py - popupH - 14
  if (left + popupW > viewport.width - 10) left = viewport.width - popupW - 10
  if (left < 10) left = 10
  if (top < 10) top = py + 18
  if (top + popupH > viewport.height - 10) top = viewport.height - popupH - 10
  return { left, top }
})

const goParkCardView = () => {
  const f = selectedFence.value
  if (!f?.parkName) return
  router.push({
    path: '/smartfarm/base/park',
    query: {
      viewMode: 'card',
      cardScene: 'park',
      parkName: f.parkName,
      ...BIGSCREEN_RETURN_QUERY
    }
  })
}

const goPlotCardView = () => {
  const f = selectedFence.value
  if (!f?.parkName || !f.plotName) return
  router.push({
    path: '/smartfarm/base/park',
    query: {
      viewMode: 'card',
      cardScene: 'plot',
      parkName: f.parkName,
      plotName: f.plotName,
      ...BIGSCREEN_RETURN_QUERY
    }
  })
}

const buildDevicePointVO = (item: SmartIotDeviceVO): BigScreenDevicePointVO | null => {
  const longitude = Number(item.longitude)
  const latitude = Number(item.latitude)
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
    return null
  }
  const os = normalizeSmartIotOnlineStatus(item.onlineStatus)
  const status: BigScreenDevicePointVO['status'] =
    os === 1 ? 'ONLINE' : os === 2 ? 'WARNING' : 'OFFLINE'
  return {
    id: item.id || 0,
    name: item.deviceName || '设备',
    type: resolveDeviceOverviewType(item.categoryName, item.monitorType),
    status,
    longitude,
    latitude,
    left: '50%',
    top: '50%'
  }
}

const toggleDeviceOverlay = async () => {
  if (overlayMode.value === 'devices') {
    overlayMode.value = null
    selectedDeviceId.value = null
    return
  }
  overlayMode.value = 'devices'
  selectedFenceKey.value = null
  // 与设备总览同源接口，每次打开都拉取，避免沿用上一次的内存缓存
  overlayLoading.value = true
  try {
    const [devicesRaw, categoryTree] = await Promise.all([
      fetchAllSmartIotDevices(),
      SmartIotDeviceCategoryApi.getSimpleDeviceCategoryList().catch((): SmartIotDeviceCategoryVO[] => [])
    ])
    const tree = categoryTree || []
    const list =
      collectLeafCategoryIds(tree).size > 0
        ? filterDevicesToLeafCategories(devicesRaw, tree)
        : devicesRaw
    fetchedDevicePoints.value = list
      .map((row: SmartIotDeviceVO) => buildDevicePointVO(row))
      .filter((row): row is BigScreenDevicePointVO => !!row)
  } catch (error) {
    console.error('[ScreenMap] load devices failed', error)
  } finally {
    overlayLoading.value = false
  }
}

const togglePlotOverlay = async () => {
  if (overlayMode.value === 'plots') {
    overlayMode.value = null
    selectedFenceKey.value = null
    return
  }
  overlayMode.value = 'plots'
  selectedDeviceId.value = null
  selectedFenceKey.value = null
  if (plotOverlayFences.value.length) {
    return
  }
  overlayLoading.value = true
  try {
    const page = await SmartIotParkApi.getPage({
      pageNo: 1,
      pageSize: 200,
      parkName: '',
      plotName: '',
      contactName: ''
    })
    const parks = page?.list || []
    // 分页接口多为摘要字段，常缺少 imageUrl、address、mapAddress（基地围栏）等；弹窗与围栏需完整详情
    const enriched: SmartIotParkVO[] = await Promise.all(
      parks.map(async (p) => {
        if (!p?.id) {
          return p
        }
        try {
          const detail = await SmartIotParkApi.get(p.id)
          return detail ?? p
        } catch {
          return p
        }
      })
    )
    const fences: ScreenPlotFenceItem[] = []
    for (const park of enriched) {
      const meta = parseParkMapMeta(park.mapAddress)
      const parkPolyPts = meta.parkPolygon ? parsePolygonString(meta.parkPolygon) : []
      if (parkPolyPts.length >= 3 && park.id != null) {
        fences.push({
          key: `park-${park.id}`,
          layer: 'park',
          ring: parkPolyPts.map((x) => ({ lng: x.lng, lat: x.lat })),
          parkId: park.id,
          parkName: park.parkName || '基地',
          parkImageUrl: park.imageUrl,
          parkAddress:
            (park.contactAddress || '').trim() ||
            (park.address || '').trim() ||
            (meta.displayAddress || '').trim() ||
            ''
        })
      }
      ;(park.plotList || []).forEach((plot, plotIndex) => {
        const coordStr = (plot.coordinates || '').trim()
        const polyStr = (plot.areaPolygon || '').trim()
        let pts = parsePolygonString(coordStr || polyStr)
        if (pts.length < 3 && polyStr && polyStr !== coordStr) {
          pts = parsePolygonString(polyStr)
        }
        let ring: Point[] | null = null
        if (pts.length >= 3) {
          ring = pts.map((x) => ({ lng: x.lng, lat: x.lat }))
        } else {
          const lng = Number(plot.longitude)
          const lat = Number(plot.latitude)
          if (Number.isFinite(lng) && Number.isFinite(lat)) {
            const d = 0.0012
            ring = [
              { lng: lng - d, lat: lat - d },
              { lng: lng + d, lat: lat - d },
              { lng: lng + d, lat: lat + d },
              { lng: lng - d, lat: lat + d }
            ]
          }
        }
        if (!ring?.length || park.id == null) {
          return
        }
        const plotKey = plot.id != null ? String(plot.id) : `i${plotIndex}`
        fences.push({
          key: `plot-${park.id}-${plotKey}`,
          layer: 'plot',
          ring,
          parkId: park.id,
          parkName: park.parkName || '基地',
          plotId: plot.id,
          plotName: plot.plotName || `地块${plotIndex + 1}`,
          plotImageUrl: plot.imageUrl
        })
      })
    }
    plotOverlayFences.value = fences
  } catch (error) {
    console.error('[ScreenMap] load plots failed', error)
  } finally {
    overlayLoading.value = false
  }
}

const emit = defineEmits<{
  mapOverlay: [{ mode: 'devices' | 'plots' | null; loading: boolean }]
}>()

const syncMapOverlayEmit = () => {
  emit('mapOverlay', { mode: overlayMode.value, loading: overlayLoading.value })
}

watch([overlayMode, overlayLoading], syncMapOverlayEmit, { immediate: true })

defineExpose({
  toggleDeviceOverlay,
  togglePlotOverlay
})

const minZoom = computed(() => props.mapConfig.minZoom ?? 8)
const maxZoom = computed(() => props.mapConfig.maxZoom ?? 16)
const hasToken = computed(() => !!props.token)

const layerOptions = [
  { value: 'vector' as LayerMode, label: '矢量' },
  { value: 'satellite' as LayerMode, label: '卫星' },
  { value: 'terrain' as LayerMode, label: '地形' }
]

const layerMap: Record<LayerMode, LayerDefinition[]> = {
  vector: [
    { code: 'vec', label: '矢量底图' },
    { code: 'cva', label: '矢量注记' }
  ],
  satellite: [
    { code: 'img', label: '影像底图' },
    { code: 'cia', label: '影像注记' }
  ],
  terrain: [
    { code: 'ter', label: '地形底图' },
    { code: 'cta', label: '地形注记' }
  ]
}

const activeLayers = computed(() => layerMap[currentLayer.value])
const clampLat = (lat: number) => Math.max(-85.05112878, Math.min(85.05112878, lat))

const worldSize = computed(() => TILE_SIZE * 2 ** zoom.value)

const lngLatToWorld = (lng: number, lat: number, targetZoom = zoom.value) => {
  const size = TILE_SIZE * 2 ** targetZoom
  const normalizedLng = ((lng + 180) / 360) * size
  const safeLat = clampLat(lat)
  const latRad = (safeLat * Math.PI) / 180
  const normalizedLat =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * size
  return { x: normalizedLng, y: normalizedLat }
}

const worldToLngLat = (x: number, y: number, targetZoom = zoom.value) => {
  const size = TILE_SIZE * 2 ** targetZoom
  const lng = (x / size) * 360 - 180
  const n = Math.PI - (2 * Math.PI * y) / size
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)))
  return { lng, lat }
}

const topLeftWorld = computed(() => {
  const world = lngLatToWorld(center.lng, center.lat)
  return {
    x: world.x - viewport.width / 2,
    y: world.y - viewport.height / 2
  }
})

const visibleTiles = computed<VisibleTile[]>(() => {
  if (!viewport.width || !viewport.height) return []
  const totalTiles = 2 ** zoom.value
  const minTileX = Math.floor(topLeftWorld.value.x / TILE_SIZE) - 1
  const maxTileX = Math.floor((topLeftWorld.value.x + viewport.width) / TILE_SIZE) + 1
  const minTileY = Math.floor(topLeftWorld.value.y / TILE_SIZE) - 1
  const maxTileY = Math.floor((topLeftWorld.value.y + viewport.height) / TILE_SIZE) + 1
  const subdomains = props.mapConfig.subdomains?.length ? props.mapConfig.subdomains : ['0']
  const tiles: VisibleTile[] = []

  for (let y = minTileY; y <= maxTileY; y++) {
    if (y < 0 || y >= totalTiles) continue
    for (let x = minTileX; x <= maxTileX; x++) {
      const normalizedX = ((x % totalTiles) + totalTiles) % totalTiles
      const left = x * TILE_SIZE - topLeftWorld.value.x
      const top = y * TILE_SIZE - topLeftWorld.value.y
      const subdomain = subdomains[(Math.abs(x) + Math.abs(y)) % subdomains.length]
      tiles.push({
        key: `${normalizedX}-${y}`,
        x: normalizedX,
        y,
        left,
        top,
        subdomain
      })
    }
  }

  return tiles
})

const activeDevicePoints = computed(() => {
  if (overlayMode.value === 'devices') {
    return fetchedDevicePoints.value
  }
  return props.devicePoints
})

const selectedDevice = computed(() => {
  if (selectedDeviceId.value == null) return null
  return activeDevicePoints.value.find((d) => d.id === selectedDeviceId.value) ?? null
})

const popupOffset = computed(() => {
  const d = selectedDevice.value
  if (!d || !viewport.width || !viewport.height) {
    return { left: 12, top: 12 }
  }
  const projected = lngLatToWorld(d.longitude, d.latitude)
  const px = projected.x - topLeftWorld.value.x
  const py = projected.y - topLeftWorld.value.y
  const popupW = 196
  const popupH = devicePopupHeightPx.value
  let left = px + 16
  let top = py - popupH - 12
  if (left + popupW > viewport.width - 10) left = viewport.width - popupW - 10
  if (left < 10) left = 10
  if (top < 10) top = py + 16
  if (top + popupH > viewport.height - 10) top = viewport.height - popupH - 10
  return { left, top }
})

/** 设备总览六类固定图例（光晕色与在线点位一致；图标见 public/bigscreen/devices） */
const deviceLegendItems = computed(() => {
  if (overlayMode.value !== 'devices') {
    return [] as {
      key: string
      label: string
      iconUrl: string
      swatchStyle: Record<string, string>
    }[]
  }
  return DEVICE_OVERVIEW_LEGEND_TYPES.map((label) => ({
    key: `type-${label}`,
    label,
    iconUrl: DEVICE_OVERVIEW_TYPE_ICON[label],
    swatchStyle: markerCssVarsForPulseType(label)
  }))
})

const projectedPoints = computed((): ProjectedDeviceMarker[] => {
  if (!viewport.width || !viewport.height) return []
  return activeDevicePoints.value
    .map((device) => {
      const point = lngLatToWorld(device.longitude, device.latitude)
      const pulse = device.status !== 'OFFLINE'
      const typeKey = resolveDeviceOverviewType(undefined, device.type || '')
      return {
        ...device,
        left: point.x - topLeftWorld.value.x,
        top: point.y - topLeftWorld.value.y,
        pulse,
        iconUrl: iconUrlForLegendType(device.type || ''),
        markerCssVars: pulse
          ? markerCssVarsForPulseType(typeKey)
          : markerCssVarsOffline()
      }
    })
    .filter((device) => {
      return device.left >= -180 && device.left <= viewport.width + 180 && device.top >= -120 && device.top <= viewport.height + 120
    })
})

const boundaryPolygons = computed<BoundaryPolygon[]>(() => {
  if (!viewport.width || !viewport.height || !countyBoundary.value.length) return []
  return countyBoundary.value
    .map((polygon) => {
      const segments = polygon
        .map((point, index) => {
          const projected = lngLatToWorld(point.lng, point.lat)
          const x = projected.x - topLeftWorld.value.x
          const y = projected.y - topLeftWorld.value.y
          return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`
        })
        .join(' ')
      return segments ? { path: `${segments} Z` } : null
    })
    .filter((item): item is BoundaryPolygon => !!item)
})

const projectRingToPath = (polygon: Point[]): string | null => {
  if (!viewport.width || !viewport.height || polygon.length < 3) {
    return null
  }
  const segments = polygon
    .map((point, index) => {
      const projected = lngLatToWorld(point.lng, point.lat)
      const x = projected.x - topLeftWorld.value.x
      const y = projected.y - topLeftWorld.value.y
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join(' ')
  return segments ? `${segments} Z` : null
}

const plotOverlayPathItems = computed<FencePathItem[]>(() => {
  if (!viewport.width || !viewport.height || !plotOverlayFences.value.length) {
    return []
  }
  const out: FencePathItem[] = []
  for (const fence of plotOverlayFences.value) {
    const path = projectRingToPath(fence.ring)
    if (path) {
      out.push({ key: fence.key, path, fence })
    }
  }
  return out
})

const plotOverlayParkPaths = computed(() =>
  plotOverlayPathItems.value.filter((item) => item.fence.layer === 'park')
)

const plotOverlayPlotPaths = computed(() =>
  plotOverlayPathItems.value.filter((item) => item.fence.layer === 'plot')
)

const countyBounds = computed(() => {
  const points = countyBoundary.value.flat()
  if (!points.length) return null

  const initial = {
    minLng: Number.POSITIVE_INFINITY,
    maxLng: Number.NEGATIVE_INFINITY,
    minLat: Number.POSITIVE_INFINITY,
    maxLat: Number.NEGATIVE_INFINITY
  }

  return points.reduce((acc, point) => {
    acc.minLng = Math.min(acc.minLng, point.lng)
    acc.maxLng = Math.max(acc.maxLng, point.lng)
    acc.minLat = Math.min(acc.minLat, point.lat)
    acc.maxLat = Math.max(acc.maxLat, point.lat)
    return acc
  }, initial)
})

const mapMessage = computed(() => {
  if (!hasToken.value) {
    return '未配置浏览器端天地图 tk，当前无法加载底图。'
  }
  if (tileErrorCount.value > 0) {
    return '天地图底图加载失败，请检查 tk 是否为浏览器端 Key，且已加入当前域名白名单。'
  }
  return ''
})

let resizeObserver: ResizeObserver | null = null
let dragPointerId: number | null = null
let dragStartX = 0
let dragStartY = 0
let dragStartCenter = { x: 0, y: 0 }

const PI = Math.PI
const A = 6378245.0
const EE = 0.006693421622965943

const transformLat = (lng: number, lat: number) => {
  let ret =
    -100.0 +
    2.0 * lng +
    3.0 * lat +
    0.2 * lat * lat +
    0.1 * lng * lat +
    0.2 * Math.sqrt(Math.abs(lng))
  ret +=
    ((20.0 * Math.sin(6.0 * lng * PI) + 20.0 * Math.sin(2.0 * lng * PI)) * 2.0) / 3.0
  ret +=
    ((20.0 * Math.sin(lat * PI) + 40.0 * Math.sin((lat / 3.0) * PI)) * 2.0) / 3.0
  ret +=
    ((160.0 * Math.sin((lat / 12.0) * PI) + 320 * Math.sin((lat * PI) / 30.0)) * 2.0) / 3.0
  return ret
}

const transformLng = (lng: number, lat: number) => {
  let ret =
    300.0 +
    lng +
    2.0 * lat +
    0.1 * lng * lng +
    0.1 * lng * lat +
    0.1 * Math.sqrt(Math.abs(lng))
  ret +=
    ((20.0 * Math.sin(6.0 * lng * PI) + 20.0 * Math.sin(2.0 * lng * PI)) * 2.0) / 3.0
  ret +=
    ((20.0 * Math.sin(lng * PI) + 40.0 * Math.sin((lng / 3.0) * PI)) * 2.0) / 3.0
  ret +=
    ((150.0 * Math.sin((lng / 12.0) * PI) + 300.0 * Math.sin((lng / 30.0) * PI)) * 2.0) / 3.0
  return ret
}

const outOfChina = (lng: number, lat: number) => {
  return lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271
}

const gcj02ToWgs84 = (lng: number, lat: number) => {
  if (outOfChina(lng, lat)) {
    return { lng, lat }
  }
  let dLat = transformLat(lng - 105.0, lat - 35.0)
  let dLng = transformLng(lng - 105.0, lat - 35.0)
  const radLat = (lat / 180.0) * PI
  let magic = Math.sin(radLat)
  magic = 1 - EE * magic * magic
  const sqrtMagic = Math.sqrt(magic)
  dLat = (dLat * 180.0) / (((A * (1 - EE)) / (magic * sqrtMagic)) * PI)
  dLng = (dLng * 180.0) / ((A / sqrtMagic) * Math.cos(radLat) * PI)
  const mgLat = lat + dLat
  const mgLng = lng + dLng
  return { lng: lng * 2 - mgLng, lat: lat * 2 - mgLat }
}

const normalizeCountyBoundary = () => {
  const feature = jiangxianGeoJson?.features?.[0]
  const geometry = feature?.geometry
  const coordinates = geometry?.type === 'MultiPolygon' ? geometry.coordinates : []

  countyBoundary.value = coordinates
    .flatMap((polygon: number[][][][]) => polygon)
    .map((ring: number[][]) =>
      ring
        .map((point) => {
          const [lng, lat] = point
          if (typeof lng !== 'number' || typeof lat !== 'number') return null
          return gcj02ToWgs84(lng, lat)
        })
        .filter((item): item is Point => !!item)
    )
    .filter((polygon) => polygon.length > 2)
}

const syncViewport = () => {
  if (!mapContainerRef.value) return
  viewport.width = mapContainerRef.value.clientWidth
  viewport.height = mapContainerRef.value.clientHeight
}

const buildTileUrl = (layerCode: string, x: number, y: number, subdomain: string) => {
  const params = new URLSearchParams({
    SERVICE: 'WMTS',
    REQUEST: 'GetTile',
    VERSION: '1.0.0',
    LAYER: layerCode,
    STYLE: 'default',
    TILEMATRIXSET: 'w',
    FORMAT: 'tiles',
    TILEMATRIX: String(zoom.value),
    TILEROW: String(y),
    TILECOL: String(x),
    tk: props.token
  })
  return `https://t${subdomain}.tianditu.gov.cn/${layerCode}_w/wmts?${params.toString()}`
}

const setCenterByWorld = (worldX: number, worldY: number) => {
  const size = worldSize.value
  const normalizedX = ((worldX % size) + size) % size
  const normalizedY = Math.max(0, Math.min(size, worldY))
  const next = worldToLngLat(normalizedX, normalizedY)
  center.lng = next.lng
  center.lat = clampLat(next.lat)
}

const zoomBy = (delta: number) => {
  applyZoom(delta, viewport.width / 2, viewport.height / 2)
}

const applyZoom = (delta: number, anchorX: number, anchorY: number) => {
  const nextZoom = Math.max(minZoom.value, Math.min(maxZoom.value, zoom.value + delta))
  if (nextZoom === zoom.value || !viewport.width || !viewport.height) return

  const beforeTopLeft = topLeftWorld.value
  const anchorWorldX = beforeTopLeft.x + anchorX
  const anchorWorldY = beforeTopLeft.y + anchorY
  const anchorLngLat = worldToLngLat(anchorWorldX, anchorWorldY)

  zoom.value = nextZoom

  const anchorWorldAfter = lngLatToWorld(anchorLngLat.lng, anchorLngLat.lat, nextZoom)
  setCenterByWorld(anchorWorldAfter.x - anchorX + viewport.width / 2, anchorWorldAfter.y - anchorY + viewport.height / 2)
}

const resetView = () => {
  fitCountyViewport()
  tileErrorCount.value = 0
}

const handlePointerMove = (event: PointerEvent) => {
  if (dragPointerId !== event.pointerId) return
  const dx = event.clientX - dragStartX
  const dy = event.clientY - dragStartY
  setCenterByWorld(dragStartCenter.x - dx, dragStartCenter.y - dy)
}

const stopDragging = (event?: PointerEvent) => {
  if (event && dragPointerId !== event.pointerId) return
  const activePointerId = dragPointerId
  dragPointerId = null
  if (mapContainerRef.value) {
    mapContainerRef.value.style.cursor = 'grab'
    if (activePointerId !== null) {
      mapContainerRef.value.releasePointerCapture?.(activePointerId)
    }
  }
  window.removeEventListener('pointermove', handlePointerMove)
  window.removeEventListener('pointerup', stopDragging)
}

const handlePointerDown = (event: PointerEvent) => {
  if (event.button !== 0) return
  selectedDeviceId.value = null
  selectedFenceKey.value = null
  dragPointerId = event.pointerId
  dragStartX = event.clientX
  dragStartY = event.clientY
  const centerWorld = lngLatToWorld(center.lng, center.lat)
  dragStartCenter = { x: centerWorld.x, y: centerWorld.y }

  mapContainerRef.value?.setPointerCapture?.(event.pointerId)
  if (mapContainerRef.value) {
    mapContainerRef.value.style.cursor = 'grabbing'
  }
  window.addEventListener('pointermove', handlePointerMove)
  window.addEventListener('pointerup', stopDragging)
}

const handleWheel = (event: WheelEvent) => {
  const rect = mapContainerRef.value?.getBoundingClientRect()
  if (!rect) return
  const delta = event.deltaY < 0 ? 1 : -1
  applyZoom(delta, event.clientX - rect.left, event.clientY - rect.top)
}

const handleTileError = () => {
  tileErrorCount.value += 1
}

/** 中间可视带：左右扣除浮层占位，竖直方向居中县域 / 分布数据 */
const getMiddleFitBand = () => {
  const insetL = Math.max(0, props.fitInsetLeftPx)
  const insetR = Math.max(0, props.fitInsetRightPx)
  const bandW = Math.max(120, viewport.width - insetL - insetR)
  const padX = Math.min(32, bandW * 0.028)
  const padY = Math.min(36, viewport.height * 0.032)
  const maxW = bandW - padX * 2
  const maxH = viewport.height - padY * 2
  const targetCenterX = insetL + bandW * 0.5
  const targetCenterY = viewport.height * 0.5
  return { maxW, maxH, targetCenterX, targetCenterY }
}

/** 给定经纬度包络，在中间带内取最大整数缩放级 */
const computeFitZoomForBounds = (
  minLng: number,
  maxLng: number,
  minLat: number,
  maxLat: number
): number => {
  const { maxW, maxH } = getMiddleFitBand()
  if (!viewport.width || !viewport.height || maxW < 64 || maxH < 64) {
    return Math.max(minZoom.value, Math.min(maxZoom.value, props.mapConfig.zoom || 11))
  }
  let best = minZoom.value
  for (let z = maxZoom.value; z >= minZoom.value; z--) {
    const c1 = lngLatToWorld(minLng, minLat, z)
    const c2 = lngLatToWorld(maxLng, maxLat, z)
    const bw = Math.abs(c2.x - c1.x)
    const bh = Math.abs(c2.y - c1.y)
    if (bw <= maxW && bh <= maxH) {
      best = z
      break
    }
  }
  return Math.max(minZoom.value, Math.min(maxZoom.value, best))
}

const applyShiftedCenterFromWorldBBox = (
  minLng: number,
  maxLng: number,
  minLat: number,
  maxLat: number,
  fixedZoom: number
) => {
  const { targetCenterX, targetCenterY } = getMiddleFitBand()
  const corners = [
    lngLatToWorld(minLng, minLat, fixedZoom),
    lngLatToWorld(maxLng, maxLat, fixedZoom)
  ]
  const centerWorldX = (corners[0].x + corners[1].x) / 2
  const centerWorldY = (corners[0].y + corners[1].y) / 2
  const shiftedCenter = worldToLngLat(
    centerWorldX - (targetCenterX - viewport.width / 2),
    centerWorldY - (targetCenterY - viewport.height / 2),
    fixedZoom
  )
  zoom.value = fixedZoom
  center.lng = shiftedCenter.lng
  center.lat = clampLat(shiftedCenter.lat)
}

const computeCountyFitZoom = (): number => {
  const bounds = countyBounds.value
  if (!bounds || !viewport.width || !viewport.height) {
    return Math.max(minZoom.value, Math.min(maxZoom.value, props.mapConfig.zoom || 11))
  }
  return computeFitZoomForBounds(bounds.minLng, bounds.maxLng, bounds.minLat, bounds.maxLat)
}

const fitCountyViewport = () => {
  if (!viewport.width || !viewport.height || !countyBounds.value) {
    zoom.value = props.mapConfig.zoom || 11
    center.lng = props.mapConfig.centerLng || DEFAULT_CENTER.lng
    center.lat = props.mapConfig.centerLat || DEFAULT_CENTER.lat
    return
  }

  const fixedZoom = computeCountyFitZoom()
  applyShiftedCenterFromWorldBBox(
    countyBounds.value.minLng,
    countyBounds.value.maxLng,
    countyBounds.value.minLat,
    countyBounds.value.maxLat,
    fixedZoom
  )
}

const fitViewportToLngLatBounds = (
  minLng: number,
  maxLng: number,
  minLat: number,
  maxLat: number
) => {
  if (!viewport.width || !viewport.height) return
  let minL = Math.min(minLng, maxLng)
  let maxL = Math.max(minLng, maxLng)
  let minLa = Math.min(minLat, maxLat)
  let maxLa = Math.max(minLat, maxLat)
  const dLng = maxL - minL
  const dLat = maxLa - minLa
  const lngPad = dLng < 1e-6 ? 0.008 : Math.max(dLng * 0.12, 0.002)
  const latPad = dLat < 1e-6 ? 0.008 : Math.max(dLat * 0.12, 0.002)
  minL -= lngPad
  maxL += lngPad
  minLa -= latPad
  maxLa += latPad
  const z = computeFitZoomForBounds(minL, maxL, minLa, maxLa)
  applyShiftedCenterFromWorldBBox(minL, maxL, minLa, maxLa, z)
}

const fitViewportToDevicePoints = (points: BigScreenDevicePointVO[]) => {
  if (!points.length) return
  let minLng = Number.POSITIVE_INFINITY
  let maxLng = Number.NEGATIVE_INFINITY
  let minLat = Number.POSITIVE_INFINITY
  let maxLat = Number.NEGATIVE_INFINITY
  for (const p of points) {
    minLng = Math.min(minLng, p.longitude)
    maxLng = Math.max(maxLng, p.longitude)
    minLat = Math.min(minLat, p.latitude)
    maxLat = Math.max(maxLat, p.latitude)
  }
  fitViewportToLngLatBounds(minLng, maxLng, minLat, maxLat)
}

const fitViewportToOverlayFences = (fences: ScreenPlotFenceItem[]) => {
  if (!fences.length) return
  let minLng = Number.POSITIVE_INFINITY
  let maxLng = Number.NEGATIVE_INFINITY
  let minLat = Number.POSITIVE_INFINITY
  let maxLat = Number.NEGATIVE_INFINITY
  for (const fence of fences) {
    for (const p of fence.ring) {
      minLng = Math.min(minLng, p.lng)
      maxLng = Math.max(maxLng, p.lng)
      minLat = Math.min(minLat, p.lat)
      maxLat = Math.max(maxLat, p.lat)
    }
  }
  fitViewportToLngLatBounds(minLng, maxLng, minLat, maxLat)
}

watch(
  () => props.mapConfig,
  (config) => {
    if (!hasInitializedViewport.value) {
      zoom.value = config.zoom || 11
      center.lng = config.centerLng || DEFAULT_CENTER.lng
      center.lat = config.centerLat || DEFAULT_CENTER.lat
    }
    tileErrorCount.value = 0
  },
  { deep: true }
)

watch(currentLayer, () => {
  tileErrorCount.value = 0
})

watch(
  [
    countyBounds,
    () => viewport.width,
    () => viewport.height,
    () => props.fitInsetLeftPx,
    () => props.fitInsetRightPx,
    overlayMode,
    overlayLoading,
    fetchedDevicePoints,
    plotOverlayFences
  ],
  () => {
    if (!viewport.width || !viewport.height) return

    if (overlayMode.value === 'devices') {
      if (overlayLoading.value) return
      if (fetchedDevicePoints.value.length) {
        fitViewportToDevicePoints(fetchedDevicePoints.value)
      } else if (countyBounds.value) {
        fitCountyViewport()
      }
      return
    }

    if (overlayMode.value === 'plots') {
      if (overlayLoading.value) return
      if (plotOverlayFences.value.length) {
        fitViewportToOverlayFences(plotOverlayFences.value)
      } else if (countyBounds.value) {
        fitCountyViewport()
      }
      return
    }

    if (countyBounds.value) {
      fitCountyViewport()
      if (!hasInitializedViewport.value) {
        hasInitializedViewport.value = true
      }
    }
  },
  { immediate: true }
)

onMounted(() => {
  syncViewport()
  if (mapContainerRef.value) {
    mapContainerRef.value.style.cursor = 'grab'
    resizeObserver = new ResizeObserver(syncViewport)
    resizeObserver.observe(mapContainerRef.value)
  }
  normalizeCountyBoundary()
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  stopDragging()
})
</script>

<style lang="scss" scoped>
.screen-map-stage {
  position: absolute;
  inset: 0;
  overflow: hidden;
  user-select: none;
  touch-action: none;
}

.screen-map-stage__viewport {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.screen-map-stage__tile {
  position: absolute;
  top: 0;
  left: 0;
  width: 256px;
  height: 256px;
  pointer-events: none;
  object-fit: cover;
  opacity: 1;
}

.screen-map-stage__fence-overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.screen-map-stage__fence-overlay--parks {
  z-index: 2;
}

.screen-map-stage__fence-overlay--plots {
  z-index: 4;
}

.screen-map-stage__park-fence-fill {
  fill: rgba(37, 99, 235, 0.18);
  stroke: none;
  cursor: pointer;
  pointer-events: auto;
  transition: fill 0.15s ease;
}

.screen-map-stage__park-fence-fill:hover {
  fill: rgba(37, 99, 235, 0.28);
}

.screen-map-stage__park-fence-stroke {
  fill: none;
  stroke: rgba(147, 197, 253, 0.92);
  stroke-width: 2;
  stroke-linejoin: round;
  stroke-linecap: round;
}

.screen-map-stage__plot-fence-fill {
  fill: rgba(255, 193, 7, 0.14);
  stroke: none;
  cursor: pointer;
  pointer-events: auto;
  transition: fill 0.15s ease;
}

.screen-map-stage__plot-fence-fill:hover {
  fill: rgba(255, 193, 7, 0.24);
}

.screen-map-stage__plot-fence-stroke {
  fill: none;
  stroke: rgba(255, 224, 130, 0.88);
  stroke-width: 2;
  stroke-linejoin: round;
  stroke-linecap: round;
}

.screen-map-stage__fence-popup {
  position: absolute;
  z-index: 15;
  width: min(260px, calc(100% - 24px));
  padding: 10px 12px 12px;
  border-radius: 12px;
  border: 1px solid rgba(94, 213, 255, 0.45);
  background: linear-gradient(165deg, rgba(8, 28, 62, 0.94), rgba(4, 18, 42, 0.92));
  box-shadow:
    0 12px 28px rgba(0, 10, 28, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  pointer-events: auto;
}

.screen-map-stage__fence-popup-title {
  margin: 0 0 8px;
  color: rgba(240, 248, 255, 0.96);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
}

.screen-map-stage__fence-popup-media {
  margin-bottom: 8px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(120, 190, 255, 0.25);
  max-height: 120px;
}

.screen-map-stage__fence-popup-media img {
  display: block;
  width: 100%;
  height: 100%;
  max-height: 120px;
  object-fit: cover;
}

.screen-map-stage__fence-popup-address {
  margin-bottom: 10px;
  color: rgba(200, 220, 245, 0.85);
  font-size: 11px;
  line-height: 1.45;
}

.screen-map-stage__fence-popup-muted {
  margin-bottom: 10px;
  color: rgba(186, 210, 235, 0.55);
  font-size: 11px;
}

.screen-map-stage__fence-popup-base-label {
  margin: 0 0 4px;
  color: rgba(147, 197, 253, 0.85);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.screen-map-stage__fence-popup-plot-tag {
  margin: 0 0 8px;
  color: rgba(186, 210, 235, 0.78);
  font-size: 11px;
  font-weight: 600;
}

.screen-map-stage__fence-popup-actions {
  display: flex;
  gap: 8px;
  margin-top: 2px;
}

.screen-map-stage__fence-popup-action-btn {
  flex: 1;
  min-height: 28px;
  margin: 0;
  border: 1px solid rgba(115, 187, 255, 0.35);
  border-radius: 8px;
  background: rgba(10, 37, 82, 0.55);
  padding: 0 8px;
  color: rgba(225, 240, 255, 0.9);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.15s ease,
    border-color 0.15s ease;
}

.screen-map-stage__fence-popup-action-btn:hover {
  border-color: rgba(94, 213, 255, 0.65);
  background: rgba(18, 52, 98, 0.72);
}

.screen-map-stage__fence-popup-action-btn.is-primary {
  border-color: rgba(61, 189, 255, 0.55);
  background: linear-gradient(90deg, rgba(20, 110, 230, 0.85), rgba(52, 190, 255, 0.65));
  color: #fff;
}

.screen-map-stage__fence-popup-action-btn.is-primary:hover {
  filter: brightness(1.06);
}

.screen-map-stage__boundary-overlay {
  position: absolute;
  inset: 0;
  z-index: 3;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.screen-map-stage__boundary-stroke {
  fill: none;
  stroke: url(#county-border-gold);
  stroke-width: 5.5;
  stroke-linejoin: round;
  stroke-linecap: round;
  filter: url(#county-gold-glow);
}

.screen-map-stage__mask {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at center, rgba(73, 196, 255, 0.1), transparent 34%),
    radial-gradient(circle at center, rgba(13, 60, 133, 0.08), transparent 60%),
    linear-gradient(180deg, rgba(1, 8, 21, 0.14), rgba(1, 8, 21, 0.42)),
    linear-gradient(90deg, rgba(3, 13, 33, 0.48) 0%, transparent 18%, transparent 82%, rgba(3, 13, 33, 0.48) 100%);
  pointer-events: none;
}

.screen-map-stage__marker {
  position: absolute;
  z-index: 5;
  pointer-events: none;
}

.screen-map-stage__marker.is-clickable {
  pointer-events: auto;
  cursor: pointer;
}

.screen-map-stage__device-popup {
  position: absolute;
  z-index: 14;
  min-width: 180px;
  max-width: 240px;
  padding: 10px 12px 12px;
  border-radius: 12px;
  border: 1px solid rgba(94, 213, 255, 0.45);
  background: linear-gradient(165deg, rgba(8, 28, 62, 0.94), rgba(4, 18, 42, 0.92));
  box-shadow:
    0 12px 28px rgba(0, 10, 28, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  pointer-events: auto;
}

.screen-map-stage__device-popup-title {
  margin: 0 0 8px;
  color: rgba(240, 248, 255, 0.96);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
}

.screen-map-stage__device-popup-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
  font-size: 11px;
}

.screen-map-stage__device-popup-row .label {
  color: rgba(186, 210, 235, 0.75);
}

.screen-map-stage__device-popup-row .value {
  font-weight: 700;
}

.screen-map-stage__device-popup-row .value.is-online {
  color: #2ee4c7;
}

.screen-map-stage__device-popup-row .value.is-warning {
  color: #ffbe3b;
}

.screen-map-stage__device-popup-row .value.is-offline {
  color: #9aaccc;
}

.screen-map-stage__device-popup-latest {
  margin-bottom: 8px;
  padding-top: 2px;
  border-top: 1px solid rgba(94, 213, 255, 0.2);
}

.screen-map-stage__device-popup-latest-hd {
  margin: 6px 0 4px;
  font-size: 10px;
  font-weight: 700;
  color: rgba(186, 210, 235, 0.88);
  letter-spacing: 0.02em;
}

.screen-map-stage__device-popup-muted {
  font-size: 10px;
  line-height: 1.4;
  color: rgba(154, 172, 204, 0.85);
}

.screen-map-stage__device-popup-sample {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 3px;
  font-size: 10px;
  line-height: 1.35;
}

.screen-map-stage__device-popup-sample .sample-mt {
  flex: 1;
  min-width: 0;
  color: rgba(186, 210, 235, 0.78);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.screen-map-stage__device-popup-sample .sample-val {
  flex-shrink: 0;
  max-width: 52%;
  font-weight: 700;
  color: rgba(240, 248, 255, 0.96);
  text-align: right;
  word-break: break-all;
}

.screen-map-stage__device-popup-time {
  margin-top: 4px;
  font-size: 9px;
  color: rgba(154, 172, 204, 0.72);
}

.screen-map-stage__device-popup-btn {
  width: 100%;
  height: 28px;
  margin: 0;
  border: 1px solid rgba(61, 189, 255, 0.55);
  border-radius: 8px;
  background: linear-gradient(90deg, rgba(20, 110, 230, 0.85), rgba(52, 190, 255, 0.65));
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: filter 0.15s ease;
}

.screen-map-stage__device-popup-btn:hover {
  filter: brightness(1.08);
}

/* 地图点位：设备图标 + 类型色光晕（在上一版基础上整体约 +30%） */
.screen-map-stage__marker-bubble {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 9px;
  transform: translate(-50%, -50%);
  border: 1px solid rgba(255, 255, 255, 0.92);
  background:
    radial-gradient(circle at 50% 32%, rgba(255, 255, 255, 0.22), transparent 55%),
    linear-gradient(165deg, rgba(6, 22, 52, 0.92), rgba(4, 14, 36, 0.88));
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.35),
    0 0 7px var(--marker-glow-soft, rgba(34, 211, 238, 0.45)),
    0 0 14px var(--marker-glow, rgba(34, 211, 238, 0.55)),
    0 7px 14px rgba(0, 8, 22, 0.35);
  backdrop-filter: blur(5px);
}

.screen-map-stage__marker-icon {
  width: 23px;
  height: 23px;
  object-fit: contain;
  filter: drop-shadow(0 0 4px rgba(0, 0, 0, 0.45));
  pointer-events: none;
}

.screen-map-stage__marker.is-marker-pulse .screen-map-stage__marker-bubble {
  animation: screen-map-marker-flicker 1.28s ease-in-out infinite;
}

.screen-map-stage__marker.is-marker-offline .screen-map-stage__marker-bubble {
  animation: none;
  border-color: rgba(255, 200, 200, 0.88);
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.4),
    0 0 8px var(--marker-glow, rgba(239, 68, 68, 0.75)),
    0 0 16px var(--marker-glow-soft, rgba(239, 68, 68, 0.45)),
    0 7px 14px rgba(0, 8, 22, 0.35);
}

.screen-map-stage__marker.is-marker-offline .screen-map-stage__marker-icon {
  filter: grayscale(1) brightness(0.92) drop-shadow(0 0 4px rgba(0, 0, 0, 0.5));
  opacity: 0.88;
}

@keyframes screen-map-marker-flicker {
  0%,
  100% {
    box-shadow:
      0 0 0 1px rgba(0, 0, 0, 0.35),
      0 0 5px var(--marker-glow-soft),
      0 0 10px var(--marker-glow),
      0 0 17px var(--marker-glow-soft),
      0 7px 14px rgba(0, 8, 22, 0.35);
  }
  50% {
    box-shadow:
      0 0 0 1px rgba(0, 0, 0, 0.35),
      0 0 9px var(--marker-glow-soft),
      0 0 18px var(--marker-glow),
      0 0 29px var(--marker-glow-soft),
      0 8px 16px rgba(0, 8, 22, 0.38);
  }
}

/* 底部地图工具条上方，横向设备类型图例（与 toolbar bottom 联动，整体贴近视口底） */
.screen-map-stage__device-legend {
  position: absolute;
  z-index: 11;
  bottom: 46px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px 14px;
  max-width: calc(100% - 16px);
  padding: 8px 12px 10px;
  border-radius: 999px;
  border: 1px solid rgba(94, 213, 255, 0.35);
  background: linear-gradient(165deg, rgba(6, 22, 52, 0.9), rgba(4, 14, 38, 0.84));
  box-shadow:
    0 10px 24px rgba(0, 8, 22, 0.38),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
  pointer-events: auto;
}

.screen-map-stage__device-legend__items {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px 16px;
}

.screen-map-stage__device-legend__item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  color: rgba(220, 235, 255, 0.9);
}

/* 图例图标：在 16px 基准上再放大 50% → 24px 外框 / 17px 内图 */
.screen-map-stage__device-legend__icon-wrap {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 8px;
  border: 2px solid rgba(255, 255, 255, 0.88);
  background:
    radial-gradient(circle at 50% 28%, rgba(255, 255, 255, 0.2), transparent 52%),
    linear-gradient(165deg, rgba(6, 22, 52, 0.9), rgba(4, 14, 36, 0.86));
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.3),
    0 0 6px var(--marker-glow-soft),
    0 0 12px var(--marker-glow);
}

.screen-map-stage__device-legend__icon {
  width: 17px;
  height: 17px;
  object-fit: contain;
  filter: drop-shadow(0 0 3px rgba(0, 0, 0, 0.4));
  pointer-events: none;
}

.screen-map-stage__device-legend__icon-wrap.is-pulse-swatch {
  animation: screen-map-legend-icon-pulse 2.2s ease-in-out infinite;
}

@keyframes screen-map-legend-icon-pulse {
  0%,
  100% {
    box-shadow:
      0 0 0 1px rgba(0, 0, 0, 0.3),
      0 0 5px var(--marker-glow-soft),
      0 0 11px var(--marker-glow);
  }
  50% {
    box-shadow:
      0 0 0 1px rgba(0, 0, 0, 0.3),
      0 0 9px var(--marker-glow-soft),
      0 0 17px var(--marker-glow);
  }
}

.screen-map-stage__device-legend__label {
  max-width: 140px;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.screen-map-stage__toolbar,
.screen-map-stage__message {
  position: absolute;
  z-index: 12;
  border: 1px solid rgba(88, 164, 255, 0.22);
  background: rgba(2, 16, 42, 0.76);
  backdrop-filter: blur(12px);
  box-shadow: inset 0 1px 0 rgba(200, 232, 255, 0.08);
}

.screen-map-stage__toolbar {
  bottom: 10px;
  left: 50%;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  max-width: calc(100% - 16px);
  padding: 4px 7px;
  border-radius: 999px;
  transform: translateX(-50%);
  pointer-events: auto;
  background:
    linear-gradient(180deg, rgba(6, 22, 52, 0.82), rgba(4, 18, 42, 0.62)),
    linear-gradient(90deg, rgba(57, 185, 255, 0.08), transparent 28%, transparent 72%, rgba(57, 185, 255, 0.08));
  border-color: rgba(108, 184, 255, 0.26);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    0 18px 36px rgba(0, 7, 22, 0.28);
}

.screen-map-stage__toolbar-group {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 2px;
  border: 1px solid rgba(104, 176, 255, 0.12);
  border-radius: 999px;
  background: rgba(8, 28, 65, 0.36);
}

.screen-map-stage__button {
  min-width: 45px;
  height: 22px;
  border: 1px solid rgba(115, 187, 255, 0.18);
  border-radius: 999px;
  background: rgba(10, 37, 82, 0.42);
  padding: 0 8px;
  color: rgba(225, 240, 255, 0.86);
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.2px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.2s ease;
  backdrop-filter: blur(10px);
}

.screen-map-stage__button:hover,
.screen-map-stage__button.is-active {
  border-color: rgba(94, 213, 255, 0.76);
  background: linear-gradient(90deg, rgba(20, 110, 230, 0.72), rgba(52, 190, 255, 0.56));
  color: #fff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    0 0 18px rgba(61, 189, 255, 0.18);
}

.screen-map-stage__message {
  top: 92px;
  left: 28px;
  max-width: 420px;
  border-radius: 16px;
  padding: 12px 16px;
  color: #ffd9a8;
  font-size: 13px;
  line-height: 1.6;
}

@media screen and (max-width: 1200px) {
  .screen-map-stage__toolbar {
    bottom: 10px;
    gap: 6px;
    padding: 5px 8px;
  }
}

@media screen and (max-width: 768px) {
  .screen-map-stage__toolbar,
  .screen-map-stage__message {
    left: 12px;
    right: 12px;
    transform: none;
  }

  .screen-map-stage__toolbar {
    bottom: 100px;
    left: 12px;
    right: 12px;
    transform: none;
    justify-content: center;
    flex-wrap: wrap;
    border-radius: 24px;
  }

  .screen-map-stage__toolbar-group {
    flex-wrap: wrap;
    justify-content: center;
  }

  .screen-map-stage__message {
    top: 132px;
  }
}
</style>
