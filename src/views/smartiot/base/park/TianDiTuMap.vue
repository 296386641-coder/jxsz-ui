<template>
  <div class="tianditu-map">
    <div class="tianditu-map__toolbar">
      <div class="tianditu-map__layers">
        <el-button
          v-for="item in layerOptions"
          :key="item.value"
          :type="currentLayer === item.value ? 'primary' : 'default'"
          size="small"
          @click="switchLayer(item.value)"
        >
          {{ item.label }}
        </el-button>
      </div>
      <div class="tianditu-map__toolbar-right">
        <div class="tianditu-map__status">
          <span v-if="drawingState.phase === 'drawing'">绘制中：单击落点，双击完成围栏</span>
          <span v-else-if="drawingState.phase === 'review'">围栏已完成，请选择保存或取消</span>
          <span v-else>{{ statusText }}</span>
        </div>
        <div v-if="drawingState.phase !== 'idle'" class="tianditu-map__actions">
          <el-button v-if="drawingState.phase === 'review'" size="small" type="primary" @click="saveDrawing"
            >保存围栏</el-button
          >
          <el-button size="small" @click="cancelDrawing">{{
            drawingState.phase === 'drawing' ? '取消绘制' : '取消'
          }}</el-button>
        </div>
      </div>
    </div>
    <div ref="mapRef" class="tianditu-map__canvas">
      <div v-if="loading" class="tianditu-map__mask">天地图加载中...</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { buildCoordinateText, getPolygonCenter, parsePolygonString, stringifyPolygonPoints } from './parkMap'

interface MapFeature {
  id: string | number
  name: string
  polygon?: string
  longitude?: number
  latitude?: number
  color?: string
  fillColor?: string
  labelColor?: string
  type?: 'park' | 'plot'
}

interface DrawContext {
  type: 'park' | 'plot'
  id?: string | number
  name?: string
}

const props = withDefaults(
  defineProps<{
    features?: MapFeature[]
    activeId?: string | number | null
    marker?: { longitude?: number; latitude?: number; name?: string } | null
    pickMode?: boolean
    statusText?: string
  }>(),
  {
    features: () => [],
    activeId: null,
    marker: null,
    pickMode: false,
    statusText: '支持围栏展示、底图切换与在线绘制'
  }
)

const emit = defineEmits<{
  (
    e: 'draw-complete',
    payload: {
      context: DrawContext
      polygon: string
      coordinates: string
      center?: { lng: number; lat: number }
    }
  ): void
  (
    e: 'pick',
    payload: {
      lng: number
      lat: number
    }
  ): void
}>()

declare global {
  interface Window {
    T?: any
  }
}

const TIAN_DI_TU_TK =
  import.meta.env.VITE_TDT_TOKEN || '604a90eb24d1a9a442c64c15b3474adc'
const layerOptions = [
  { label: '矢量', value: 'vec' },
  { label: '卫星', value: 'img' }
]

const mapRef = ref<HTMLElement>()
const loading = ref(true)
const currentLayer = ref<'vec' | 'img' | 'ter'>('vec')
const mapInstance = ref<any>()
const baseLayers = reactive<Record<string, any>>({})
const labelLayers = reactive<Record<string, any>>({})
const polygonOverlays = ref<any[]>([])
const labelOverlays = ref<any[]>([])
const markerOverlay = ref<any>()
const tempOverlays = ref<any[]>([])
const drawPoints = ref<{ lng: number; lat: number }[]>([])
const drawingState = reactive<{
  phase: 'idle' | 'drawing' | 'review'
  context?: DrawContext
  pendingPolygon?: string
  pendingCoordinates?: string
  pendingCenter?: { lng: number; lat: number }
}>({
  phase: 'idle'
})

let sdkPromise: Promise<any> | null = null
let clickHandler: ((event: any) => void) | null = null
let dblClickHandler: ((event: any) => void) | null = null

const toFiniteNumber = (value: unknown) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : undefined
}

const extractPointAxis = (point: any, axis: 'x' | 'y') => {
  if (!point) {
    return undefined
  }
  const getter = axis === 'x' ? point.getX : point.getY
  if (typeof getter === 'function') {
    return toFiniteNumber(getter.call(point))
  }
  return toFiniteNumber(point[axis])
}

const extractLngLatFromEvent = (event: any) => {
  if (!event || !mapInstance.value || !window.T) {
    return undefined
  }
  const T = window.T
  const pixel = event.containerPoint || event.layerPoint || event.pixel || event.point
  let pixelX = extractPointAxis(pixel, 'x')
  let pixelY = extractPointAxis(pixel, 'y')
  if ((pixelX === undefined || pixelY === undefined) && mapRef.value) {
    const rawEvent = event.originalEvent || event.domEvent || event.sourceEvent || event
    const clientX = toFiniteNumber(rawEvent?.clientX)
    const clientY = toFiniteNumber(rawEvent?.clientY)
    if (clientX !== undefined && clientY !== undefined) {
      const rect = mapRef.value.getBoundingClientRect()
      pixelX = Number((clientX - rect.left).toFixed(2))
      pixelY = Number((clientY - rect.top).toFixed(2))
    }
  }
  if (
    pixelX !== undefined &&
    pixelY !== undefined &&
    typeof mapInstance.value.containerPointToLngLat === 'function'
  ) {
    const lngLat = mapInstance.value.containerPointToLngLat(new T.Point(pixelX, pixelY))
    const lng = toFiniteNumber(lngLat?.getLng?.() ?? lngLat?.lng)
    const lat = toFiniteNumber(lngLat?.getLat?.() ?? lngLat?.lat)
    if (lng !== undefined && lat !== undefined) {
      return { lng, lat }
    }
  }
  const lng = toFiniteNumber(event.lnglat?.getLng?.() ?? event.lnglat?.lng)
  const lat = toFiniteNumber(event.lnglat?.getLat?.() ?? event.lnglat?.lat)
  if (lng !== undefined && lat !== undefined) {
    return { lng, lat }
  }
  return undefined
}

const loadSdk = () => {
  if (window.T) {
    return Promise.resolve(window.T)
  }
  if (sdkPromise) {
    return sdkPromise
  }
  sdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `https://api.tianditu.gov.cn/api?v=4.0&tk=${TIAN_DI_TU_TK}`
    script.async = true
    script.onload = () => {
      if (window.T) {
        resolve(window.T)
      } else {
        reject(new Error('天地图 SDK 加载失败'))
      }
    }
    script.onerror = () => reject(new Error('天地图 SDK 加载失败'))
    document.head.appendChild(script)
  })
  return sdkPromise
}

const createLayer = (type: 'vec' | 'img' | 'ter') => {
  const T = window.T
  if (!T) return
  if (!baseLayers[type]) {
    baseLayers[type] = new T.TileLayer(
      `https://t0.tianditu.gov.cn/${type}_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${type}&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${TIAN_DI_TU_TK}`
    )
  }
  if (!labelLayers[type]) {
    const labelType = type === 'img' ? 'cia' : type === 'ter' ? 'cta' : 'cva'
    labelLayers[type] = new T.TileLayer(
      `https://t0.tianditu.gov.cn/${labelType}_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${labelType}&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${TIAN_DI_TU_TK}`
    )
  }
}

const clearFeatureOverlays = () => {
  polygonOverlays.value.forEach((item) => mapInstance.value?.removeOverLay(item))
  polygonOverlays.value = []
  labelOverlays.value.forEach((item) => mapInstance.value?.removeOverLay(item))
  labelOverlays.value = []
  if (markerOverlay.value) {
    mapInstance.value?.removeOverLay(markerOverlay.value)
    markerOverlay.value = undefined
  }
}

const setMarkerOverlay = (lng: number, lat: number) => {
  if (!mapInstance.value || !window.T) {
    return
  }
  const T = window.T
  if (markerOverlay.value) {
    mapInstance.value.removeOverLay(markerOverlay.value)
  }
  const lngLat = new T.LngLat(lng, lat)
  markerOverlay.value = new T.Marker(lngLat)
  mapInstance.value.addOverLay(markerOverlay.value)
}

const clearTempOverlays = () => {
  tempOverlays.value.forEach((item) => mapInstance.value?.removeOverLay(item))
  tempOverlays.value = []
}

const renderFeatures = () => {
  if (!mapInstance.value || !window.T) {
    return
  }
  clearFeatureOverlays()
  const T = window.T
  const boundsPoints: any[] = []
  let activeBoundsPoints: any[] = []
  let parkBoundsPoints: any[] = []
  const activeFeature = props.features.find((item) => item.id === props.activeId)
  const showingPlotScene = activeFeature?.type === 'plot'
  const getLabelPosition = (feature: MapFeature, points: Array<{ lng: number; lat: number }>) => {
    const center = getPolygonCenter(points)
    if (!center) {
      return undefined
    }
    if (!(showingPlotScene && feature.type === 'park')) {
      return {
        lng: center.lng,
        lat: center.lat,
        offset: new T.Point(0, -10)
      }
    }
    const lngList = points.map((item) => item.lng)
    const latList = points.map((item) => item.lat)
    const minLng = Math.min(...lngList)
    const maxLat = Math.max(...latList)
    return {
      lng: Number(((center.lng + minLng) / 2).toFixed(6)),
      lat: Number(((center.lat + maxLat) / 2).toFixed(6)),
      offset: new T.Point(-14, -22)
    }
  }

  props.features.forEach((feature) => {
    const points = parsePolygonString(feature.polygon)
    if (points.length >= 3) {
      const lngLats = points.map((item) => new T.LngLat(item.lng, item.lat))
      const active = feature.id === props.activeId
      const isParkFeature = feature.type === 'park'
      const strokeColor = feature.color || (isParkFeature ? '#2563eb' : '#f97316')
      const fillColor = feature.fillColor || (isParkFeature ? '#93c5fd' : '#fdba74')
      const polygonWeight = active ? 4 : showingPlotScene && isParkFeature ? 5 : 3
      const polygonFillOpacity = active ? 0.28 : showingPlotScene && isParkFeature ? 0.14 : 0.18
      const polygon = new T.Polygon(lngLats, {
        color: strokeColor,
        weight: polygonWeight,
        opacity: showingPlotScene && isParkFeature ? 1 : 0.95,
        fillColor,
        fillOpacity: polygonFillOpacity
      })
      polygonOverlays.value.push(polygon)
      mapInstance.value.addOverLay(polygon)
      if (showingPlotScene && isParkFeature) {
        const outline = new T.Polyline([...lngLats, lngLats[0]], {
          color: '#1d4ed8',
          weight: 6,
          opacity: 0.95
        })
        polygonOverlays.value.push(outline)
        mapInstance.value.addOverLay(outline)
      }
      boundsPoints.push(...lngLats)
      if (isParkFeature) {
        parkBoundsPoints = lngLats
      }
      if (active) {
        activeBoundsPoints = lngLats
      }
      const labelPosition = getLabelPosition(feature, points)
      if (feature.name && labelPosition && typeof T.Label === 'function') {
        const labelText = showingPlotScene && isParkFeature ? `${feature.name}（基地范围）` : feature.name
        const label = new T.Label({
          text: labelText,
          position: new T.LngLat(labelPosition.lng, labelPosition.lat),
          offset: labelPosition.offset
        })
        if (typeof label.setBackgroundColor === 'function') {
          label.setBackgroundColor(showingPlotScene && isParkFeature ? 'rgba(219,234,254,0.96)' : 'rgba(255,255,255,0.92)')
        }
        if (typeof label.setBorderLine === 'function') {
          label.setBorderLine(1)
        }
        if (typeof label.setBorderColor === 'function') {
          label.setBorderColor(showingPlotScene && isParkFeature ? '#2563eb' : feature.color || '#1e293b')
        }
        if (typeof label.setFontColor === 'function') {
          label.setFontColor(feature.labelColor || feature.color || '#1e293b')
        }
        if (typeof label.setFontSize === 'function') {
          label.setFontSize(showingPlotScene && isParkFeature ? 13 : 12)
        }
        if (typeof label.setOpacity === 'function') {
          label.setOpacity(0.98)
        }
        labelOverlays.value.push(label)
        mapInstance.value.addOverLay(label)
      }
    }
  })

  if (props.marker?.longitude && props.marker?.latitude) {
    const lngLat = new T.LngLat(props.marker.longitude, props.marker.latitude)
    setMarkerOverlay(props.marker.longitude, props.marker.latitude)
    boundsPoints.push(lngLat)
  }

  if (activeBoundsPoints.length) {
    if (activeFeature?.type === 'plot' && parkBoundsPoints.length) {
      mapInstance.value.setViewport(parkBoundsPoints)
      return
    }
    mapInstance.value.setViewport(activeBoundsPoints)
    return
  }
  if (boundsPoints.length) {
    mapInstance.value.setViewport(boundsPoints)
  }
}

const switchLayer = (type: 'vec' | 'img' | 'ter') => {
  if (!mapInstance.value) {
    currentLayer.value = type
    return
  }
  const mapType =
    type === 'img'
      ? window.TMAP_HYBRID_MAP || window.TMAP_SATELLITE_MAP
      : type === 'ter'
        ? window.TMAP_TERRAIN_HYBRID_MAP || window.TMAP_TERRAIN_MAP
        : window.TMAP_NORMAL_MAP
  if (mapType && typeof mapInstance.value.setMapType === 'function') {
    mapInstance.value.setMapType(mapType)
    currentLayer.value = type
    return
  }
  createLayer(type)
  Object.keys(baseLayers).forEach((key) => {
    const baseLayer = baseLayers[key]
    const labelLayer = labelLayers[key]
    if (!baseLayer || !labelLayer) return
    mapInstance.value.removeLayer(baseLayer)
    mapInstance.value.removeLayer(labelLayer)
  })
  mapInstance.value.addLayer(baseLayers[type])
  mapInstance.value.addLayer(labelLayers[type])
  currentLayer.value = type
}

const redrawTempPolygon = () => {
  if (!mapInstance.value || !window.T) {
    return
  }
  clearTempOverlays()
  const T = window.T
  if (drawPoints.value.length) {
    const isPark = drawingState.context?.type === 'park'
    const strokeColor = isPark ? '#2563eb' : '#f97316'
    const fillColor = isPark ? '#93c5fd' : '#fdba74'
    const markerPoints = drawPoints.value.map((item) => new T.LngLat(item.lng, item.lat))
    markerPoints.forEach((item) => {
      const marker = new T.Marker(item)
      tempOverlays.value.push(marker)
      mapInstance.value.addOverLay(marker)
    })
    if (markerPoints.length > 1) {
      const polyline = new T.Polyline(markerPoints, { color: strokeColor, weight: 3, opacity: 0.9 })
      tempOverlays.value.push(polyline)
      mapInstance.value.addOverLay(polyline)
    }
    if (markerPoints.length > 2) {
      const polygon = new T.Polygon(markerPoints, {
        color: strokeColor,
        weight: 3,
        opacity: 0.95,
        fillColor,
        fillOpacity: 0.22
      })
      tempOverlays.value.push(polygon)
      mapInstance.value.addOverLay(polygon)
    }
  }
}

const stopDrawing = () => {
  if (mapInstance.value && clickHandler && dblClickHandler) {
    mapInstance.value.removeEventListener('click', clickHandler)
    mapInstance.value.removeEventListener('dblclick', dblClickHandler)
  }
  clearTempOverlays()
  drawPoints.value = []
  drawingState.phase = 'idle'
  drawingState.context = undefined
  drawingState.pendingPolygon = undefined
  drawingState.pendingCoordinates = undefined
  drawingState.pendingCenter = undefined
}

const finishDrawing = () => {
  if (drawingState.phase !== 'drawing') {
    return
  }
  const points = [...drawPoints.value]
  if (points.length < 3) {
    return
  }
  if (mapInstance.value && clickHandler && dblClickHandler) {
    mapInstance.value.removeEventListener('click', clickHandler)
    mapInstance.value.removeEventListener('dblclick', dblClickHandler)
  }
  drawingState.pendingPolygon = stringifyPolygonPoints(points)
  drawingState.pendingCoordinates = buildCoordinateText(points)
  drawingState.pendingCenter = getPolygonCenter(points)
  drawingState.phase = 'review'
}

const startDrawing = (context: DrawContext, _existingPolygon?: string) => {
  if (!mapInstance.value || !window.T) {
    return
  }
  stopDrawing()
  drawingState.phase = 'drawing'
  drawingState.context = context
  drawPoints.value = []
  redrawTempPolygon()
  clickHandler = (event: any) => {
    const point = extractLngLatFromEvent(event)
    if (!point) {
      return
    }
    drawPoints.value.push(point)
    redrawTempPolygon()
  }
  dblClickHandler = () => {
    finishDrawing()
  }
  mapInstance.value.addEventListener('click', clickHandler)
  mapInstance.value.addEventListener('dblclick', dblClickHandler)
}

const bindPickEvent = () => {
  if (!mapInstance.value || !props.pickMode) {
    return
  }
  clickHandler = (event: any) => {
    if (drawingState.phase !== 'idle') {
      return
    }
    const point = extractLngLatFromEvent(event)
    if (!point) {
      return
    }
    setMarkerOverlay(point.lng, point.lat)
    emit('pick', {
      lng: Number(point.lng.toFixed(6)),
      lat: Number(point.lat.toFixed(6))
    })
  }
  mapInstance.value.addEventListener('click', clickHandler)
}

const saveDrawing = () => {
  if (
    drawingState.phase !== 'review' ||
    !drawingState.context ||
    !drawingState.pendingPolygon ||
    !drawingState.pendingCoordinates
  ) {
    return
  }
  const payload = {
    context: drawingState.context,
    polygon: drawingState.pendingPolygon,
    coordinates: drawingState.pendingCoordinates,
    center: drawingState.pendingCenter
  }
  stopDrawing()
  emit('draw-complete', payload)
}

const cancelDrawing = () => {
  stopDrawing()
}

const initMap = async () => {
  await loadSdk()
  await nextTick()
  if (!mapRef.value || !window.T) {
    return
  }
  const T = window.T
  mapInstance.value = new T.Map(mapRef.value)
  mapInstance.value.centerAndZoom(new T.LngLat(111.5624, 35.4892), 11)
  mapInstance.value.enableScrollWheelZoom()
  if (typeof mapInstance.value.disableDoubleClickZoom === 'function') {
    mapInstance.value.disableDoubleClickZoom()
  }
  layerOptions.forEach((item) => createLayer(item.value as 'vec' | 'img' | 'ter'))
  switchLayer(currentLayer.value)
  loading.value = false
  renderFeatures()
  bindPickEvent()
}

defineExpose({
  startDrawing,
  stopDrawing,
  saveDrawing,
  cancelDrawing
})

watch(
  () => [props.features, props.activeId, props.marker],
  () => renderFeatures(),
  { deep: true }
)

onMounted(() => {
  initMap()
})

onBeforeUnmount(() => {
  stopDrawing()
  mapInstance.value = undefined
})
</script>

<style scoped>
.tianditu-map {
  display: flex;
  min-height: 100%;
  flex-direction: column;
  border: 1px solid var(--el-border-color-light);
  border-radius: 14px;
  overflow: hidden;
  background: linear-gradient(180deg, #f8fafc 0%, #eef6ff 100%);
}

.tianditu-map__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  background: rgba(255, 255, 255, 0.92);
}

.tianditu-map__layers {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tianditu-map__toolbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.tianditu-map__status {
  color: var(--el-text-color-secondary);
  font-size: 12px;
  text-align: right;
}

.tianditu-map__actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tianditu-map__canvas {
  position: relative;
  flex: 1;
  min-height: 420px;
}

.tianditu-map__mask {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #475569;
  font-size: 13px;
  background: linear-gradient(135deg, rgba(241, 245, 249, 0.92), rgba(219, 234, 254, 0.92));
}

@media (max-width: 768px) {
  .tianditu-map__toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .tianditu-map__toolbar-right {
    width: 100%;
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
