<template>
  <Dialog v-model="dialogVisible" title="选择设备所属地块" width="min(1360px, 94vw)">
    <div v-loading="dialogLoading" class="plot-select-dialog">
      <div class="plot-select-dialog__header">
        <div>
          <div class="plot-select-dialog__title">选择基地与地块</div>
          <div class="plot-select-dialog__subtitle">选择后会自动回填“设备所属地块”，并为地图选点提供围栏范围。</div>
        </div>
        <div class="plot-select-dialog__summary">
          <span>已选基地：{{ selectedParkDetail?.parkName || '-' }}</span>
          <span>已选地块：{{ selectedPlot?.plotName || '-' }}</span>
        </div>
      </div>

      <div class="plot-select-dialog__body">
        <section class="plot-select-dialog__panel">
          <div class="plot-select-dialog__panel-head">
            <div>
              <div class="plot-select-dialog__panel-title">基地列表</div>
              <div class="plot-select-dialog__panel-tip">先选择基地，再进入对应地块。</div>
            </div>
          </div>

          <div class="plot-select-dialog__cards">
            <div
              v-for="item in parkList"
              :key="item.id"
              class="plot-select-card"
              :class="{ 'is-active': item.id === selectedParkId }"
              @click="handleParkCardClick(item.id)"
            >
              <div class="plot-select-card__body">
                <div class="plot-select-card__cover">
                  <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.parkName" />
                  <div v-else class="plot-select-card__cover-empty">暂无图片</div>
                </div>
                <div class="plot-select-card__content">
                  <div class="plot-select-card__title">{{ item.parkName }}</div>
                  <div class="plot-select-card__meta">类型：{{ item.parkType || '-' }}</div>
                  <div class="plot-select-card__meta">经营主体：{{ item.businessEntity || '-' }}</div>
                  <div class="plot-select-card__meta">面积：{{ item.area || 0 }} 亩</div>
                  <div class="plot-select-card__meta">地址：{{ item.address || '-' }}</div>
                </div>
              </div>
              <div class="plot-select-card__footer">
                <el-button size="small" type="primary" @click.stop="viewPlots(item.id)">查看地块</el-button>
              </div>
            </div>
          </div>
        </section>

        <section class="plot-select-dialog__panel">
          <div class="plot-select-dialog__panel-head">
            <div>
              <div class="plot-select-dialog__panel-title">地块列表</div>
              <div class="plot-select-dialog__panel-tip">
                {{ selectedParkDetail ? `当前基地：${selectedParkDetail.parkName}` : '请先从左侧选择基地。' }}
              </div>
            </div>
            <el-button v-if="selectedPlot" type="primary" @click="handleConfirm">确定选择</el-button>
          </div>

          <div v-if="!selectedParkDetail" class="plot-select-dialog__empty">先从左侧选择一个基地吧。</div>
          <div v-else-if="!(selectedParkDetail.plotList || []).length" class="plot-select-dialog__empty">
            当前基地暂无地块信息。
          </div>
          <div v-else class="plot-select-dialog__cards">
            <div
              v-for="(item, index) in selectedParkDetail.plotList || []"
              :key="item.id || index"
              class="plot-select-card"
              :class="{ 'is-active': index === selectedPlotIndex }"
              @click="selectedPlotIndex = index"
            >
              <div class="plot-select-card__body">
                <div class="plot-select-card__cover">
                  <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.plotName || `地块${index + 1}`" />
                  <div v-else class="plot-select-card__cover-empty">暂无图片</div>
                </div>
                <div class="plot-select-card__content">
                  <div class="plot-select-card__title">{{ item.plotName || `地块${index + 1}` }}</div>
                  <div class="plot-select-card__meta">类型：{{ item.plotType || '-' }}</div>
                  <div class="plot-select-card__meta">面积：{{ item.area || 0 }} 亩</div>
                  <div class="plot-select-card__meta">经纬度：{{ formatLngLat(item.longitude, item.latitude) }}</div>
                  <div class="plot-select-card__meta">联系人：{{ item.contactName || '-' }}</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :disabled="!selectedPlot" @click="handleConfirm">确定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { SmartIotParkApi, SmartIotParkVO } from '@/api/smartiot/park'

defineOptions({ name: 'DevicePlotSelectDialog' })

const dialogVisible = ref(false)
const dialogLoading = ref(false)
const parkList = ref<SmartIotParkVO[]>([])
const selectedParkId = ref<number>()
const selectedPlotIndex = ref(-1)
const detailCache = reactive<Record<number, SmartIotParkVO>>({})

const emit = defineEmits<{
  (
    e: 'confirm',
    payload: {
      parkId?: number
      parkName?: string
      plotId?: number
      plotName?: string
      displayName: string
    }
  ): void
}>()

const selectedParkDetail = computed(() =>
  selectedParkId.value ? detailCache[selectedParkId.value] : undefined
)
const selectedPlot = computed(() =>
  selectedPlotIndex.value > -1 ? selectedParkDetail.value?.plotList?.[selectedPlotIndex.value] : undefined
)

const formatLngLat = (longitude?: number, latitude?: number) => {
  if (longitude === undefined || latitude === undefined) {
    return '-'
  }
  return `${Number(longitude).toFixed(6)}, ${Number(latitude).toFixed(6)}`
}

const loadParkList = async () => {
  const data = await SmartIotParkApi.getPage({
    pageNo: 1,
    pageSize: 200,
    parkName: '',
    plotName: '',
    contactName: ''
  })
  parkList.value = data.list || []
}

const ensureParkDetail = async (id?: number) => {
  if (!id) {
    return
  }
  if (!detailCache[id]) {
    detailCache[id] = await SmartIotParkApi.get(id)
  }
}

const selectPark = (id?: number) => {
  if (!id) {
    return
  }
  selectedParkId.value = id
  selectedPlotIndex.value = -1
}

const handleParkCardClick = async (id?: number) => {
  if (!id) {
    return
  }
  selectPark(id)
  await ensureParkDetail(id)
  selectedPlotIndex.value = detailCache[id]?.plotList?.length ? 0 : -1
}

const viewPlots = async (id?: number) => {
  if (!id) {
    return
  }
  await handleParkCardClick(id)
}

const open = async (payload?: { parkId?: number; plotId?: number }) => {
  dialogVisible.value = true
  dialogLoading.value = true
  selectedParkId.value = payload?.parkId
  selectedPlotIndex.value = -1
  Object.keys(detailCache).forEach((key) => delete detailCache[Number(key)])
  try {
    await loadParkList()
    if (selectedParkId.value) {
      await ensureParkDetail(selectedParkId.value)
    } else if (parkList.value.length) {
      selectedParkId.value = parkList.value[0].id
      await ensureParkDetail(selectedParkId.value)
    }
    if (payload?.plotId && selectedParkDetail.value?.plotList?.length) {
      const index = selectedParkDetail.value.plotList.findIndex((item) => item.id === payload.plotId)
      selectedPlotIndex.value = index > -1 ? index : 0
    } else {
      selectedPlotIndex.value = selectedParkDetail.value?.plotList?.length ? 0 : -1
    }
  } finally {
    dialogLoading.value = false
  }
}

const handleConfirm = () => {
  if (!selectedParkDetail.value || !selectedPlot.value) {
    return
  }
  emit('confirm', {
    parkId: selectedParkDetail.value.id,
    parkName: selectedParkDetail.value.parkName,
    plotId: selectedPlot.value.id,
    plotName: selectedPlot.value.plotName,
    displayName: `${selectedParkDetail.value.parkName || ''}-${selectedPlot.value.plotName || ''}`.replace(
      /^-|-$|--/g,
      ''
    )
  })
  dialogVisible.value = false
}

defineExpose({ open })
</script>

<style scoped>
.plot-select-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.plot-select-dialog__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.plot-select-dialog__title {
  font-size: 18px;
  font-weight: 600;
  color: #1e3a8a;
}

.plot-select-dialog__subtitle,
.plot-select-dialog__panel-tip,
.plot-select-dialog__summary {
  color: #64748b;
  font-size: 13px;
}

.plot-select-dialog__summary {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.plot-select-dialog__body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.plot-select-dialog__panel {
  min-width: 0;
  border: 1px solid #dbeafe;
  border-radius: 16px;
  background: linear-gradient(180deg, #f8fbff 0%, #ffffff 100%);
  padding: 16px;
}

.plot-select-dialog__panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.plot-select-dialog__panel-title {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
}

.plot-select-dialog__cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 520px;
  overflow: auto;
  padding-right: 4px;
  scrollbar-width: none;
  scrollbar-color: transparent transparent;
}

.plot-select-dialog__cards:hover {
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.72) transparent;
}

.plot-select-dialog__cards::-webkit-scrollbar {
  width: 0;
  height: 0;
}

.plot-select-dialog__cards:hover::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.plot-select-dialog__cards::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 999px;
}

.plot-select-dialog__cards::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 999px;
  transition: background 0.2s ease;
}

.plot-select-dialog__cards:hover::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.72);
}

.plot-select-dialog__cards:hover::-webkit-scrollbar-thumb:hover {
  background: rgba(100, 116, 139, 0.92);
}

.plot-select-dialog__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 180px;
  color: #94a3b8;
  border: 1px dashed #cbd5e1;
  border-radius: 14px;
  background: rgba(248, 250, 252, 0.8);
}

.plot-select-card {
  border: 1px solid #dbeafe;
  border-radius: 14px;
  padding: 14px;
  background: #fff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.plot-select-card:hover,
.plot-select-card.is-active {
  border-color: #2563eb;
  box-shadow: 0 10px 24px rgba(37, 99, 235, 0.12);
}

.plot-select-card__body {
  display: flex;
  gap: 14px;
}

.plot-select-card__cover {
  width: 92px;
  height: 92px;
  border-radius: 12px;
  overflow: hidden;
  flex-shrink: 0;
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
}

.plot-select-card__cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.plot-select-card__cover-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #64748b;
  font-size: 12px;
}

.plot-select-card__content {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.plot-select-card__title {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
}

.plot-select-card__meta {
  color: #475569;
  font-size: 13px;
  line-height: 1.5;
  word-break: break-all;
}

.plot-select-card__footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}

@media (max-width: 1024px) {
  .plot-select-dialog__body {
    grid-template-columns: 1fr;
  }
}
</style>
