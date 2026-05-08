<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="80px">
      <el-form-item label="园区名称" prop="parkName"><el-input v-model="queryParams.parkName" class="!w-240px" clearable @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="地块名称" prop="plotName"><el-input v-model="queryParams.plotName" class="!w-240px" clearable @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="联系人" prop="contactName"><el-input v-model="queryParams.contactName" class="!w-240px" clearable @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')"><Icon icon="ep:plus" class="mr-5px" />新增</el-button>
      </el-form-item>
      <el-form-item class="ml-auto">
        <el-radio-group v-model="viewMode" size="default">
          <el-radio-button label="table">列表视图</el-radio-button>
          <el-radio-button label="card">卡片视图</el-radio-button>
        </el-radio-group>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap v-if="viewMode === 'table'">
    <el-table v-loading="loading" :data="list" stripe row-key="id">
      <el-table-column type="expand">
        <template #default="scope">
          <div class="plot-table__toolbar">
            <span class="plot-table__title">地块列表</span>
            <el-button size="small" type="primary" plain @click="openPlotCreate(scope.row.id)">新增地块</el-button>
          </div>
          <el-table :data="scope.row.plotList || []" border>
            <el-table-column label="图片" width="90">
              <template #default="{ row }">
                <el-image
                  v-if="row.imageUrl"
                  :src="row.imageUrl"
                  fit="cover"
                  style="width: 56px; height: 56px; border-radius: 10px"
                />
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="地块名称" prop="plotName" min-width="160" />
            <el-table-column label="地块类型" prop="plotType" min-width="120" />
            <el-table-column label="面积(亩)" prop="area" width="120" />
            <el-table-column label="经度" prop="longitude" min-width="120" />
            <el-table-column label="纬度" prop="latitude" min-width="120" />
            <el-table-column label="区域坐标" prop="coordinates" min-width="220" show-overflow-tooltip />
            <el-table-column label="区域围栏" prop="areaPolygon" min-width="220" />
            <el-table-column label="备注" prop="remark" min-width="180" />
            <el-table-column label="操作" fixed="right" width="180">
              <template #default="{ row, $index }">
                <el-button link type="primary" @click="openPlotEdit(scope.row.id, $index)">编辑地块</el-button>
                <el-button link type="danger" @click="handleDeletePlot(scope.row.id, $index, row.plotName)">删除地块</el-button>
              </template>
            </el-table-column>
          </el-table>
        </template>
      </el-table-column>
      <el-table-column label="基地图片" width="110">
        <template #default="scope">
          <el-image
            v-if="scope.row.imageUrl"
            :src="scope.row.imageUrl"
            fit="cover"
            style="width: 56px; height: 56px; border-radius: 10px"
            preview-teleported
            :preview-src-list="[scope.row.imageUrl]"
          />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="园区名称" prop="parkName" min-width="160" />
      <el-table-column label="地址名称" prop="address" min-width="180" />
      <el-table-column label="联系人" prop="contactName" min-width="120" />
      <el-table-column label="联系电话" prop="contactPhone" min-width="140" />
      <el-table-column label="创建时间" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" fixed="right" width="220">
        <template #default="scope">
          <el-button link type="primary" @click="openPlotView(scope.row.id)">查看地块</el-button>
          <el-button link type="primary" @click="openForm('view', scope.row.id)">详情</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
  </ContentWrap>

  <ContentWrap v-else class="park-page">
    <div class="park-page__header">
      <div>
        <div class="park-page__title">{{ cardScene === 'park' ? '基地卡片视图' : '地块卡片视图' }}</div>
        <div class="park-page__subtitle">
          {{ cardScene === 'park' ? '左侧切换基地卡片，右侧地图展示基地围栏与所属地块。' : `当前基地：${selectedParkDetail?.parkName || '-'}，左侧展示其全部地块。` }}
        </div>
      </div>
      <div class="park-page__actions">
        <el-button v-if="fromBigscreen" type="primary" plain @click="goToBigscreen">
          <Icon icon="ep:monitor" class="mr-5px" />返回驾驶舱
        </el-button>
        <el-button v-if="cardScene === 'plot'" @click="backToParkCards">返回基地卡片</el-button>
        <el-button v-if="cardScene === 'park' && selectedParkDetail" type="primary" @click="startDrawPark">绘制基地围栏</el-button>
        <el-button v-if="cardScene === 'plot' && selectedParkDetail" type="primary" plain @click="openPlotCreate(selectedParkDetail.id)">新增地块</el-button>
        <el-button v-if="cardScene === 'plot' && currentPlot" type="primary" @click="startDrawPlot(selectedPlotIndex)">绘制当前地块</el-button>
      </div>
    </div>

    <div class="park-page__body">
      <div class="park-page__left">
        <div v-if="cardScene === 'park'" class="park-cards">
          <div
            v-for="item in list"
            :key="item.id"
            class="park-card"
            :class="{ 'is-active': item.id === selectedParkId }"
            @click="selectPark(item.id!)"
          >
            <div class="park-card__body">
              <div class="park-card__cover">
                <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.parkName" />
                <div v-else class="park-card__cover-empty">暂无图片</div>
              </div>
              <div class="park-card__content">
                <div class="park-card__title">{{ item.parkName }}</div>
                <div class="park-card__meta">类型：{{ item.parkType || '-' }}</div>
                <div class="park-card__meta">经营主体：{{ item.businessEntity || '-' }}</div>
                <div class="park-card__meta">经纬度：{{ formatLngLat(item.longitude, item.latitude) }}</div>
                <div class="park-card__meta">海拔：{{ item.altitude ?? '-' }} 米</div>
                <div class="park-card__meta">面积：{{ item.area || 0 }} 亩</div>
                <div class="park-card__meta">地址：{{ item.address || '-' }}</div>
                <div class="park-card__meta">简介：{{ item.remark || '-' }}</div>
              </div>
            </div>
            <div class="park-card__footer">
              <el-button size="small" @click.stop="startDrawPark(item.id)">绘制围栏</el-button>
              <el-button size="small" @click.stop="openPlotView(item.id)">查看地块</el-button>
              <el-button size="small" @click.stop="openForm('update', item.id)">编辑</el-button>
              <el-button size="small" @click.stop="openForm('view', item.id)">详情</el-button>
              <el-button size="small" type="danger" @click.stop="handleDelete(item.id)">删除</el-button>
            </div>
          </div>
        </div>

        <div v-else class="park-cards">
          <div
            v-for="(item, index) in selectedParkDetail?.plotList || []"
            :key="item.id || index"
            class="park-card"
            :class="{ 'is-active': index === selectedPlotIndex }"
            @click="selectedPlotIndex = index"
          >
            <div class="park-card__body">
              <div class="park-card__cover">
                <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.plotName || `地块${index + 1}`" />
                <div v-else class="park-card__cover-empty">暂无图片</div>
              </div>
              <div class="park-card__content">
                <div class="park-card__title">{{ item.plotName || `地块${index + 1}` }}</div>
                <div class="park-card__meta">类型：{{ item.plotType || '-' }}</div>
                <div class="park-card__meta">品类/品种：{{ [item.categoryName, item.varietyName].filter(Boolean).join(' / ') || '-' }}</div>
                <div class="park-card__meta">面积：{{ item.area || 0 }} 亩</div>
                <div class="park-card__meta">经纬度：{{ formatLngLat(item.longitude, item.latitude) }}</div>
                <div class="park-card__meta">坐标串：{{ item.coordinates || '-' }}</div>
                <div class="park-card__meta">围栏状态：{{ item.areaPolygon ? '已绘制' : '未绘制' }}</div>
              </div>
            </div>
            <div class="park-card__footer">
              <el-button size="small" @click.stop="startDrawPlot(index)">绘制围栏</el-button>
              <el-button size="small" @click.stop="openPlotEdit(selectedParkDetail?.id, index)">编辑地块</el-button>
              <el-button size="small" type="danger" @click.stop="handleDeletePlot(selectedParkDetail?.id, index, item.plotName)">删除地块</el-button>
            </div>
          </div>
        </div>
      </div>

      <div class="park-page__right">
        <TianDiTuMap
          ref="mapRef"
          :features="mapFeatures"
          :active-id="activeMapFeatureId"
          :marker="mapMarker"
          :status-text="mapStatusText"
          @draw-complete="handleMapDrawComplete"
        />
      </div>
    </div>
  </ContentWrap>

  <ParkForm ref="formRef" @success="handleFormSuccess" />
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { dateFormatter } from '@/utils/formatTime'
import { SmartIotParkApi, SmartIotParkVO } from '@/api/smartiot/park'
import ParkForm from './ParkForm.vue'
import TianDiTuMap from './TianDiTuMap.vue'
import {
  arePointsInsidePolygon,
  buildParkMapMeta,
  calculatePolygonAreaMu,
  getElevationByLngLat,
  parseParkMapMeta,
  parsePolygonString
} from './parkMap'

defineOptions({ name: 'SmartIotPark' })

const { t } = useI18n()
const message = useMessage()
const route = useRoute()
const router = useRouter()
const loading = ref(false)
const list = ref<SmartIotParkVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const formRef = ref()
const mapRef = ref()
const queryParams = reactive({ pageNo: 1, pageSize: 10, parkName: '', plotName: '', contactName: '' })
const viewMode = ref<'table' | 'card'>('table')
const cardScene = ref<'park' | 'plot'>('park')
const selectedParkId = ref<number>()
const selectedPlotIndex = ref(0)
const detailCache = reactive<Record<number, SmartIotParkVO>>({})
const savingFence = ref(false)

const selectedParkDetail = computed(() => (selectedParkId.value ? detailCache[selectedParkId.value] : undefined))
const currentPlot = computed(() => selectedParkDetail.value?.plotList?.[selectedPlotIndex.value])
const fromBigscreen = computed(
  () => route.query.fromBigscreen === '1' || route.query.fromBigscreen === 'true'
)
const goToBigscreen = () => {
  if (router.hasRoute('MesScreenBigscreen')) {
    router.push({ name: 'MesScreenBigscreen' })
  } else {
    router.push({ path: '/bigscreen/index' })
  }
}
const getRouteQueryText = (value: unknown) => {
  if (Array.isArray(value)) {
    return String(value[0] || '').trim()
  }
  return value === undefined || value === null ? '' : String(value).trim()
}

const normalizeText = (value?: string) => (value || '').trim()

const findPlotIndexByName = (park: SmartIotParkVO, plotName: string) => {
  const exactIndex = (park.plotList || []).findIndex((item) => normalizeText(item.plotName) === plotName)
  if (exactIndex > -1) {
    return exactIndex
  }
  return (park.plotList || []).findIndex((item) => normalizeText(item.plotName).includes(plotName))
}

const focusRouteTarget = async () => {
  const parkName = getRouteQueryText(route.query.parkName)
  const plotName = getRouteQueryText(route.query.plotName)
  if (!parkName) {
    return
  }
  const park =
    list.value.find((item) => normalizeText(item.parkName) === parkName) ||
    list.value.find((item) => normalizeText(item.parkName).includes(parkName))
  if (!park?.id) {
    return
  }
  await selectPark(park.id)
  if (getRouteQueryText(route.query.cardScene) === 'plot') {
    cardScene.value = 'plot'
    if (plotName) {
      const plotIndex = findPlotIndexByName(detailCache[park.id], plotName)
      if (plotIndex > -1) {
        selectedPlotIndex.value = plotIndex
      }
    }
  }
}

const syncStateFromRoute = async () => {
  const viewModeQuery = getRouteQueryText(route.query.viewMode)
  const cardSceneQuery = getRouteQueryText(route.query.cardScene)
  const parkName = getRouteQueryText(route.query.parkName)
  const plotName = getRouteQueryText(route.query.plotName)
  if (viewModeQuery === 'card') {
    viewMode.value = 'card'
  }
  if (cardSceneQuery === 'plot') {
    cardScene.value = 'plot'
  }
  const needRefreshByQuery =
    normalizeText(queryParams.parkName) !== parkName || normalizeText(queryParams.plotName) !== plotName
  if (parkName || plotName) {
    queryParams.parkName = parkName
    queryParams.plotName = plotName
    queryParams.pageNo = 1
    if (needRefreshByQuery) {
      await getList()
      return
    }
    await focusRouteTarget()
    return
  }
  /**
   * 路由未携带 parkName/plotName：与路由同步筛选条件（清空从驾驶舱等带入的 query）并拉列表。
   * 原先仅 onMounted 在无 query 时调 getList，与 watch immediate 竞态时可能从未请求接口，表格一直「暂无数据」。
   */
  queryParams.parkName = parkName
  queryParams.plotName = plotName
  queryParams.pageNo = 1
  await getList()
}

const ensureSelectedParkForCardView = async () => {
  if (viewMode.value !== 'card' || !list.value.length) {
    return
  }
  if (selectedParkId.value) {
    if (!detailCache[selectedParkId.value]) {
      await ensureParkDetail(selectedParkId.value)
    }
    return
  }
  await selectPark(list.value[0].id)
}

const mapFeatures = computed(() => {
  if (!list.value.length) {
    return []
  }
  if (cardScene.value === 'park') {
    const features: Array<{ id: string; name: string; polygon?: string; color?: string }> = []
    list.value.forEach((item) => {
      const meta = parseParkMapMeta(item.mapAddress)
      if (meta.parkPolygon) {
        features.push({
          id: `park-${item.id}`,
          name: item.parkName,
          polygon: meta.parkPolygon,
          color: '#2563eb',
          fillColor: '#93c5fd',
          labelColor: '#1d4ed8',
          type: 'park'
        })
      }
    })
    return features
  }
  if (!selectedParkDetail.value) {
    return []
  }
  const meta = parseParkMapMeta(selectedParkDetail.value.mapAddress)
  const features: Array<{ id: string; name: string; polygon?: string; color?: string }> = []
  if (meta.parkPolygon) {
    features.push({
      id: `park-${selectedParkDetail.value.id}`,
      name: selectedParkDetail.value.parkName,
      polygon: meta.parkPolygon,
      color: '#2563eb',
      fillColor: '#93c5fd',
      labelColor: '#1d4ed8',
      type: 'park'
    })
  }
  return features.concat(
    (selectedParkDetail.value.plotList || [])
      .map((item, index) => ({
        id: `plot-${index}`,
        name: item.plotName || `地块${index + 1}`,
        polygon: item.areaPolygon,
        color: '#f97316',
        fillColor: '#fdba74',
        labelColor: '#c2410c',
        type: 'plot'
      }))
      .filter((item) => item.polygon)
  )
})

const activeMapFeatureId = computed(() => {
  if (cardScene.value === 'plot') {
    return `plot-${selectedPlotIndex.value}`
  }
  return selectedParkId.value ? `park-${selectedParkId.value}` : null
})
const mapMarker = computed(() => {
  if (!selectedParkDetail.value) {
    return null
  }
  const meta = parseParkMapMeta(selectedParkDetail.value.mapAddress)
  return {
    longitude: Number(selectedParkDetail.value.longitude || meta.centerLng || 0) || undefined,
    latitude: Number(selectedParkDetail.value.latitude || meta.centerLat || 0) || undefined,
    name: selectedParkDetail.value.parkName
  }
})
const mapStatusText = computed(() => {
  if (!selectedParkDetail.value) {
    return '请选择左侧卡片查看地图'
  }
  if (cardScene.value === 'plot') {
    return `当前聚焦：${currentPlot.value?.plotName || `地块${selectedPlotIndex.value + 1}`}`
  }
  return `当前聚焦：${selectedParkDetail.value.parkName}`
})

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotParkApi.getPage(queryParams)
    list.value = data?.list ?? []
    total.value = data?.total ?? 0
    if (!selectedParkId.value && data.list?.length) {
      await selectPark(data.list[0].id)
    } else if (selectedParkId.value) {
      const exists = data.list.some((item) => item.id === selectedParkId.value)
      if (exists) {
        await ensureParkDetail(selectedParkId.value)
      } else if (data.list?.length) {
        await selectPark(data.list[0].id)
      } else {
        selectedParkId.value = undefined
      }
    }
  } finally {
    loading.value = false
  }
}

const ensureParkDetail = async (id?: number) => {
  if (!id) return
  const detail = await SmartIotParkApi.get(id)
  detailCache[id] = detail
}

const selectPark = async (id?: number) => {
  if (!id) return
  selectedParkId.value = id
  selectedPlotIndex.value = 0
  await ensureParkDetail(id)
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

const openForm = (
  type: 'create' | 'update' | 'view',
  id?: number,
  options?: { plotIndex?: number; addPlot?: boolean; plotOnly?: boolean }
) =>
  formRef.value.open(type, id, options)

const openPlotEdit = (parkId?: number, plotIndex?: number) => {
  if (!parkId || plotIndex === undefined) {
    return
  }
  openForm('update', parkId, { plotIndex, plotOnly: true })
}

const openPlotCreate = (parkId?: number) => {
  if (!parkId) {
    return
  }
  openForm('update', parkId, { addPlot: true, plotOnly: true })
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotParkApi.delete(id)
    message.success(t('common.delSuccess'))
    delete detailCache[id]
    if (selectedParkId.value === id) {
      selectedParkId.value = undefined
    }
    await getList()
  } catch {}
}

const normalizeSubmitPlots = (plotList?: SmartIotParkVO['plotList']) =>
  (plotList || []).map((item) => ({
    ...item,
    id: undefined,
    parkId: undefined
  }))

const handleDeletePlot = async (parkId?: number, plotIndex?: number, plotName?: string) => {
  if (!parkId || plotIndex === undefined) {
    return
  }
  try {
    await message.delConfirm(`确定删除地块“${plotName || `地块${plotIndex + 1}`}”吗？`)
    const detail = await SmartIotParkApi.get(parkId)
    const plotList = [...(detail.plotList || [])]
    plotList.splice(plotIndex, 1)
    await SmartIotParkApi.update({
      ...detail,
      plotList: normalizeSubmitPlots(plotList)
    })
    message.success('地块删除成功')
    await getList()
    if (selectedParkId.value === parkId) {
      await ensureParkDetail(parkId)
      if (cardScene.value === 'plot') {
        selectedPlotIndex.value = Math.max(
          0,
          Math.min(selectedPlotIndex.value, (detailCache[parkId]?.plotList?.length || 1) - 1)
        )
      }
    }
  } catch {}
}

const openPlotView = async (id?: number) => {
  await selectPark(id)
  cardScene.value = 'plot'
  viewMode.value = 'card'
}

const backToParkCards = () => {
  cardScene.value = 'park'
}

const formatLngLat = (longitude?: number, latitude?: number) => {
  if (longitude === undefined || latitude === undefined) {
    return '-'
  }
  return `${Number(longitude).toFixed(6)}, ${Number(latitude).toFixed(6)}`
}

const resolveParkAltitude = (park: SmartIotParkVO, lng?: number, lat?: number) => {
  if (lng === undefined || lat === undefined) {
    return park.altitude
  }
  const plots = park.plotList || []
  const candidates = plots.filter(
    (item) => item.longitude !== undefined && item.latitude !== undefined && item.altitude !== undefined
  )
  if (!candidates.length) {
    return park.altitude
  }
  const nearest = candidates.reduce((prev, item) => {
    const prevDistance =
      Math.pow(Number(prev.longitude) - lng, 2) + Math.pow(Number(prev.latitude) - lat, 2)
    const currentDistance =
      Math.pow(Number(item.longitude) - lng, 2) + Math.pow(Number(item.latitude) - lat, 2)
    return currentDistance < prevDistance ? item : prev
  })
  return nearest.altitude ?? park.altitude
}

const startDrawPark = async (id?: number) => {
  if (id) {
    await selectPark(id)
  }
  if (!selectedParkDetail.value) {
    return
  }
  cardScene.value = 'park'
  viewMode.value = 'card'
  const meta = parseParkMapMeta(selectedParkDetail.value.mapAddress)
  mapRef.value?.startDrawing(
    { type: 'park', id: selectedParkDetail.value.id, name: selectedParkDetail.value.parkName },
    meta.parkPolygon
  )
}

const startDrawPlot = async (index: number) => {
  if (!selectedParkDetail.value) {
    return
  }
  const meta = parseParkMapMeta(selectedParkDetail.value.mapAddress)
  if (!meta.parkPolygon) {
    message.warning('请先绘制并保存基地围栏，再绘制地块围栏')
    return
  }
  cardScene.value = 'plot'
  viewMode.value = 'card'
  selectedPlotIndex.value = index
  const plot = selectedParkDetail.value.plotList?.[index]
  mapRef.value?.startDrawing(
    { type: 'plot', id: plot?.id || index, name: plot?.plotName || `地块${index + 1}` },
    plot?.areaPolygon
  )
}

const persistSelectedPark = async () => {
  if (!selectedParkDetail.value?.id) {
    return
  }
  savingFence.value = true
  try {
    await SmartIotParkApi.update(selectedParkDetail.value)
    const rowIndex = list.value.findIndex((item) => item.id === selectedParkDetail.value?.id)
    if (rowIndex > -1) {
      list.value[rowIndex] = {
        ...list.value[rowIndex],
        ...selectedParkDetail.value
      }
    }
    message.success('围栏已保存')
  } finally {
    savingFence.value = false
  }
}

const handleMapDrawComplete = async (payload: {
  context: { type: 'park' | 'plot'; id?: string | number }
  polygon: string
  coordinates: string
  center?: { lng: number; lat: number }
}) => {
  if (!selectedParkDetail.value) {
    return
  }
  const elevation = await getElevationByLngLat(payload.center?.lng, payload.center?.lat)
  if (payload.context.type === 'park') {
    const meta = parseParkMapMeta(selectedParkDetail.value.mapAddress)
    const parkPolygon = parsePolygonString(payload.polygon)
    selectedParkDetail.value.mapAddress = buildParkMapMeta({
      ...meta,
      parkPolygon: payload.polygon,
      centerLng: payload.center?.lng || meta.centerLng,
      centerLat: payload.center?.lat || meta.centerLat
    })
    selectedParkDetail.value.area = calculatePolygonAreaMu(parkPolygon)
    if (payload.center) {
      selectedParkDetail.value.longitude = payload.center.lng
      selectedParkDetail.value.latitude = payload.center.lat
      selectedParkDetail.value.altitude =
        elevation ??
        resolveParkAltitude(selectedParkDetail.value, payload.center.lng, payload.center.lat)
    }
    await persistSelectedPark()
    return
  }
  const plotIndex = selectedParkDetail.value.plotList?.findIndex(
    (item, idx) => (item.id || idx) === payload.context.id
  )
  if (plotIndex === undefined || plotIndex < 0) {
    return
  }
  const plot = selectedParkDetail.value.plotList?.[plotIndex]
  if (!plot) {
    return
  }
  const parkPolygon = parsePolygonString(parseParkMapMeta(selectedParkDetail.value.mapAddress).parkPolygon)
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
  selectedPlotIndex.value = plotIndex
  await persistSelectedPark()
}

const handleFormSuccess = async () => {
  await getList()
  if (selectedParkId.value) {
    await ensureParkDetail(selectedParkId.value)
  }
}

watch(viewMode, async (value) => {
  if (value === 'card') {
    cardScene.value = 'park'
    await ensureSelectedParkForCardView()
  }
})

watch(
  () => list.value.length,
  async () => {
    await ensureSelectedParkForCardView()
  }
)

watch(
  () => [route.query.viewMode, route.query.cardScene, route.query.parkName, route.query.plotName],
  async () => {
    await syncStateFromRoute()
  },
  { immediate: true }
)
</script>

<style scoped>
.plot-table__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.plot-table__title {
  color: #334155;
  font-size: 14px;
  font-weight: 600;
}

.park-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.park-page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.park-page__title {
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
}

.park-page__subtitle {
  margin-top: 6px;
  color: var(--el-text-color-secondary);
  font-size: 13px;
}

.park-page__actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.park-page__body {
  display: grid;
  grid-template-columns: minmax(280px, 0.48fr) minmax(700px, 1.52fr);
  gap: 16px;
  height: calc(100vh - 250px);
  min-height: 680px;
  overflow: hidden;
}

.park-page__left,
.park-page__right {
  min-height: 100%;
}

.park-page__left {
  overflow: hidden;
}

.park-cards {
  display: flex;
  height: 100%;
  flex-direction: column;
  gap: 14px;
  overflow-y: auto;
  overflow-x: hidden;
  padding-top: 10px;
  padding-right: 4px;
  scrollbar-width: none;
  scrollbar-color: transparent transparent;
}

.park-cards:hover {
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.75) transparent;
}

.park-cards::-webkit-scrollbar {
  width: 0;
}

.park-cards:hover::-webkit-scrollbar {
  width: 6px;
}

.park-cards::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 999px;
}

.park-cards::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 999px;
  transition: background 0.2s ease;
}

.park-cards:hover::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.78);
}

.park-cards:hover::-webkit-scrollbar-thumb:hover {
  background: rgba(100, 116, 139, 0.88);
}

.park-card {
  border: 1px solid #dbeafe;
  border-radius: 18px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
  padding: 22px 18px 20px;
  box-shadow: 0 16px 32px rgba(15, 23, 42, 0.06);
  cursor: pointer;
  transition: all 0.2s ease;
}

.park-card:hover,
.park-card.is-active {
  border-color: #60a5fa;
  box-shadow: 0 18px 34px rgba(37, 99, 235, 0.14);
  transform: translateY(-2px);
}

.park-card__cover {
  display: flex;
  height: 224px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 14px;
  background: #eff6ff;
  border: 1px solid #dbeafe;
}

.park-card__body {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
  align-items: stretch;
}

.park-card__content {
  min-width: 0;
}

.park-card__cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.park-card__cover-empty {
  color: #94a3b8;
  font-size: 13px;
}

.park-card__title {
  margin-bottom: 10px;
  font-size: 17px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.4;
  word-break: break-word;
}

.park-card__meta {
  color: #475569;
  font-size: 13px;
  line-height: 1.75;
  word-break: break-word;
}

.park-card__footer {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px dashed #cbd5e1;
}

.park-page__right {
  overflow: hidden;
  border-radius: 18px;
  position: sticky;
  top: 0;
  align-self: start;
  height: 100%;
}

@media (max-width: 1280px) {
  .park-page__body {
    grid-template-columns: 1fr;
    height: auto;
    overflow: visible;
  }

  .park-page__left {
    max-height: 420px;
    overflow: hidden;
  }

  .park-page__right {
    position: static;
    height: 680px;
  }
}

@media (max-width: 768px) {
  .park-page__header {
    align-items: flex-start;
    flex-direction: column;
  }

  .park-page__actions {
    width: 100%;
  }

  .park-page__actions .el-button {
    flex: 1;
    min-width: 0;
  }

  .park-card {
    padding: 14px 14px 12px;
  }

  .park-card__body {
    grid-template-columns: 1fr;
  }

  .park-card__cover {
    height: 180px;
  }

  .park-card__footer .el-button {
    flex: 1 1 calc(50% - 8px);
    min-width: 0;
  }
}
</style>
