<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="min(1480px, 96vw)">
    <div v-loading="formLoading" class="park-form">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="96px" :disabled="isView">
        <section v-if="!plotOnly" class="park-form__section">
          <div class="park-form__section-title">基地信息</div>
          <el-row :gutter="18">
            <el-col :xs="24" :sm="12" :lg="8">
              <el-form-item label="名称" prop="parkName"><el-input v-model="formData.parkName" /></el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="8">
              <el-form-item label="类型"><el-input v-model="formData.parkType" placeholder="如：山楂基地" /></el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="8">
              <el-form-item label="经营主体"><el-input v-model="formData.businessEntity" /></el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="8">
              <el-form-item label="经度"><el-input-number v-model="formData.longitude" :precision="6" class="!w-1/1" /></el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="8">
              <el-form-item label="纬度"><el-input-number v-model="formData.latitude" :precision="6" class="!w-1/1" /></el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="8">
              <el-form-item label="海拔">
                <el-input-number v-model="formData.altitude" :precision="2" :min="0" class="!w-1/1" />
                <span class="park-form__unit">米</span>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="8">
              <el-form-item label="面积">
                <el-input-number v-model="formData.area" :precision="2" :min="0" class="!w-1/1" />
                <span class="park-form__unit">亩</span>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="8">
              <el-form-item label="联系人"><el-input v-model="formData.contactName" /></el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :lg="8">
              <el-form-item label="联系电话"><el-input v-model="formData.contactPhone" /></el-form-item>
            </el-col>
            <el-col :xs="24">
              <el-form-item label="地址"><el-input v-model="formData.address" /></el-form-item>
            </el-col>
            <el-col :xs="24">
              <el-form-item label="简介"><el-input v-model="formData.remark" type="textarea" :rows="3" /></el-form-item>
            </el-col>
            <el-col :xs="24" :lg="8">
              <el-form-item label="基地图片"><UploadImg v-model="formData.imageUrl" :limit="1" width="140px" height="140px" /></el-form-item>
            </el-col>
            <el-col :xs="24" :lg="16">
              <el-form-item label="宣传文件"><UploadFile v-model="formData.videoUrl" :limit="1" /></el-form-item>
            </el-col>
          </el-row>
        </section>

        <section class="park-form__section park-form__section--plots">
          <div class="park-form__panel-header">
            <div>
              <div class="park-form__section-title">地块基本信息</div>
              <div class="park-form__panel-subtitle">点击地块卡片可以编辑详细信息，也可以在右侧地图中绘制基地与地块围栏。</div>
            </div>
            <div class="park-form__panel-actions">
              <el-button v-if="!isView" type="primary" plain @click="handleAddPlot">新增地块</el-button>
              <el-button v-if="!isView" @click="handleDrawPark">绘制基地围栏</el-button>
              <el-button v-if="!isView && activePlotIndex > -1" @click="handleDrawPlot(activePlotIndex)">绘制当前地块</el-button>
            </div>
          </div>

          <div class="park-form__workspace">
            <div class="park-form__plots">
              <div v-if="!(formData.plotList || []).length" class="park-form__empty">当前还没有地块，先新增一块吧。</div>
              <div v-else class="park-form__plot-list">
                <div
                  v-for="(plot, index) in formData.plotList"
                  :key="plot.id || index"
                  class="park-form__plot-card"
                  :class="{ 'is-active': activePlotIndex === index }"
                  @click="activePlotIndex = index"
                >
                  <div class="park-form__plot-top">
                    <div class="park-form__plot-image">
                      <img v-if="plot.imageUrl" :src="plot.imageUrl" :alt="plot.plotName || `地块${index + 1}`" />
                      <div v-else class="park-form__plot-image-empty">暂无图片</div>
                    </div>
                    <div class="park-form__plot-summary">
                      <div class="park-form__plot-card-head">
                        <span>{{ plot.plotName || `地块${index + 1}` }}</span>
                        <el-button v-if="!isView" link type="danger" @click.stop="handleRemovePlot(index)">删除</el-button>
                      </div>
                      <div class="park-form__plot-summary-item">类型：{{ plot.plotType || '-' }}</div>
                      <div class="park-form__plot-summary-item">面积：{{ plot.area || 0 }} 亩</div>
                      <div class="park-form__plot-summary-item">品类/品种：{{ [plot.categoryName, plot.varietyName].filter(Boolean).join(' / ') || '-' }}</div>
                      <div class="park-form__plot-summary-item">联系人：{{ plot.contactName || '-' }}</div>
                      <div class="park-form__plot-summary-item">围栏：{{ plot.areaPolygon ? '已绘制' : '未绘制' }}</div>
                    </div>
                  </div>

                  <el-form :disabled="isView" label-width="82px" class="park-form__plot-fields">
                    <el-row :gutter="14">
                      <el-col :xs="24" :sm="12"><el-form-item label="名称"><el-input v-model="plot.plotName" /></el-form-item></el-col>
                      <el-col :xs="24" :sm="12"><el-form-item label="类型"><el-input v-model="plot.plotType" /></el-form-item></el-col>
                      <el-col :xs="24" :sm="8"><el-form-item label="海拔"><el-input-number v-model="plot.altitude" :precision="2" :min="0" class="!w-1/1" /></el-form-item></el-col>
                      <el-col :xs="24" :sm="8"><el-form-item label="经度"><el-input-number v-model="plot.longitude" :precision="6" class="!w-1/1" /></el-form-item></el-col>
                      <el-col :xs="24" :sm="8"><el-form-item label="纬度"><el-input-number v-model="plot.latitude" :precision="6" class="!w-1/1" /></el-form-item></el-col>
                      <el-col :xs="24" :sm="8">
                        <el-form-item label="面积">
                          <el-input-number v-model="plot.area" :precision="2" :min="0" class="!w-1/1" />
                          <span class="park-form__unit">亩</span>
                        </el-form-item>
                      </el-col>
                      <el-col :xs="24" :sm="8"><el-form-item label="数量"><el-input-number v-model="plot.quantity" :min="0" class="!w-1/1" /></el-form-item></el-col>
                      <el-col :xs="24" :sm="8"><el-form-item label="模式"><el-input v-model="plot.mode" /></el-form-item></el-col>
                      <el-col :xs="24" :sm="12"><el-form-item label="品类名称"><el-input v-model="plot.categoryName" /></el-form-item></el-col>
                      <el-col :xs="24" :sm="12"><el-form-item label="品种名称"><el-input v-model="plot.varietyName" /></el-form-item></el-col>
                      <el-col :xs="24" :sm="12"><el-form-item label="联系人"><el-input v-model="plot.contactName" /></el-form-item></el-col>
                      <el-col :xs="24" :sm="12"><el-form-item label="联系电话"><el-input v-model="plot.contactPhone" /></el-form-item></el-col>
                      <el-col :xs="24"><el-form-item label="地块图片"><UploadImg v-model="plot.imageUrl" :limit="1" width="120px" height="120px" /></el-form-item></el-col>
                      <el-col :xs="24"><el-form-item label="种植农作物"><el-input v-model="plot.cropSuitability" type="textarea" :rows="2" /></el-form-item></el-col>
                      <el-col :xs="24"><el-form-item label="土壤地貌特点"><el-input v-model="plot.terrainSuitability" type="textarea" :rows="2" /></el-form-item></el-col>
                      <el-col :xs="24"><el-form-item label="围栏串"><el-input v-model="plot.areaPolygon" type="textarea" :rows="3" /></el-form-item></el-col>
                      <el-col :xs="24"><el-form-item label="备注"><el-input v-model="plot.remark" type="textarea" :rows="2" /></el-form-item></el-col>
                    </el-row>
                  </el-form>

                  <div v-if="!isView" class="park-form__plot-actions">
                    <el-button size="small" @click.stop="handleDrawPlot(index)">绘制围栏</el-button>
                  </div>
                </div>
              </div>
            </div>

            <div class="park-form__map">
              <div class="park-form__map-header">
                <div class="park-form__section-title">基地范围地图</div>
                <div class="park-form__panel-subtitle">{{ mapStatusText }}</div>
              </div>
              <TianDiTuMap
                ref="mapRef"
                :features="mapFeatures"
                :active-id="activeFeatureId"
                :marker="parkMarker"
                :status-text="mapStatusText"
                @draw-complete="handleDrawComplete"
              />
            </div>
          </div>
        </section>
      </el-form>
    </div>

    <template #footer>
      <el-button v-if="!isView" type="primary" :loading="formLoading" @click="submitForm">确定</el-button>
      <el-button @click="dialogVisible = false">{{ isView ? '关闭' : '取消' }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { SmartIotParkApi, SmartIotParkPlotVO, SmartIotParkVO } from '@/api/smartiot/park'
import { UploadFile, UploadImg } from '@/components/UploadFile'
import TianDiTuMap from './TianDiTuMap.vue'
import {
  arePointsInsidePolygon,
  buildParkMapMeta,
  calculatePolygonAreaMu,
  getElevationByLngLat,
  parseParkMapMeta,
  parsePolygonString
} from './parkMap'

defineOptions({ name: 'SmartIotParkForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref<'create' | 'update' | 'view'>('create')
const plotOnly = ref(false)
const formRef = ref()
const mapRef = ref()
const activePlotIndex = ref(-1)
const mapMeta = ref({
  displayAddress: '',
  parkPolygon: '',
  centerLng: undefined as number | undefined,
  centerLat: undefined as number | undefined
})
const formData = ref<SmartIotParkVO>({
  parkName: '',
  parkType: '',
  area: 0,
  altitude: undefined,
  longitude: undefined,
  latitude: undefined,
  address: '',
  contactAddress: '',
  contactName: '',
  contactPhone: '',
  businessEntity: '',
  imageUrl: '',
  imageIntro: '',
  videoUrl: '',
  attachmentUrl: '',
  remark: '',
  plotList: []
})
const formRules = reactive({
  parkName: [{ required: true, message: '请输入园区名称', trigger: 'blur' }]
})
const emit = defineEmits(['success'])

const normalizeSubmitPlots = (plotList?: SmartIotParkPlotVO[]) =>
  (plotList || []).map((item) => ({
    ...item,
    id: undefined,
    parkId: undefined
  }))

const isView = computed(() => formType.value === 'view')
const parkMarker = computed(() => ({
  longitude: Number(formData.value.longitude || mapMeta.value.centerLng || 0) || undefined,
  latitude: Number(formData.value.latitude || mapMeta.value.centerLat || 0) || undefined,
  name: formData.value.parkName || '基地位置'
}))

const mapFeatures = computed(() => {
  const features: Array<{ id: string; name: string; polygon?: string; color?: string }> = []
  if (mapMeta.value.parkPolygon) {
    features.push({
      id: 'park',
      name: formData.value.parkName || '基地围栏',
      polygon: mapMeta.value.parkPolygon,
      color: '#2563eb'
    })
  }
  ;(formData.value.plotList || []).forEach((item, index) => {
    if (item.areaPolygon) {
      features.push({
        id: `plot-${index}`,
        name: item.plotName || `地块${index + 1}`,
        polygon: item.areaPolygon,
        color: '#f97316',
        fillColor: '#fdba74',
        labelColor: '#c2410c',
        type: 'plot'
      })
    }
  })
  return features
})

const activeFeatureId = computed(() => (activePlotIndex.value > -1 ? `plot-${activePlotIndex.value}` : 'park'))
const mapStatusText = computed(() => {
  if (activePlotIndex.value > -1) {
    const plot = formData.value.plotList?.[activePlotIndex.value]
    return `当前聚焦：${plot?.plotName || `地块${activePlotIndex.value + 1}`}`
  }
  return `当前聚焦：${formData.value.parkName || '基地围栏'}`
})

const resetForm = () => {
  formData.value = {
    parkName: '',
    parkType: '',
    area: 0,
    altitude: undefined,
    longitude: undefined,
    latitude: undefined,
    address: '',
    contactAddress: '',
    contactName: '',
    contactPhone: '',
    businessEntity: '',
    imageUrl: '',
    imageIntro: '',
    videoUrl: '',
    attachmentUrl: '',
    remark: '',
    plotList: []
  }
  mapMeta.value = {
    displayAddress: '',
    parkPolygon: '',
    centerLng: undefined,
    centerLat: undefined
  }
  activePlotIndex.value = -1
  plotOnly.value = false
  formRef.value?.resetFields()
}

const normalizeFormData = (data: SmartIotParkVO) => {
  const meta = parseParkMapMeta(data.mapAddress)
  mapMeta.value = {
    displayAddress: meta.displayAddress || '',
    parkPolygon: meta.parkPolygon || '',
    centerLng: meta.centerLng,
    centerLat: meta.centerLat
  }
  formData.value = {
    ...data,
    parkType: data.parkType || '',
    area: Number(data.area || 0),
    imageUrl: data.imageUrl || '',
    imageIntro: data.imageIntro || '',
    videoUrl: data.videoUrl || '',
    attachmentUrl: data.attachmentUrl || '',
    businessEntity: data.businessEntity || '',
    plotList: (data.plotList || []).map((item) => ({
      ...item,
      plotName: item.plotName || '',
      plotType: item.plotType || '',
      altitude: item.altitude,
      longitude: item.longitude,
      latitude: item.latitude,
      contactAddress: item.contactAddress || '',
      contactName: item.contactName || '',
      contactPhone: item.contactPhone || '',
      imageUrl: item.imageUrl || '',
      area: Number(item.area || 0),
      quantity: Number(item.quantity || 0),
      mode: item.mode || '',
      categoryName: item.categoryName || '',
      varietyName: item.varietyName || '',
      cropSuitability: item.cropSuitability || '',
      terrainSuitability: item.terrainSuitability || '',
      climateSuitability: item.climateSuitability || '',
      coordinates: item.coordinates || '',
      areaPolygon: item.areaPolygon || '',
      remark: item.remark || ''
    }))
  }
  activePlotIndex.value = formData.value.plotList?.length ? 0 : -1
}

const buildSubmitData = (): SmartIotParkVO => ({
  ...formData.value,
  plotList: normalizeSubmitPlots(formData.value.plotList),
  mapAddress: buildParkMapMeta(mapMeta.value)
})

const open = async (
  type: 'create' | 'update' | 'view',
  id?: number,
  options?: { plotIndex?: number; addPlot?: boolean; plotOnly?: boolean }
) => {
  dialogVisible.value = true
  plotOnly.value = !!options?.plotOnly
  dialogTitle.value = plotOnly.value ? '编辑地块' : type === 'view' ? '详情' : t('action.' + type)
  formType.value = type
  resetForm()
  plotOnly.value = !!options?.plotOnly
  if (id) {
    formLoading.value = true
    try {
      normalizeFormData(await SmartIotParkApi.get(id))
      if (options?.addPlot && !isView.value) {
        handleAddPlot()
      }
      if (typeof options?.plotIndex === 'number') {
        activePlotIndex.value = options.plotIndex
      }
    } finally {
      formLoading.value = false
    }
    return
  }
  if (options?.addPlot && !isView.value) {
    handleAddPlot()
  }
  if (typeof options?.plotIndex === 'number') {
    activePlotIndex.value = options.plotIndex
  }
}
defineExpose({ open })

const handleAddPlot = () => {
  formData.value.plotList = formData.value.plotList || []
  formData.value.plotList.push({
    plotName: '',
    plotType: '',
    area: 0,
    quantity: 0,
    altitude: undefined,
    longitude: undefined,
    latitude: undefined,
    contactAddress: '',
    contactName: '',
    contactPhone: '',
    imageUrl: '',
    mode: '',
    categoryName: '',
    varietyName: '',
    cropSuitability: '',
    terrainSuitability: '',
    climateSuitability: '',
    coordinates: '',
    areaPolygon: '',
    remark: ''
  })
  activePlotIndex.value = (formData.value.plotList || []).length - 1
}

const handleRemovePlot = (index: number) => {
  formData.value.plotList?.splice(index, 1)
  if (activePlotIndex.value >= (formData.value.plotList?.length || 0)) {
    activePlotIndex.value = (formData.value.plotList?.length || 0) - 1
  }
}

const handleDrawPark = () => {
  activePlotIndex.value = -1
  mapRef.value?.startDrawing(
    { type: 'park', id: formData.value.id || 'park', name: formData.value.parkName || '基地围栏' },
    mapMeta.value.parkPolygon
  )
}

const handleDrawPlot = (index: number) => {
  const plot = formData.value.plotList?.[index]
  if (!plot) {
    return
  }
  if (!mapMeta.value.parkPolygon) {
    message.warning('请先绘制并保存基地围栏，再绘制地块围栏')
    return
  }
  activePlotIndex.value = index
  mapRef.value?.startDrawing(
    { type: 'plot', id: plot.id || index, name: plot.plotName || `地块${index + 1}` },
    plot.areaPolygon
  )
}

const resolveParkAltitude = (lng?: number, lat?: number) => {
  if (lng === undefined || lat === undefined) {
    return formData.value.altitude
  }
  const plots = formData.value.plotList || []
  const candidates = plots.filter(
    (item) =>
      item.longitude !== undefined &&
      item.latitude !== undefined &&
      item.altitude !== undefined
  )
  if (!candidates.length) {
    return formData.value.altitude
  }
  const nearest = candidates.reduce((prev, item) => {
    const prevDistance =
      Math.pow(Number(prev.longitude) - lng, 2) + Math.pow(Number(prev.latitude) - lat, 2)
    const currentDistance =
      Math.pow(Number(item.longitude) - lng, 2) + Math.pow(Number(item.latitude) - lat, 2)
    return currentDistance < prevDistance ? item : prev
  })
  return nearest.altitude ?? formData.value.altitude
}

const handleDrawComplete = async (payload: {
  context: { type: 'park' | 'plot'; id?: string | number }
  polygon: string
  coordinates: string
  center?: { lng: number; lat: number }
}) => {
  const elevation = await getElevationByLngLat(payload.center?.lng, payload.center?.lat)
  if (payload.context.type === 'park') {
    mapMeta.value.parkPolygon = payload.polygon
    const parkPolygon = parsePolygonString(payload.polygon)
    formData.value.area = calculatePolygonAreaMu(parkPolygon)
    if (payload.center) {
      formData.value.longitude = payload.center.lng
      formData.value.latitude = payload.center.lat
      formData.value.altitude = elevation ?? resolveParkAltitude(payload.center.lng, payload.center.lat)
      mapMeta.value.centerLng = payload.center.lng
      mapMeta.value.centerLat = payload.center.lat
    }
    message.success('基地围栏已更新')
    return
  }
  const index = formData.value.plotList?.findIndex((item, idx) => (item.id || idx) === payload.context.id)
  if (index === undefined || index < 0) {
    return
  }
  const plot = formData.value.plotList?.[index] as SmartIotParkPlotVO
  const parkPolygon = parsePolygonString(mapMeta.value.parkPolygon)
  const plotPolygon = parsePolygonString(payload.polygon)
  if (!arePointsInsidePolygon(plotPolygon, parkPolygon)) {
    message.warning('地块围栏必须绘制在基地围栏范围内，请重新绘制')
    return
  }
  plot.areaPolygon = payload.polygon
  plot.coordinates = payload.coordinates
  plot.area = calculatePolygonAreaMu(plotPolygon)
  if (payload.center) {
    plot.longitude = payload.center.lng
    plot.latitude = payload.center.lat
  }
  plot.altitude = elevation ?? plot.altitude
  if (!plot.plotName) {
    plot.plotName = `地块${index + 1}`
  }
  activePlotIndex.value = index
  message.success('地块围栏已更新')
}

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const submitData = buildSubmitData()
    if (formType.value === 'create') {
      await SmartIotParkApi.create(submitData)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotParkApi.update(submitData)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>

<style scoped>
.park-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.park-form__section {
  border: 1px solid var(--el-border-color-light);
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.05);
  padding: 18px 18px 10px;
}

.park-form__section--plots {
  padding: 0;
  overflow: hidden;
}

.park-form__section-title {
  margin-bottom: 14px;
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
}

.park-form__panel-header,
.park-form__map-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px 14px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  background: linear-gradient(180deg, #f8fbff 0%, #fff 100%);
}

.park-form__panel-subtitle {
  color: var(--el-text-color-secondary);
  font-size: 12px;
  line-height: 1.6;
}

.park-form__panel-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.park-form__workspace {
  display: grid;
  grid-template-columns: minmax(0, 760px) minmax(0, 1fr);
  gap: 16px;
  padding: 16px;
  background: #f8fafc;
}

.park-form__plots,
.park-form__map {
  min-width: 0;
}

.park-form__plot-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-height: 720px;
  overflow: auto;
  padding-right: 4px;
  scrollbar-width: none;
  scrollbar-color: transparent transparent;
}

.park-form__plot-list:hover {
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.75) transparent;
}

.park-form__plot-list::-webkit-scrollbar {
  width: 0;
}

.park-form__plot-list:hover::-webkit-scrollbar {
  width: 6px;
}

.park-form__plot-list::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 999px;
}

.park-form__plot-list::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 999px;
  transition: background 0.2s ease;
}

.park-form__plot-list:hover::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.78);
}

.park-form__plot-list:hover::-webkit-scrollbar-thumb:hover {
  background: rgba(100, 116, 139, 0.88);
}

.park-form__plot-card {
  border: 1px solid #dbeafe;
  border-radius: 16px;
  background: #fff;
  padding: 16px 16px 10px;
  transition: all 0.2s ease;
}

.park-form__plot-card.is-active,
.park-form__plot-card:hover {
  border-color: #60a5fa;
  box-shadow: 0 12px 24px rgba(37, 99, 235, 0.12);
}

.park-form__plot-top {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  gap: 14px;
  margin-bottom: 12px;
}

.park-form__plot-image {
  width: 120px;
  height: 120px;
  overflow: hidden;
  border-radius: 14px;
  background: #eff6ff;
  border: 1px solid #dbeafe;
}

.park-form__plot-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.park-form__plot-image-empty {
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 12px;
}

.park-form__plot-summary {
  min-width: 0;
}

.park-form__plot-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
  font-weight: 600;
  color: #0f172a;
}

.park-form__plot-summary-item {
  color: #475569;
  font-size: 13px;
  line-height: 1.7;
  word-break: break-word;
}

.park-form__plot-fields {
  padding-top: 8px;
}

.park-form__plot-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 4px;
}

.park-form__map {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--el-border-color-light);
  border-radius: 16px;
  background: #fff;
}

.park-form__map :deep(.tianditu-map) {
  height: 100%;
  min-height: 640px;
}

.park-form__unit {
  margin-left: 8px;
  color: #64748b;
  font-size: 13px;
}

.park-form__empty {
  padding: 56px 24px;
  text-align: center;
  color: var(--el-text-color-secondary);
  background: #fff;
  border-radius: 16px;
}

@media (max-width: 1366px) {
  .park-form__workspace {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .park-form__section {
    padding: 14px 12px 6px;
  }

  .park-form__section--plots {
    padding: 0;
  }

  .park-form__workspace {
    padding: 10px;
  }

  .park-form__panel-header,
  .park-form__map-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .park-form__panel-actions {
    width: 100%;
  }

  .park-form__panel-actions .el-button {
    flex: 1;
    min-width: 0;
  }

  .park-form__plot-top {
    grid-template-columns: 1fr;
  }

  .park-form__plot-image {
    width: 100%;
    height: 180px;
  }
}
</style>
