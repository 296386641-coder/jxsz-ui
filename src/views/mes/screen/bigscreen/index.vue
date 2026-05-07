<template>
  <Teleport to="body">
    <div v-if="isScreenVisible" class="bigscreen-shell">
      <div class="bigscreen-shell__bg"></div>
      <ScreenMap
        ref="screenMapStageRef"
        :token="tdtToken"
        :county-name="overview.summary.countyName || '山西省运城市绛县'"
        :device-points="[]"
        :map-config="overview.mapConfig"
        :fit-inset-left-px="mapFitInsetLeftPx"
        :fit-inset-right-px="mapFitInsetRightPx"
        @map-overlay="onMapOverlay"
      />

      <div class="bigscreen-shell__viewport">
        <!-- 顶栏移出带 transform 的画布，才能在视口内水平居中 -->
        <div class="screen-header-anchor" :style="headerAnchorStyle">
          <div class="screen-header-scaler" :style="headerScalerStyle">
            <header class="screen-header">
              <div class="screen-header__left">
                <button class="screen-chip screen-chip--home" type="button" @click="goHome">
                  <Icon icon="ep:home-filled" :size="16" />
                  <span>返回首页</span>
                </button>
                <div class="screen-chip screen-chip--active">驾驶舱首页</div>
              </div>

              <div class="screen-header__center">
                <div class="screen-title">
                  <div class="screen-title__line screen-title__line--left"></div>
                  <div class="screen-title__main">
                    <span>{{ overview.title }}</span>
                  </div>
                  <div class="screen-title__line screen-title__line--right"></div>
                </div>
              </div>

              <div class="screen-header__right">
                <div class="screen-clock">
                  <div class="screen-clock__label">当前时间</div>
                  <div class="screen-clock__value">{{ currentTime }}</div>
                </div>
              </div>
            </header>
          </div>
        </div>

        <div class="bigscreen-canvas" :style="canvasStyle">
            <div
              v-show="sideRailsOpen"
              class="screen-float-layer screen-float-layer--left"
              :style="leftRailFixedStyle"
            >
              <div
                class="screen-rail-scale-inner screen-rail-scale-inner--col"
                :style="leftRailScaleStyle"
              >
              <section class="screen-column screen-column--left">
              <ScreenPanel
                title="产业概览"
                subtitle="种植面积 / 预计产量 / 在线设备 / 离线设备 / 覆盖基地"
                clickable
                @click="navigateTo(ROUTE_MAP.park)"
              >
                <div class="overview-cards">
                  <div
                    v-for="metric in overviewMetrics"
                    :key="metric.label"
                    class="overview-card"
                    :class="metric.className"
                    @click.stop="navigateTo(metric.route)"
                  >
                    <span>{{ metric.label }}</span>
                    <div class="metric-value">
                      <strong>{{ metric.value }}</strong>
                      <em>{{ metric.unit }}</em>
                    </div>
                  </div>
                </div>
                <div class="panel-chart panel-chart--overview panel-chart--overview-wide">
                  <Echart
                    ref="overviewChartRef"
                    :options="scaleChartOptions"
                    height="100%"
                    @chart-click="handleOverviewChartClick"
                  />
                </div>
              </ScreenPanel>

              <ScreenPanel
                title="基地概况"
                subtitle="基地图片轮播展示"
                clickable
                @click="navigateTo(ROUTE_MAP.park)"
              >
                <div class="gallery-stage" @mouseenter="pauseGallery" @mouseleave="resumeGallery">
                  <div class="gallery-stage__visual">
                    <img
                      v-if="activeGallery.imageUrl"
                      class="gallery-stage__image"
                      :src="activeGallery.imageUrl"
                      :alt="activeGallery.name"
                      @click.stop="navigateToParkPlots(activeGallery.name)"
                    />
                    <div v-else class="gallery-stage__image gallery-stage__image--empty">
                      暂无基地图片
                    </div>
                    <button
                      type="button"
                      class="gallery-stage__nav gallery-stage__nav--prev"
                      @click.stop="switchGallery(-1)"
                    >
                      &lt;
                    </button>
                    <button
                      type="button"
                      class="gallery-stage__nav gallery-stage__nav--next"
                      @click.stop="switchGallery(1)"
                    >
                      &gt;
                    </button>
                  </div>
                  <div class="gallery-stage__info">
                    <div class="gallery-stage__title">{{ activeGallery.name }}</div>
                    <div class="gallery-stage__location">{{ activeGallery.location }}</div>
                    <div class="gallery-stage__description">{{ activeGallery.description }}</div>
                  </div>
                  <div class="gallery-stage__dots">
                    <button
                      v-for="(item, index) in overview.baseGallery"
                      :key="item.name"
                      type="button"
                      class="gallery-stage__dot"
                      :class="{ 'is-active': index === galleryIndex }"
                      @click.stop="galleryIndex = index"
                    ></button>
                  </div>
                </div>
              </ScreenPanel>

              </section>
              </div>
            </div>

            <!-- 与左右侧栏同宽的「中间带」固定层，不盖住顶栏标题 -->
            <div class="screen-map-hud" :style="mapHudLayerStyle">
              <div class="screen-map-hud__topstats">
                <div class="stage-stat">
                  <div class="stage-stat__halo"></div>
                  <span>种植面积</span>
                  <strong>{{ overview.summary.plantingAreaMu }}</strong>
                  <em>亩</em>
                </div>
                <div class="stage-stat">
                  <div class="stage-stat__halo"></div>
                  <span>预计产量</span>
                  <strong>{{ overview.summary.annualOutputTon }}</strong>
                  <em>吨</em>
                </div>
                <div class="stage-stat stage-stat--warn">
                  <div class="stage-stat__halo"></div>
                  <span>预计产值</span>
                  <strong>{{ estimatedOutputValue }}</strong>
                  <em>万元</em>
                </div>
              </div>
              <div class="screen-map-hud__map-title">
                <span>绛县山楂产业分布图</span>
              </div>
            </div>

            <div class="screen-float-rail screen-float-rail--right" :style="rightRailFixedStyle">
              <div
                class="screen-rail-scale-inner screen-rail-scale-inner--row"
                :style="rightRailScaleStyle"
              >
              <div class="screen-float-rail__actions" @pointerdown.stop>
                <button type="button" class="screen-rails-collapse" @click="sideRailsOpen = false">
                  收起
                </button>
                <button
                  type="button"
                  class="screen-map-layer-btn"
                  :class="{ 'is-active': mapOverlay.mode === 'devices' }"
                  :disabled="mapOverlay.loading"
                  @click.stop="handleMapToggleDevices"
                >
                  设备分布
                </button>
                <button
                  type="button"
                  class="screen-map-layer-btn"
                  :class="{ 'is-active': mapOverlay.mode === 'plots' }"
                  :disabled="mapOverlay.loading"
                  @click.stop="handleMapTogglePlots"
                >
                  基地概览
                </button>
              </div>
              <div v-show="sideRailsOpen" class="screen-float-layer screen-float-layer--panels">
              <section class="screen-column screen-column--right">
              <ScreenPanel
                title="气象监测数据统计"
                subtitle="温度 / 湿度 / 降雨变化"
                clickable
                @click="navigateTo(ROUTE_MAP.statistics)"
              >
                <div class="weather-cards">
                  <div class="weather-card" @click.stop="navigateTo(ROUTE_MAP.statistics)">
                    <span>当前温度</span>
                    <div class="metric-value">
                      <strong>{{ latestWeather.temperature }}</strong>
                      <em>°C</em>
                    </div>
                  </div>
                  <div class="weather-card" @click.stop="navigateTo(ROUTE_MAP.statistics)">
                    <span>空气湿度</span>
                    <div class="metric-value">
                      <strong>{{ latestWeather.humidity }}</strong>
                      <em>%</em>
                    </div>
                  </div>
                  <div class="weather-card" @click.stop="navigateTo(ROUTE_MAP.statistics)">
                    <span>降雨量</span>
                    <div class="metric-value">
                      <strong>{{ latestWeather.rainfall }}</strong>
                      <em>mm</em>
                    </div>
                  </div>
                </div>
                <div class="panel-chart panel-chart--weather">
                  <Echart ref="weatherChartRef" :options="weatherChartOptions" height="100%" />
                </div>
              </ScreenPanel>

              <ScreenPanel
                title="作物品种占比"
                subtitle="种植计划 · 各品种种植面积占比"
                clickable
                @click="navigateTo(ROUTE_MAP.plan)"
              >
                <div class="panel-kpis panel-kpis--two">
                  <div class="panel-kpi">
                    <span>主栽品种</span>
                    <div class="metric-value metric-value--single">
                      <strong>{{ topCropName }}</strong>
                    </div>
                  </div>
                  <div class="panel-kpi">
                    <span>最高占比</span>
                    <div class="metric-value">
                      <strong>{{ topCropRatio }}</strong>
                      <em>%</em>
                    </div>
                  </div>
                </div>
                <div class="panel-chart panel-chart--crop">
                  <Echart :options="cropShareChartOptions" height="100%" />
                </div>
              </ScreenPanel>

              <ScreenPanel
                title="最新预警信息"
                subtitle="滚动显示最新预警信息"
                clickable
                @click="navigateTo(ROUTE_MAP.warningMessage)"
              >
                <div class="event-marquee event-marquee--dense" :class="{ 'is-static': !shouldScrollEvents }">
                  <div
                    class="event-marquee__track event-marquee__track--dense"
                    :style="{ animationDuration: eventScrollDuration }"
                  >
                    <div
                      v-for="(item, index) in scrollingEventList"
                      :key="`${item.time}-${item.title}-${index}`"
                      class="event-item"
                      @click.stop="navigateTo(resolveEventRoute(item.title, item.level))"
                    >
                      <div class="event-item__head">
                        <span class="event-item__title">{{ item.title }}</span>
                        <span class="event-item__level" :class="`is-${item.level}`">{{ item.level }}</span>
                      </div>
                      <div class="event-item__body">
                        <div class="event-item__detail">{{ item.detail }}</div>
                        <div class="event-item__time">{{ item.time }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </ScreenPanel>
              </section>
              </div>
              </div>
            </div>

            <button
              v-show="!sideRailsOpen"
              type="button"
              class="screen-rails-expand"
              :style="railsExpandButtonStyle"
              @pointerdown.stop
              @click="sideRailsOpen = true"
            >
              展开侧栏
            </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script lang="ts" setup>
import dayjs from 'dayjs'
import { EChartsOption } from 'echarts'
import { ElMessage } from 'element-plus'
import { nextTick, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BigScreenOverviewVO, MesBigScreenApi } from '@/api/mes/screen/bigscreen'
import ScreenPanel from './components/ScreenPanel.vue'
import ScreenMap from './components/ScreenMap.vue'

defineOptions({ name: 'MesScreenBigscreen' })

const DESIGN_WIDTH = 3840
const DESIGN_HEIGHT = 2160
/** 左右侧栏距视口边缘（px）；地图 fit 与画布水平缩放同步使用该值 */
const CANVAS_H_GUTTER_PX = 6

const router = useRouter()
const tdtToken = ((import.meta.env.VITE_TDT_TOKEN as string | undefined) || '').replace(/'/g, '')
const ROUTE_MAP = {
  park: '/smartfarm/base/park',
  crop: '/smartfarm/base/crop',
  plan: '/smartfarm/plant/plan',
  deviceManage: '/smartiot/device/device',
  /** 在线监测列表，数据与设备总览同源（物联网设备分页） */
  deviceMonitor: '/smartiot/device/monitor',
  statistics: '/smartiot/statistics/dashboard',
  warningMessage: '/smartiot/warning/message'
} as const

const overview = reactive<BigScreenOverviewVO>({
  title: '绛县山楂产业可视化驾驶舱',
  summary: {
    countyName: '',
    plantingAreaMu: 0,
    annualOutputTon: 0,
    onlineDeviceCount: 0,
    offlineDeviceCount: 0,
    warningCount: 0,
    baseCount: 0
  },
  industryMetrics: [],
  areaDistribution: [],
  baseGallery: [],
  cropShare: [],
  scaleAnalysis: [],
  productionTrend: [],
  soilMonitors: [],
  weatherTrend: [],
  devicePoints: [],
  eventList: [],
  mapConfig: {
    zoom: 11,
    centerLng: 111.5758,
    centerLat: 35.4911,
    minZoom: 9,
    maxZoom: 16,
    subdomains: ['0']
  }
})

const currentTime = ref(dayjs().format('YYYY-MM-DD HH:mm:ss'))
const canvasScale = ref(1)
const viewportWidth = ref(window.innerWidth)
const viewportHeight = ref(window.innerHeight)
const galleryIndex = ref(0)
const cropCarouselIndex = ref(0)
const overviewChartRef = ref<any>()
const overviewCarouselIndex = ref(0)
const weatherChartRef = ref<any>()
const weatherCarouselIndex = ref(0)
const isScreenVisible = ref(true)
const screenMapStageRef = ref<InstanceType<typeof ScreenMap> | null>(null)

const handleMapToggleDevices = () => {
  screenMapStageRef.value?.toggleDeviceOverlay?.()
}

const handleMapTogglePlots = () => {
  screenMapStageRef.value?.togglePlotOverlay?.()
}
const sideRailsOpen = ref(true)
const mapOverlay = reactive({
  mode: null as null | 'devices' | 'plots',
  loading: false
})

const onMapOverlay = (payload: { mode: null | 'devices' | 'plots'; loading: boolean }) => {
  mapOverlay.mode = payload.mode
  mapOverlay.loading = payload.loading
}

/** 设计稿侧栏宽度（与 .screen-float-layer--left / --panels / __actions 一致），乘画布缩放得到屏幕像素，供地图在「中间区域」适配县域 */
const DESIGN_LEFT_RAIL = 980
const DESIGN_RIGHT_ACTIONS = 116
const DESIGN_RIGHT_RAIL_GAP = 10
const DESIGN_RIGHT_PANELS = 860

const scaledCanvasWidthPx = computed(() => DESIGN_WIDTH * canvasScale.value)

/** 宽度是否为缩放约束边：是则画布宽≈vw-2g，left 固定 6 则右侧也余 6px；否则为高度约束，水平居中消除单侧大留白 */
const canvasLeftPx = computed(() => {
  const vw = viewportWidth.value
  const vh = viewportHeight.value
  const g = CANVAS_H_GUTTER_PX
  const scaleW = Math.max(1, vw - 2 * g) / DESIGN_WIDTH
  const scaleH = vh / DESIGN_HEIGHT
  const sw = scaledCanvasWidthPx.value
  if (scaleW <= scaleH + 1e-9) {
    return g
  }
  return Math.max(0, (vw - sw) / 2)
})

/** 侧栏贴视口左右缘后，地图适配中间可视区（与固定侧栏宽度一致，不再依赖画布水平偏移） */
const mapFitInsetLeftPx = computed(
  () =>
    CANVAS_H_GUTTER_PX + (sideRailsOpen.value ? DESIGN_LEFT_RAIL * canvasScale.value : 0)
)

const mapFitInsetRightPx = computed(() => {
  const s = canvasScale.value
  return (
    CANVAS_H_GUTTER_PX +
    (DESIGN_RIGHT_ACTIONS + DESIGN_RIGHT_RAIL_GAP + (sideRailsOpen.value ? DESIGN_RIGHT_PANELS : 0)) *
      s
  )
})

/** 画布纵向居中后的顶部偏移（与 canvasStyle.top 一致） */
const canvasTopPx = computed(
  () => (viewportHeight.value - DESIGN_HEIGHT * canvasScale.value) / 2
)

/** 侧栏顶缘：画布顶 + 顶栏设计高（不再经过 screen-main） */
const railTopPx = computed(() => canvasTopPx.value + 140 * canvasScale.value)

/** 中间 HUD 顶距：顶栏下缘后再下移一段设计稿距离，避免压住标题 */
const mapHudTopPx = computed(() => railTopPx.value + 48 * canvasScale.value)

/** 与地图 fit 左右内边距一致，三圆统计与分布图标题只在左右侧栏之间的中间带展示 */
const mapHudLayerStyle = computed(() => ({
  position: 'fixed' as const,
  zIndex: 22,
  top: `${mapHudTopPx.value}px`,
  left: `${mapFitInsetLeftPx.value}px`,
  right: `${mapFitInsetRightPx.value}px`,
  pointerEvents: 'none' as const
}))

/** 设计坐标系内高度，使 scale 后恰好铺满视口剩余高度 */
const railInnerHeightDesign = computed(() => {
  const pxH = viewportHeight.value - railTopPx.value - CANVAS_H_GUTTER_PX
  const s = canvasScale.value
  return Math.max(240, pxH / s)
})

const rightRailDesignWidth = computed(() =>
  DESIGN_RIGHT_ACTIONS + (sideRailsOpen.value ? DESIGN_RIGHT_RAIL_GAP + DESIGN_RIGHT_PANELS : 0)
)

const headerAnchorStyle = computed(() => {
  const s = canvasScale.value
  return {
    position: 'fixed' as const,
    zIndex: 24,
    left: '0',
    top: `${canvasTopPx.value}px`,
    width: '100%',
    height: `${140 * s}px`,
    display: 'flex',
    justifyContent: 'center' as const,
    alignItems: 'flex-start' as const,
    pointerEvents: 'none' as const
  }
})

const headerScalerStyle = computed(() => ({
  width: '3840px',
  height: '140px',
  flexShrink: 0,
  transform: `scale(${canvasScale.value})`,
  transformOrigin: 'top center' as const,
  pointerEvents: 'auto' as const
}))

const leftRailFixedStyle = computed(() => {
  const s = canvasScale.value
  return {
    position: 'fixed' as const,
    zIndex: 30,
    left: `${CANVAS_H_GUTTER_PX}px`,
    top: `${railTopPx.value}px`,
    bottom: `${CANVAS_H_GUTTER_PX}px`,
    width: `${DESIGN_LEFT_RAIL * s}px`,
    pointerEvents: 'auto' as const
  }
})

const leftRailScaleStyle = computed(() => ({
  width: '980px',
  height: `${railInnerHeightDesign.value}px`,
  transform: `scale(${canvasScale.value})`,
  transformOrigin: 'top left'
}))

const rightRailFixedStyle = computed(() => {
  const s = canvasScale.value
  const w = rightRailDesignWidth.value * s
  return {
    position: 'fixed' as const,
    zIndex: 30,
    right: `${CANVAS_H_GUTTER_PX}px`,
    top: `${railTopPx.value}px`,
    bottom: `${CANVAS_H_GUTTER_PX}px`,
    width: `${w}px`,
    pointerEvents: 'auto' as const
  }
})

const rightRailScaleStyle = computed(() => ({
  width: `${rightRailDesignWidth.value}px`,
  height: `${railInnerHeightDesign.value}px`,
  transform: `scale(${canvasScale.value})`,
  transformOrigin: 'top right'
}))

const railsExpandButtonStyle = computed(() => {
  const s = canvasScale.value
  const rightPx = CANVAS_H_GUTTER_PX + (DESIGN_RIGHT_ACTIONS + DESIGN_RIGHT_RAIL_GAP) * s
  return { right: `${rightPx}px` }
})

let timer: ReturnType<typeof setInterval> | undefined
let galleryTimer: ReturnType<typeof setInterval> | undefined
let cropCarouselTimer: ReturnType<typeof setInterval> | undefined
let overviewCarouselTimer: ReturnType<typeof setInterval> | undefined
let weatherCarouselTimer: ReturnType<typeof setInterval> | undefined

const canvasStyle = computed(() => {
  const scaledHeight = DESIGN_HEIGHT * canvasScale.value
  const topPx = (viewportHeight.value - scaledHeight) / 2

  return {
    width: `${DESIGN_WIDTH}px`,
    height: `${DESIGN_HEIGHT}px`,
    // contain 纵向居中；横向：宽度约束时左右各 g px，高度约束时水平居中
    left: `${canvasLeftPx.value}px`,
    top: `${topPx}px`,
    transformOrigin: 'top left',
    transform: `scale(${canvasScale.value})`
  }
})

const overviewMetrics = computed(() => [
  {
    label: '种植面积',
    value: overview.summary.plantingAreaMu,
    unit: '亩',
    route: ROUTE_MAP.plan,
    className: 'is-row-1'
  },
  {
    label: '预计产量',
    value: overview.summary.annualOutputTon,
    unit: '吨',
    route: ROUTE_MAP.plan,
    className: 'is-row-1'
  },
  {
    label: '预计产值',
    value: estimatedOutputValue.value,
    unit: '万元',
    route: ROUTE_MAP.plan,
    className: 'is-row-1'
  },
  {
    label: '在线设备',
    value: overview.summary.onlineDeviceCount,
    unit: '台',
    route: `${ROUTE_MAP.deviceMonitor}?onlineStatus=1&fromBigscreen=1`,
    className: 'is-row-2'
  },
  {
    label: '离线设备',
    value: overview.summary.offlineDeviceCount,
    unit: '台',
    route: `${ROUTE_MAP.deviceMonitor}?onlineStatus=3&fromBigscreen=1`,
    className: 'is-row-2'
  },
  {
    label: '覆盖基地',
    value: overview.summary.baseCount,
    unit: '个',
    route: ROUTE_MAP.park,
    className: 'is-row-2'
  }
])

const estimatedOutputValue = computed(() => {
  const total = overview.scaleAnalysis.reduce((sum, item) => sum + Number(item.outputValue || 0), 0)
  return Number(total.toFixed(1))
})

const latestWeather = computed(() => {
  return (
    overview.weatherTrend[overview.weatherTrend.length - 1] || {
      time: '',
      temperature: 0,
      humidity: 0,
      rainfall: 0
    }
  )
})

const activeGallery = computed(() => {
  return (
    overview.baseGallery[galleryIndex.value] || {
      name: '',
      location: '',
      imageUrl: '',
      description: ''
    }
  )
})

const shouldScrollEvents = computed(() => overview.eventList.length > 3)
const scrollingEventList = computed(() =>
  shouldScrollEvents.value ? [...overview.eventList, ...overview.eventList] : overview.eventList
)
const eventScrollDuration = computed(() => `${Math.max(14, overview.eventList.length * 4)}s`)

const topCrop = computed(() => {
  return [...overview.cropShare].sort((a, b) => b.value - a.value)[0]
})

const topCropName = computed(() => topCrop.value?.name || '-')

const topCropRatio = computed(() => {
  const total = overview.cropShare.reduce((sum, item) => sum + item.value, 0)
  if (!total || !topCrop.value) return 0
  return Number(((topCrop.value.value / total) * 100).toFixed(1))
})

const cropPalette = ['#39d7ff', '#5f7dff', '#27d8b8', '#ffb648', '#ff7d61', '#9a86ff']

const wrapAxisLabel = (label: string, chunkSize = 4) => {
  if (!label) return ''
  const normalized = String(label).trim()
  if (!normalized) return ''
  const segments: string[] = []
  for (let index = 0; index < normalized.length; index += chunkSize) {
    segments.push(normalized.slice(index, index + chunkSize))
  }
  return segments.join('\n')
}

const scaleChartOptions = computed<EChartsOption>(() => ({
  color: ['#41d8ff', '#7286ff'],
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(4, 18, 44, 0.92)',
    borderColor: 'rgba(93, 183, 255, 0.35)',
    padding: [18, 22],
    textStyle: { color: '#eaf6ff', fontSize: 24, fontWeight: 700 },
    axisPointer: {
      type: 'shadow',
      shadowStyle: {
        color: 'rgba(79, 180, 255, 0.18)'
      }
    }
  },
  legend: {
    top: 0,
    textStyle: { color: '#cae7ff', fontSize: 22, fontWeight: 700 }
  },
  grid: { left: 58, right: 20, top: 70, bottom: 6, containLabel: true },
  xAxis: {
    type: 'category',
    data: overview.scaleAnalysis.map((item) => item.name),
    axisLabel: {
      color: '#abd8ff',
      fontSize: 22,
      fontWeight: 700,
      interval: 0,
      lineHeight: 28,
      formatter: (value: string) => wrapAxisLabel(value, 5)
    },
    axisLine: { lineStyle: { color: 'rgba(108, 182, 255, 0.3)' } },
    axisTick: { show: false }
  },
  yAxis: [
    {
      type: 'value',
      name: '种植面积',
      axisLabel: { color: '#abd8ff', fontSize: 20, fontWeight: 700 },
      splitLine: { lineStyle: { color: 'rgba(110, 182, 255, 0.12)' } },
      nameTextStyle: { color: '#86c6ff', fontSize: 20, fontWeight: 700 }
    },
    {
      type: 'value',
      name: '产值(万元)',
      axisLabel: { color: '#abd8ff', fontSize: 20, fontWeight: 700 },
      splitLine: { show: false },
      nameTextStyle: { color: '#86c6ff', fontSize: 20, fontWeight: 700 }
    }
  ],
  series: [
    {
      name: '种植面积',
      type: 'bar',
      barMaxWidth: 28,
      itemStyle: {
        borderRadius: [12, 12, 0, 0],
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#47dcff' },
            { offset: 1, color: 'rgba(71, 220, 255, 0.2)' }
          ]
        }
      },
      data: overview.scaleAnalysis.map((item) => item.area)
    },
    {
      name: '产值',
      type: 'line',
      smooth: true,
      yAxisIndex: 1,
      showSymbol: true,
      symbol: 'circle',
      symbolSize: 14,
      lineStyle: { width: 5, color: '#7b88ff' },
      itemStyle: {
        color: '#7b88ff',
        borderColor: '#d9e8ff',
        borderWidth: 3
      },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(123, 136, 255, 0.24)' },
            { offset: 1, color: 'rgba(123, 136, 255, 0.02)' }
          ]
        }
      },
      data: overview.scaleAnalysis.map((item) => item.outputValue)
    }
  ]
}))

const weatherChartOptions = computed<EChartsOption>(() => ({
  color: ['#46e0ff', '#5a8dff', '#31d9b0'],
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(4, 18, 44, 0.92)',
    borderColor: 'rgba(93, 183, 255, 0.35)',
    padding: [18, 22],
    textStyle: { color: '#eaf6ff', fontSize: 24, fontWeight: 700 },
    axisPointer: {
      type: 'shadow',
      shadowStyle: {
        color: 'rgba(79, 180, 255, 0.18)'
      }
    }
  },
  legend: {
    top: 0,
    itemWidth: 18,
    itemHeight: 10,
    textStyle: { color: '#cae7ff', fontSize: 22, fontWeight: 700 }
  },
  grid: { left: 50, right: 18, top: 66, bottom: 8, containLabel: true },
  xAxis: {
    type: 'category',
    data: overview.weatherTrend.map((item) => item.time),
    axisLabel: { color: '#abd8ff', fontSize: 20, fontWeight: 700 },
    axisLine: { lineStyle: { color: 'rgba(108, 182, 255, 0.3)' } },
    axisTick: { show: false }
  },
  yAxis: [
    {
      type: 'value',
      axisLabel: { color: '#abd8ff', fontSize: 19, fontWeight: 700 },
      splitLine: { lineStyle: { color: 'rgba(110, 182, 255, 0.12)' } }
    },
    {
      type: 'value',
      axisLabel: { color: '#abd8ff', fontSize: 19, fontWeight: 700 },
      splitLine: { show: false }
    }
  ],
  series: [
    {
      name: '温度',
      type: 'line',
      smooth: true,
      showSymbol: false,
      lineStyle: { width: 3, color: '#46e0ff' },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(70, 224, 255, 0.28)' },
            { offset: 1, color: 'rgba(70, 224, 255, 0.03)' }
          ]
        }
      },
      data: overview.weatherTrend.map((item) => item.temperature)
    },
    {
      name: '湿度',
      type: 'line',
      smooth: true,
      showSymbol: false,
      lineStyle: { width: 3, color: '#5a8dff' },
      data: overview.weatherTrend.map((item) => item.humidity)
    },
    {
      name: '降雨',
      type: 'bar',
      yAxisIndex: 1,
      barMaxWidth: 18,
      itemStyle: {
        borderRadius: [8, 8, 0, 0],
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#35e0b8' },
            { offset: 1, color: 'rgba(53, 224, 184, 0.24)' }
          ]
        }
      },
      data: overview.weatherTrend.map((item) => item.rainfall)
    }
  ]
}))

const cropShareChartOptions = computed<EChartsOption>(() => ({
  color: cropPalette,
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} 亩 ({d}%)',
    backgroundColor: 'rgba(4, 18, 44, 0.92)',
    borderColor: 'rgba(93, 183, 255, 0.35)',
    textStyle: { color: '#eaf6ff' }
  },
  legend: {
    bottom: 0,
    itemWidth: 18,
    itemHeight: 12,
    itemGap: 24,
    textStyle: { color: 'rgba(214, 237, 255, 0.78)', fontSize: 23, fontWeight: 800 }
  },
  series: [
    {
      type: 'pie',
      radius: ['46%', '70%'],
      center: ['50%', '39%'],
      avoidLabelOverlap: true,
      minShowLabelAngle: 6,
      animationDuration: 700,
      animationDurationUpdate: 700,
      label: {
        color: '#d9efff',
        fontSize: 22,
        fontWeight: 800,
        formatter: (params: any) => {
          return `${params.name}\n${params.percent}%`
        }
      },
      labelLayout: (params: any) => {
        const layout: Record<string, any> = {
          hideOverlap: false,
          moveOverlap: 'shiftY'
        }
        if (params?.data?.name === '晚秋红') {
          layout.y = Number(params.labelRect?.y || 0) - 10
        }
        return layout
      },
      labelLine: {
        length: 44,
        length2: 124,
        smooth: 0.2,
        lineStyle: { color: 'rgba(134, 203, 255, 0.82)', width: 2 }
      },
      itemStyle: { borderColor: 'rgba(3, 14, 37, 0.9)', borderWidth: 4 },
      data: overview.cropShare
    },
    {
      type: 'pie',
      radius: ['72%', '79%'],
      center: ['50%', '39%'],
      silent: true,
      z: 6,
      clockwise: true,
      animationDuration: 700,
      animationDurationUpdate: 700,
      label: { show: false },
      labelLine: { show: false },
      itemStyle: {
        borderWidth: 0,
        shadowBlur: 24,
        shadowColor: 'rgba(95, 207, 255, 0.35)'
      },
      data: overview.cropShare.map((item, index) => ({
        value: item.value,
        name: item.name,
        itemStyle: index === cropCarouselIndex.value
          ? {
              color: cropPalette[index % cropPalette.length],
              opacity: 1,
              shadowBlur: 30,
              shadowColor: 'rgba(111, 226, 255, 0.75)'
            }
          : {
              color: 'rgba(255, 255, 255, 0)',
              opacity: 0
            }
      }))
    }
  ]
}))

const syncCanvasScale = () => {
  const vw = window.innerWidth
  const vh = window.innerHeight
  viewportWidth.value = vw
  viewportHeight.value = vh
  const g = CANVAS_H_GUTTER_PX
  const scaleW = Math.max(1, vw - 2 * g) / DESIGN_WIDTH
  const scaleH = vh / DESIGN_HEIGHT
  canvasScale.value = Math.min(scaleW, scaleH)
}

const startGallery = () => {
  if (galleryTimer || overview.baseGallery.length <= 1) return
  galleryTimer = setInterval(() => {
    galleryIndex.value = (galleryIndex.value + 1) % overview.baseGallery.length
  }, 4000)
}

const pauseGallery = () => {
  if (galleryTimer) {
    clearInterval(galleryTimer)
    galleryTimer = undefined
  }
}

const resumeGallery = () => {
  startGallery()
}

const playOverviewCarousel = () => {
  const chart = overviewChartRef.value?.getEchartInstance?.()
  const total = overview.scaleAnalysis.length
  if (!chart || total === 0) return
  chart.dispatchAction({ type: 'hideTip' })
  chart.dispatchAction({
    type: 'downplay',
    seriesIndex: 0
  })
  chart.dispatchAction({
    type: 'downplay',
    seriesIndex: 1
  })
  chart.dispatchAction({
    type: 'highlight',
    seriesIndex: 0,
    dataIndex: overviewCarouselIndex.value
  })
  chart.dispatchAction({
    type: 'highlight',
    seriesIndex: 1,
    dataIndex: overviewCarouselIndex.value
  })
  chart.dispatchAction({
    type: 'showTip',
    seriesIndex: 0,
    dataIndex: overviewCarouselIndex.value
  })
}

const startOverviewCarousel = () => {
  if (overviewCarouselTimer || overview.scaleAnalysis.length === 0) return
  nextTick(() => {
    playOverviewCarousel()
    if (overview.scaleAnalysis.length <= 1) return
    overviewCarouselTimer = setInterval(() => {
      overviewCarouselIndex.value =
        (overviewCarouselIndex.value + 1) % overview.scaleAnalysis.length
      playOverviewCarousel()
    }, 2600)
  })
}

const pauseOverviewCarousel = () => {
  if (overviewCarouselTimer) {
    clearInterval(overviewCarouselTimer)
    overviewCarouselTimer = undefined
  }
  const chart = overviewChartRef.value?.getEchartInstance?.()
  if (chart) {
    chart.dispatchAction({ type: 'hideTip' })
    chart.dispatchAction({ type: 'downplay', seriesIndex: 0 })
    chart.dispatchAction({ type: 'downplay', seriesIndex: 1 })
  }
}

const playWeatherCarousel = () => {
  const chart = weatherChartRef.value?.getEchartInstance?.()
  const total = overview.weatherTrend.length
  if (!chart || total === 0) return
  chart.dispatchAction({ type: 'hideTip' })
  chart.dispatchAction({ type: 'downplay', seriesIndex: 0 })
  chart.dispatchAction({ type: 'downplay', seriesIndex: 1 })
  chart.dispatchAction({ type: 'downplay', seriesIndex: 2 })
  chart.dispatchAction({
    type: 'highlight',
    seriesIndex: 0,
    dataIndex: weatherCarouselIndex.value
  })
  chart.dispatchAction({
    type: 'highlight',
    seriesIndex: 1,
    dataIndex: weatherCarouselIndex.value
  })
  chart.dispatchAction({
    type: 'highlight',
    seriesIndex: 2,
    dataIndex: weatherCarouselIndex.value
  })
  chart.dispatchAction({
    type: 'showTip',
    seriesIndex: 0,
    dataIndex: weatherCarouselIndex.value
  })
}

const startWeatherCarousel = () => {
  if (weatherCarouselTimer || overview.weatherTrend.length === 0) return
  nextTick(() => {
    playWeatherCarousel()
    if (overview.weatherTrend.length <= 1) return
    weatherCarouselTimer = setInterval(() => {
      weatherCarouselIndex.value = (weatherCarouselIndex.value + 1) % overview.weatherTrend.length
      playWeatherCarousel()
    }, 2600)
  })
}

const pauseWeatherCarousel = () => {
  if (weatherCarouselTimer) {
    clearInterval(weatherCarouselTimer)
    weatherCarouselTimer = undefined
  }
  const chart = weatherChartRef.value?.getEchartInstance?.()
  if (chart) {
    chart.dispatchAction({ type: 'hideTip' })
    chart.dispatchAction({ type: 'downplay', seriesIndex: 0 })
    chart.dispatchAction({ type: 'downplay', seriesIndex: 1 })
    chart.dispatchAction({ type: 'downplay', seriesIndex: 2 })
  }
}

const startCropCarousel = () => {
  if (cropCarouselTimer || overview.cropShare.length <= 1) return
  cropCarouselTimer = setInterval(() => {
    cropCarouselIndex.value = (cropCarouselIndex.value + 1) % overview.cropShare.length
  }, 2200)
}

const pauseCropCarousel = () => {
  if (cropCarouselTimer) {
    clearInterval(cropCarouselTimer)
    cropCarouselTimer = undefined
  }
}

const switchGallery = (step: number) => {
  if (!overview.baseGallery.length) return
  const total = overview.baseGallery.length
  galleryIndex.value = (galleryIndex.value + step + total) % total
}

const navigateToParkPlots = (parkName?: string) => {
  if (!parkName) {
    navigateTo(ROUTE_MAP.park)
    return
  }
  router.push({
    path: ROUTE_MAP.park,
    query: {
      viewMode: 'card',
      cardScene: 'plot',
      parkName
    }
  })
}

const navigateTo = (path: string) => {
  router.push(path)
}

const handleOverviewChartClick = (params?: { dataIndex?: number }) => {
  if (params?.dataIndex === undefined) return
  const target = overview.scaleAnalysis[params.dataIndex]
  navigateToParkPlots(target?.name)
}

const resolveEventRoute = (title: string, level: string) => {
  if (title.includes('离线') || title.includes('设备')) return ROUTE_MAP.deviceManage
  if (
    title.includes('湿度') ||
    title.includes('温度') ||
    title.includes('虫') ||
    level === '预警' ||
    level === '告警'
  ) {
    return ROUTE_MAP.warningMessage
  }
  return ROUTE_MAP.warningMessage
}

const goHome = () => {
  router.push('/index')
}

const showScreen = () => {
  isScreenVisible.value = true
  document.body.classList.add('bigscreen-body')
}

const hideScreen = () => {
  isScreenVisible.value = false
  document.body.classList.remove('bigscreen-body')
}

const loadData = async () => {
  try {
    const data = await MesBigScreenApi.getOverview()
    Object.assign(overview, data)
    galleryIndex.value = 0
    cropCarouselIndex.value = 0
    overviewCarouselIndex.value = 0
    weatherCarouselIndex.value = 0
    pauseGallery()
    pauseCropCarousel()
    pauseOverviewCarousel()
    pauseWeatherCarousel()
    startGallery()
    startCropCarousel()
    startOverviewCarousel()
    startWeatherCarousel()

    const hasAnyData =
      data.summary.baseCount > 0 ||
      data.industryMetrics.some((item) => item.value > 0) ||
      data.areaDistribution.length > 0 ||
      data.eventList.length > 0

    if (!hasAnyData) {
      ElMessage.warning('当前系统暂无产业驾驶舱数据，请先导入 smartiot 测试数据 SQL。')
    }
  } catch (error) {
    console.error('[bigscreen] load overview failed', error)
    ElMessage.error('驾驶舱数据加载失败，请检查系统接口和测试数据。')
  }
}

onMounted(async () => {
  showScreen()
  syncCanvasScale()
  window.addEventListener('resize', syncCanvasScale)
  timer = setInterval(() => {
    currentTime.value = dayjs().format('YYYY-MM-DD HH:mm:ss')
  }, 1000)
  await loadData()
})

onActivated(() => {
  showScreen()
  startCropCarousel()
  startOverviewCarousel()
  startWeatherCarousel()
})

onDeactivated(() => {
  hideScreen()
  pauseCropCarousel()
  pauseOverviewCarousel()
  pauseWeatherCarousel()
})

onBeforeUnmount(() => {
  hideScreen()
  window.removeEventListener('resize', syncCanvasScale)
  if (timer) clearInterval(timer)
  pauseGallery()
  pauseCropCarousel()
  pauseOverviewCarousel()
  pauseWeatherCarousel()
})
</script>

<style lang="scss" scoped>
:global(body.bigscreen-body) {
  overflow: hidden;
}

.bigscreen-shell {
  position: fixed;
  inset: 0;
  z-index: 3000;
  overflow: hidden;
  background:
    radial-gradient(circle at 50% 0%, rgba(24, 96, 194, 0.34), transparent 32%),
    linear-gradient(180deg, #020916 0%, #041224 52%, #061d35 100%);
  color: #eaf6ff;
}

.bigscreen-shell__bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(73, 139, 255, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(73, 139, 255, 0.06) 1px, transparent 1px);
  background-size: 52px 52px;
  mask-image: radial-gradient(circle at center, #000 42%, transparent 90%);
  pointer-events: none;
}

.bigscreen-shell__viewport {
  position: absolute;
  inset: 0;
  z-index: 10;
  overflow: hidden;
  pointer-events: none;
}

.bigscreen-canvas {
  position: absolute;
  display: flex;
  flex-direction: column;
  transform-origin: top left;
  pointer-events: none;
  overflow: visible;
}

.screen-header-anchor {
  box-sizing: border-box;
}

.screen-header-scaler {
  box-sizing: border-box;
}

.screen-header {
  position: relative;
  z-index: 8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  width: 100%;
  height: 140px;
  box-sizing: border-box;
  padding: 18px 12px 0 8px;
  pointer-events: auto;
}

.screen-header__left,
.screen-header__right {
  display: flex;
  align-items: center;
}

.screen-header__left {
  gap: 14px;
}

.screen-header__right {
  justify-content: flex-end;
}

.screen-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 156px;
  height: 50px;
  border: 1px solid rgba(98, 176, 255, 0.24);
  border-radius: 999px;
  background: rgba(6, 24, 58, 0.68);
  padding: 0 24px;
  color: rgba(218, 236, 255, 0.88);
  font-size: 24px;
  letter-spacing: 1px;
  backdrop-filter: blur(8px);
}

.screen-chip--home {
  cursor: pointer;
  transition: all 0.2s ease;
  pointer-events: auto;
}

.screen-chip--home:hover {
  border-color: rgba(97, 207, 255, 0.7);
  color: #fff;
  box-shadow: 0 12px 24px rgba(0, 10, 30, 0.26);
}

.screen-chip--active {
  min-width: 172px;
  background: linear-gradient(90deg, rgba(18, 92, 197, 0.8), rgba(36, 152, 236, 0.42));
}

.screen-header__center {
  position: absolute;
  top: 20px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.screen-title {
  display: grid;
  grid-template-columns: 120px 1fr 120px;
  align-items: center;
  width: 1240px;
}

.screen-title__main {
  position: relative;
  padding: 14px 58px 18px;
  text-align: center;
  background:
    linear-gradient(180deg, rgba(19, 92, 194, 0.48), rgba(16, 68, 152, 0.34)),
    linear-gradient(90deg, rgba(142, 235, 255, 0.12), transparent 22%, transparent 78%, rgba(142, 235, 255, 0.12));
  border: 1px solid rgba(94, 196, 255, 0.26);
  clip-path: polygon(4.5% 0, 95.5% 0, 100% 50%, 95.5% 100%, 4.5% 100%, 0 50%);
  box-shadow:
    inset 0 1px 0 rgba(214, 244, 255, 0.18),
    0 8px 18px rgba(0, 24, 72, 0.18);
  backdrop-filter: blur(6px);
}

.screen-title__main::before {
  position: absolute;
  inset: 6px 18px;
  border: 1px solid rgba(126, 218, 255, 0.12);
  clip-path: polygon(4.5% 0, 95.5% 0, 100% 50%, 95.5% 100%, 4.5% 100%, 0 50%);
  content: '';
}

.screen-title__main::after {
  position: absolute;
  bottom: -7px;
  left: 50%;
  width: 180px;
  height: 8px;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(145, 248, 255, 0.72) 0%, rgba(145, 248, 255, 0.12) 62%, transparent 100%);
  transform: translateX(-50%);
  content: '';
}

.screen-title__main span {
  display: block;
  color: #f4fbff;
  font-size: 48px;
  font-weight: 800;
  letter-spacing: 2px;
  white-space: nowrap;
  text-shadow: 0 0 12px rgba(74, 173, 255, 0.28);
}

.screen-title__line {
  position: relative;
  height: 22px;
}

.screen-title__line::before,
.screen-title__line::after {
  position: absolute;
  top: 50%;
  width: 100%;
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(32, 108, 211, 0), rgba(51, 208, 255, 0.48), rgba(32, 108, 211, 0));
  transform: translateY(-50%);
  content: '';
}

.screen-title__line::after {
  top: 11px;
  height: 8px;
  background: repeating-linear-gradient(90deg, rgba(66, 226, 255, 0.7) 0 6px, transparent 6px 12px);
  mask-image: linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent);
  opacity: 0.62;
}

.screen-clock {
  min-width: 278px;
  border: 1px solid rgba(88, 154, 255, 0.26);
  border-radius: 22px;
  background: rgba(4, 19, 48, 0.68);
  padding: 14px 20px;
  backdrop-filter: blur(10px);
}

.screen-clock__label {
  color: rgba(174, 212, 255, 0.74);
  font-size: 20px;
}

.screen-clock__value {
  margin-top: 8px;
  color: #f5fbff;
  font-size: 28px;
  font-weight: 700;
}

.screen-float-layer {
  pointer-events: auto;
}

.screen-float-layer--left {
  /* 定位与宽高由 :style 固定到视口左侧 */
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.screen-rail-scale-inner {
  flex: 1;
  min-height: 0;
  /* scale 后视觉尺寸与固定侧栏一致，不能用 hidden 裁切未缩放前的设计宽度 */
  overflow: visible;
  pointer-events: auto;
}

.screen-rail-scale-inner--col {
  display: flex;
  flex-direction: column;
}

.screen-rail-scale-inner--row {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 10px;
}

.screen-float-rail {
  pointer-events: auto;
}

.screen-float-rail--right {
  /* 定位与宽高由 :style 固定到视口右侧 */
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 0;
  min-height: 0;
}

.screen-float-rail__actions {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: stretch;
  gap: 10px;
  flex: 0 0 116px;
  width: 116px;
  min-width: 116px;
  padding-top: 8px;
  overflow-y: auto;
  flex-shrink: 0;
  pointer-events: auto;
}

.screen-float-layer--panels {
  width: 860px;
  flex-shrink: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.screen-rails-collapse {
  margin-bottom: 6px;
  padding: 10px 8px;
  border-radius: 12px;
  border: 1px solid rgba(97, 195, 255, 0.35);
  background: linear-gradient(180deg, rgba(8, 32, 72, 0.88), rgba(5, 20, 48, 0.78));
  color: rgba(218, 240, 255, 0.92);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 1px;
  cursor: pointer;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.screen-rails-collapse:hover {
  border-color: rgba(120, 214, 255, 0.65);
  box-shadow: 0 0 16px rgba(64, 180, 255, 0.22);
}

.screen-map-layer-btn {
  min-width: 0;
  padding: 12px 10px;
  border-radius: 12px;
  border: 1px solid rgba(212, 175, 55, 0.45);
  background: linear-gradient(180deg, rgba(12, 28, 58, 0.9), rgba(6, 16, 38, 0.84));
  color: rgba(255, 248, 220, 0.92);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.5px;
  line-height: 1.25;
  cursor: pointer;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    0 8px 22px rgba(0, 4, 16, 0.35);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, color 0.2s ease;
}

.screen-map-layer-btn:hover:not(:disabled) {
  border-color: rgba(255, 215, 120, 0.85);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    0 0 18px rgba(255, 193, 7, 0.25);
}

.screen-map-layer-btn.is-active {
  border-color: rgba(255, 213, 79, 0.95);
  background: linear-gradient(180deg, rgba(32, 58, 112, 0.92), rgba(18, 42, 88, 0.88));
  color: #fffef5;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    0 0 22px rgba(255, 193, 7, 0.32);
}

.screen-map-layer-btn:disabled {
  opacity: 0.55;
  cursor: wait;
}

.screen-rails-expand {
  position: fixed;
  top: 50%;
  z-index: 28;
  padding: 20px 14px;
  border-radius: 14px 0 0 14px;
  border: 1px solid rgba(97, 195, 255, 0.4);
  border-right: none;
  background: linear-gradient(180deg, rgba(8, 32, 72, 0.92), rgba(5, 20, 48, 0.86));
  color: rgba(218, 240, 255, 0.95);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 1px;
  writing-mode: vertical-rl;
  text-orientation: mixed;
  cursor: pointer;
  transform: translateY(-50%);
  pointer-events: auto;
  box-shadow: -6px 0 24px rgba(0, 8, 24, 0.35);
}

.screen-rails-expand:hover {
  border-color: rgba(120, 214, 255, 0.7);
  color: #fff;
}

.screen-column {
  display: grid;
  gap: 10px;
  min-height: 0;
  pointer-events: auto;
  flex: 1;
  height: 100%;
}

.screen-column--left {
  grid-template-rows: 1fr 1fr;
}

.screen-column--right {
  grid-template-rows: 0.76fr 0.88fr 0.86fr;
}

.screen-map-hud {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  box-sizing: border-box;
}

.screen-map-hud__topstats {
  position: relative;
  z-index: 3;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 280px));
  gap: 44px;
  justify-content: center;
  width: 100%;
  max-width: 100%;
  pointer-events: auto;
}

.screen-map-hud__map-title {
  position: relative;
  padding: 12px 30px;
  border: 1px solid rgba(87, 180, 255, 0.2);
  border-radius: 999px;
  background: rgba(4, 17, 41, 0.38);
  color: rgba(218, 237, 255, 0.86);
  font-size: 24px;
  letter-spacing: 1px;
  backdrop-filter: blur(8px);
  pointer-events: auto;
}

.stage-stat {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 44%, rgba(68, 185, 255, 0.24) 0%, rgba(14, 52, 109, 0.76) 58%, rgba(6, 18, 42, 0.4) 100%);
  border: 1px solid rgba(97, 195, 255, 0.34);
  box-shadow:
    inset 0 1px 0 rgba(205, 236, 255, 0.12),
    0 22px 48px rgba(0, 8, 26, 0.3);
  overflow: hidden;
}

.stage-stat__halo {
  position: absolute;
  inset: 18px;
  border: 1px solid rgba(115, 213, 255, 0.2);
  border-radius: 50%;
}

.stage-stat span {
  position: relative;
  z-index: 1;
  color: rgba(186, 224, 255, 0.76);
  font-size: 26px;
  font-weight: 800;
  letter-spacing: 1px;
}

.stage-stat strong {
  position: relative;
  z-index: 1;
  margin-top: 14px;
  color: #f5fbff;
  font-size: 70px;
  font-weight: 800;
  line-height: 1;
}

.stage-stat em {
  position: relative;
  z-index: 1;
  margin-top: 8px;
  color: rgba(199, 230, 255, 0.72);
  font-size: 22px;
  font-style: normal;
}

.stage-stat--warn strong {
  color: #ffd26f;
}

.overview-cards,
.weather-cards,
.panel-kpis {
  display: grid;
  gap: 12px;
  margin-bottom: 16px;
}

.overview-cards {
  grid-template-columns: repeat(6, minmax(0, 1fr));
}

.overview-card.is-row-1 {
  grid-column: span 2;
}

.overview-card.is-row-2 {
  grid-column: span 2;
}

.weather-cards,
.panel-kpis {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.panel-kpis--two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.screen-column--right .weather-card,
.screen-column--right .panel-kpi {
  min-height: 138px;
  padding: 18px 22px;
}

.screen-column--right .weather-card span,
.screen-column--right .panel-kpi span {
  font-size: 24px;
  font-weight: 600;
}

.screen-column--right .weather-card strong,
.screen-column--right .panel-kpi strong {
  font-size: 52px;
  font-weight: 900;
}

.screen-column--right .weather-card em,
.screen-column--right .panel-kpi em {
  font-size: 24px;
  font-weight: 600;
}

.overview-card,
.weather-card,
.panel-kpi {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
  min-height: 138px;
  border: 1px solid rgba(86, 166, 255, 0.16);
  border-radius: 18px;
  background: linear-gradient(180deg, rgba(7, 31, 70, 0.72), rgba(6, 24, 58, 0.54));
  padding: 18px 22px;
  box-shadow: inset 0 1px 0 rgba(174, 219, 255, 0.06);
}

.overview-card {
  cursor: pointer;
  transition: all 0.2s ease;
}

.overview-card:hover,
.weather-card:hover {
  border-color: rgba(100, 196, 255, 0.52);
  box-shadow: 0 16px 28px rgba(0, 11, 36, 0.22);
  transform: translateY(-2px);
}

.overview-card span,
.weather-card span,
.panel-kpi span {
  color: rgba(173, 214, 255, 0.68);
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
}

.overview-card strong,
.weather-card strong,
.panel-kpi strong {
  color: #eef8ff;
  font-size: 52px;
  font-weight: 900;
  line-height: 1;
}

.weather-card {
  cursor: pointer;
}

.overview-card em,
.weather-card em,
.panel-kpi em {
  color: rgba(173, 214, 255, 0.64);
  font-size: 24px;
  font-weight: 600;
  font-style: normal;
}

.metric-value {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  min-height: 60px;
}

.metric-value--single {
  min-height: auto;
}

.panel-chart {
  width: 100%;
}

.panel-chart--overview {
  height: 520px;
}

.panel-chart--overview-wide {
  margin-top: 22px;
  margin-bottom: -8px;
}

.panel-chart--weather {
  height: 320px;
  margin-top: 18px;
  margin-bottom: -6px;
}

.panel-chart--crop {
  height: 410px;
}

.gallery-stage {
  position: relative;
  display: grid;
  grid-template-rows: 7fr 3fr;
  overflow: hidden;
  height: 100%;
  min-height: 0;
  border: 1px solid rgba(86, 166, 255, 0.16);
  border-radius: 22px;
  background: linear-gradient(180deg, rgba(7, 31, 70, 0.78), rgba(4, 18, 42, 0.68));
}

.gallery-stage__visual {
  position: relative;
  min-height: 0;
  overflow: hidden;
}

.gallery-stage__image {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: cover;
  filter: saturate(1.08) brightness(0.92);
}

.gallery-stage__image--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  object-fit: unset;
  filter: none;
  color: rgba(186, 214, 255, 0.72);
  font-size: 26px;
  font-weight: 600;
  letter-spacing: 1px;
  background: linear-gradient(180deg, rgba(12, 40, 88, 0.55), rgba(6, 22, 52, 0.72));
}

.gallery-stage__nav {
  position: absolute;
  top: 50%;
  z-index: 2;
  width: 48px;
  height: 72px;
  border: 1px solid rgba(105, 186, 255, 0.24);
  border-radius: 16px;
  background: rgba(6, 23, 58, 0.52);
  color: rgba(240, 248, 255, 0.92);
  font-size: 30px;
  font-weight: 800;
  line-height: 1;
  transform: translateY(-50%);
  opacity: 0;
  pointer-events: none;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;
}

.gallery-stage__nav--prev {
  left: 18px;
}

.gallery-stage__nav--next {
  right: 18px;
}

.gallery-stage__visual:hover .gallery-stage__nav {
  opacity: 1;
  pointer-events: auto;
}

.gallery-stage__nav:hover {
  border-color: rgba(110, 212, 255, 0.64);
  background: rgba(18, 75, 162, 0.72);
  transform: translateY(-50%) scale(1.03);
}

.gallery-stage__info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  min-height: 0;
  padding: 18px 22px 28px;
  background:
    linear-gradient(180deg, rgba(6, 21, 48, 0.94), rgba(4, 16, 38, 0.98)),
    linear-gradient(90deg, rgba(74, 197, 255, 0.08), transparent 45%);
  border-top: 1px solid rgba(89, 166, 255, 0.14);
}

.gallery-stage__title {
  color: #f2fbff;
  font-size: 32px;
  font-weight: 800;
  line-height: 1.2;
}

.gallery-stage__location {
  color: rgba(169, 214, 255, 0.82);
  font-size: 24px;
  font-weight: 700;
  line-height: 1.4;
}

.gallery-stage__description {
  color: rgba(214, 236, 255, 0.76);
  font-size: 22px;
  font-weight: 600;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.gallery-stage__dots {
  position: absolute;
  bottom: 12px;
  left: 22px;
  display: flex;
  gap: 10px;
  z-index: 2;
}

.gallery-stage__dot {
  width: 28px;
  height: 8px;
  border: 0;
  border-radius: 999px;
  background: rgba(220, 240, 255, 0.24);
  cursor: pointer;
  transition: all 0.2s ease;
}

.gallery-stage__dot.is-active {
  width: 44px;
  background: linear-gradient(90deg, #42d4ff, #5c7dff);
  box-shadow: 0 0 12px rgba(66, 212, 255, 0.36);
}

.event-marquee {
  position: relative;
  height: 100%;
  overflow: hidden;
}

.event-marquee--dense {
  min-height: 0;
}

.event-marquee__track {
  display: grid;
  gap: 14px;
  animation-name: event-marquee-scroll;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.event-marquee__track--dense {
  gap: 14px;
}

.event-marquee:hover .event-marquee__track {
  animation-play-state: paused;
}

.event-marquee.is-static {
  height: auto;
  overflow: visible;
}

.event-marquee.is-static .event-marquee__track {
  animation: none;
}

.event-item {
  border: 1px solid rgba(86, 166, 255, 0.15);
  border-radius: 18px;
  background: rgba(7, 28, 63, 0.72);
  padding: 20px 22px;
  backdrop-filter: blur(10px);
  cursor: pointer;
  transition: all 0.2s ease;
}

.event-item:hover {
  transform: translateY(-2px);
  border-color: rgba(97, 195, 255, 0.48);
  box-shadow: 0 14px 30px rgba(0, 12, 34, 0.3);
}

.event-item__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.event-item__title {
  color: #f0f8ff;
  font-size: 26px;
  font-weight: 800;
  line-height: 1.35;
  flex: 1;
}

.event-item__level {
  border-radius: 999px;
  padding: 8px 14px;
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
  margin-top: 2px;
}

.event-item__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 16px;
  align-items: end;
  margin-top: 10px;
}

.event-item__level.is-告警 {
  background: rgba(245, 108, 108, 0.16);
  color: #ff8f8f;
}

.event-item__level.is-预警 {
  background: rgba(230, 162, 60, 0.16);
  color: #ffc978;
}

.event-item__level.is-提示 {
  background: rgba(64, 158, 255, 0.16);
  color: #8fc3ff;
}

.event-item__detail {
  color: rgba(191, 222, 255, 0.72);
  font-size: 20px;
  font-weight: 600;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.event-item__time {
  color: rgba(150, 193, 236, 0.56);
  font-size: 17px;
  font-weight: 600;
  white-space: nowrap;
}

@media screen and (max-width: 1200px) {
  .bigscreen-shell {
    position: relative;
    min-height: 100vh;
  }

  .bigscreen-shell__viewport {
    overflow: auto;
  }
}

@keyframes event-marquee-scroll {
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(-50%);
  }
}
</style>
