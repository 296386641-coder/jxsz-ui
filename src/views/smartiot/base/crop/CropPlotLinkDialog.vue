<template>
  <Dialog v-model="dialogVisible" title="关联地块" width="min(1480px, 96vw)">
    <div v-loading="dialogLoading" class="link-dialog">
      <div class="link-dialog__header">
        <div>
          <div class="link-dialog__title">选择基地与地块</div>
          <div class="link-dialog__subtitle">
            当前作物：{{ currentCrop?.categoryName || '-' }} / {{ currentCrop?.varietyName || '-' }}
          </div>
        </div>
        <div class="link-dialog__summary">
          <span>已选基地：{{ selectedParkDetail?.parkName || '-' }}</span>
          <span>已选地块：{{ selectedPlot?.plotName || '-' }}</span>
        </div>
      </div>

      <div class="link-dialog__body">
        <section class="link-dialog__panel">
          <div class="link-dialog__panel-head">
            <div>
              <div class="link-dialog__panel-title">基地卡片</div>
              <div class="link-dialog__panel-tip">选中基地后，点击查看地块进入地块选择。</div>
            </div>
          </div>

          <div class="link-dialog__cards">
            <div
              v-for="item in parkList"
              :key="item.id"
              class="link-card"
              :class="{ 'is-active': item.id === selectedParkId }"
              @click="selectPark(item.id)"
            >
              <div class="link-card__body">
                <div class="link-card__cover">
                  <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.parkName" />
                  <div v-else class="link-card__cover-empty">暂无图片</div>
                </div>
                <div class="link-card__content">
                  <div class="link-card__title">{{ item.parkName }}</div>
                  <div class="link-card__meta">类型：{{ item.parkType || '-' }}</div>
                  <div class="link-card__meta">经营主体：{{ item.businessEntity || '-' }}</div>
                  <div class="link-card__meta">面积：{{ item.area || 0 }} 亩</div>
                  <div class="link-card__meta">地址：{{ item.address || '-' }}</div>
                </div>
              </div>
              <div class="link-card__footer">
                <el-button size="small" type="primary" @click.stop="viewPlots(item.id)">查看地块</el-button>
              </div>
            </div>
          </div>
        </section>

        <section class="link-dialog__panel">
          <div class="link-dialog__panel-head">
            <div>
              <div class="link-dialog__panel-title">地块卡片</div>
              <div class="link-dialog__panel-tip">
                {{ selectedParkDetail ? `当前基地：${selectedParkDetail.parkName}` : '请先在左侧选择基地并点击查看地块。' }}
              </div>
            </div>
            <el-button
              v-if="selectedPlot"
              type="primary"
              :loading="submitLoading"
              @click="handleLinkPlot"
            >
              关联该地块
            </el-button>
          </div>

          <div v-if="!selectedParkDetail" class="link-dialog__empty">先从左侧选择一个基地吧。</div>
          <div v-else-if="!(selectedParkDetail.plotList || []).length" class="link-dialog__empty">
            当前基地暂无地块信息。
          </div>
          <div v-else class="link-dialog__cards">
            <div
              v-for="(item, index) in selectedParkDetail.plotList || []"
              :key="item.id || index"
              class="link-card"
              :class="{ 'is-active': index === selectedPlotIndex }"
              @click="selectedPlotIndex = index"
            >
              <div class="link-card__body">
                <div class="link-card__cover">
                  <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.plotName || `地块${index + 1}`" />
                  <div v-else class="link-card__cover-empty">暂无图片</div>
                </div>
                <div class="link-card__content">
                  <div class="link-card__title">{{ item.plotName || `地块${index + 1}` }}</div>
                  <div class="link-card__meta">类型：{{ item.plotType || '-' }}</div>
                  <div class="link-card__meta">品类：{{ item.categoryName || '-' }}</div>
                  <div class="link-card__meta">品种：{{ item.varietyName || '-' }}</div>
                  <div class="link-card__meta">面积：{{ item.area || 0 }} 亩</div>
                  <div class="link-card__meta">经纬度：{{ formatLngLat(item.longitude, item.latitude) }}</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
    <template #footer>
      <el-button @click="dialogVisible = false">关闭</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { SmartIotCropApi, SmartIotCropVO } from '@/api/smartiot/crop'
import { SmartIotParkApi, SmartIotParkVO } from '@/api/smartiot/park'

defineOptions({ name: 'CropPlotLinkDialog' })

const message = useMessage()
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const submitLoading = ref(false)
const currentCrop = ref<SmartIotCropVO>()
const parkList = ref<SmartIotParkVO[]>([])
const selectedParkId = ref<number>()
const selectedPlotIndex = ref(-1)
const detailCache = reactive<Record<number, SmartIotParkVO>>({})
const emit = defineEmits<{
  success: []
}>()

const selectedParkDetail = computed(() =>
  selectedParkId.value ? detailCache[selectedParkId.value] : undefined
)
const selectedPlot = computed(() =>
  selectedPlotIndex.value > -1 ? selectedParkDetail.value?.plotList?.[selectedPlotIndex.value] : undefined
)

const normalizeSubmitPlots = (plotList?: SmartIotParkVO['plotList']) =>
  (plotList || []).map((item) => ({
    ...item,
    id: undefined,
    parkId: undefined
  }))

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
  if (!selectedParkId.value && parkList.value.length) {
    selectedParkId.value = parkList.value[0].id
  }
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

const viewPlots = async (id?: number) => {
  if (!id) {
    return
  }
  selectPark(id)
  await ensureParkDetail(id)
  selectedPlotIndex.value = detailCache[id]?.plotList?.length ? 0 : -1
}

const open = async (cropId: number) => {
  dialogVisible.value = true
  dialogLoading.value = true
  selectedParkId.value = undefined
  selectedPlotIndex.value = -1
  currentCrop.value = undefined
  Object.keys(detailCache).forEach((key) => delete detailCache[Number(key)])
  try {
    currentCrop.value = await SmartIotCropApi.get(cropId)
    await loadParkList()
  } finally {
    dialogLoading.value = false
  }
}

const handleLinkPlot = async () => {
  if (!currentCrop.value?.id || !selectedParkId.value || selectedPlotIndex.value < 0) {
    message.warning('请先选择需要关联的地块')
    return
  }
  const crop = currentCrop.value
  if (!crop.categoryName || !crop.varietyName) {
    message.warning('当前作物缺少品类名称或品种名称，无法完成关联')
    return
  }
  submitLoading.value = true
  try {
    const parkDetail = await SmartIotParkApi.get(selectedParkId.value)
    const plotList = [...(parkDetail.plotList || [])]
    const plot = plotList[selectedPlotIndex.value]
    if (!plot) {
      message.warning('未找到选中的地块，请重新选择')
      return
    }
    plot.categoryName = crop.categoryName
    plot.varietyName = crop.varietyName
    await SmartIotParkApi.update({
      ...parkDetail,
      plotList: normalizeSubmitPlots(plotList)
    })
    await SmartIotCropApi.update({
      ...crop,
      plantingPark: parkDetail.parkName,
      plantingPlot: plot.plotName,
      plantingArea: plot.area
    })
    message.success('地块关联成功')
    dialogVisible.value = false
    emit('success')
  } finally {
    submitLoading.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.link-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.link-dialog__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 4px 4px 0;
}

.link-dialog__title {
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
}

.link-dialog__subtitle,
.link-dialog__summary {
  color: #64748b;
  font-size: 13px;
  line-height: 1.7;
}

.link-dialog__summary {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  text-align: right;
}

.link-dialog__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16px;
}

.link-dialog__panel {
  display: flex;
  min-height: 680px;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #dbeafe;
  border-radius: 18px;
  background: linear-gradient(180deg, #f8fbff 0%, #ffffff 100%);
}

.link-dialog__panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px 14px;
  border-bottom: 1px solid #dbeafe;
}

.link-dialog__panel-title {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
}

.link-dialog__panel-tip {
  margin-top: 6px;
  color: #64748b;
  font-size: 12px;
  line-height: 1.6;
}

.link-dialog__cards {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 14px;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 16px;
  scrollbar-width: none;
  scrollbar-color: transparent transparent;
}

.link-dialog__cards:hover {
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.75) transparent;
}

.link-dialog__cards::-webkit-scrollbar {
  width: 0;
}

.link-dialog__cards:hover::-webkit-scrollbar {
  width: 6px;
}

.link-dialog__cards::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 999px;
}

.link-dialog__cards::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 999px;
  transition: background 0.2s ease;
}

.link-dialog__cards:hover::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.78);
}

.link-dialog__cards:hover::-webkit-scrollbar-thumb:hover {
  background: rgba(100, 116, 139, 0.88);
}

.link-card {
  border: 1px solid #dbeafe;
  border-radius: 16px;
  background: #fff;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.link-card:hover,
.link-card.is-active {
  border-color: #60a5fa;
  box-shadow: 0 14px 28px rgba(37, 99, 235, 0.12);
  transform: translateY(-2px);
}

.link-card__body {
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr);
  gap: 14px;
  align-items: stretch;
}

.link-card__cover {
  height: 132px;
  overflow: hidden;
  border-radius: 14px;
  border: 1px solid #dbeafe;
  background: #eff6ff;
}

.link-card__cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.link-card__cover-empty,
.link-dialog__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
}

.link-card__cover-empty {
  width: 100%;
  height: 100%;
  font-size: 12px;
}

.link-dialog__empty {
  flex: 1;
  min-height: 240px;
  padding: 24px;
  font-size: 14px;
}

.link-card__title {
  margin-bottom: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.5;
}

.link-card__meta {
  color: #475569;
  font-size: 13px;
  line-height: 1.75;
  word-break: break-word;
}

.link-card__footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 14px;
  margin-top: 14px;
  border-top: 1px dashed #cbd5e1;
}

@media (max-width: 1280px) {
  .link-dialog__body {
    grid-template-columns: 1fr;
  }

  .link-dialog__panel {
    min-height: 420px;
  }
}

@media (max-width: 768px) {
  .link-dialog__header,
  .link-dialog__panel-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .link-dialog__summary {
    align-items: flex-start;
    text-align: left;
  }

  .link-card__body {
    grid-template-columns: 1fr;
  }

  .link-card__cover {
    height: 180px;
  }
}
</style>
