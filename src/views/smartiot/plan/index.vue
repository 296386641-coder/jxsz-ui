<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="80px">
      <el-form-item label="计划名称" prop="planName"><el-input v-model="queryParams.planName" class="!w-240px" clearable @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="计划编号" prop="batchNo"><el-input v-model="queryParams.batchNo" class="!w-240px" clearable @keyup.enter="handleQuery" /></el-form-item>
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
    <div class="plan-list-table-scroll">
      <el-table
        v-loading="loading"
        :data="list"
        stripe
        border
        class="plan-list-table"
        style="width: max-content; min-width: 100%"
      >
      <el-table-column label="图片" prop="imageUrl" width="100" align="center">
        <template #default="scope">
          <el-image
            v-if="resolvePlanImage(scope.row)"
            :src="resolvePlanImage(scope.row)"
            fit="cover"
            style="width: 56px; height: 56px; border-radius: 10px"
            preview-teleported
            :preview-src-list="[resolvePlanImage(scope.row)!]"
          />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="计划名称" prop="planName" min-width="140" show-overflow-tooltip />
      <el-table-column label="计划编号" prop="batchNo" min-width="130" show-overflow-tooltip />
      <el-table-column label="品种名称" prop="varietyName" min-width="110" show-overflow-tooltip />
      <el-table-column label="品类名称" prop="categoryName" min-width="110" show-overflow-tooltip />
      <el-table-column label="基地名称" prop="baseName" min-width="140" show-overflow-tooltip />
      <el-table-column label="地块名称" prop="plotName" min-width="130" show-overflow-tooltip />
      <el-table-column label="种植面积(亩)" prop="plantingAreaMu" min-width="120" align="right">
        <template #default="scope">{{ resolvePlantingAreaMuDisplay(scope.row) }}</template>
      </el-table-column>
      <el-table-column label="预计产量(公斤)" prop="expectedYield" min-width="120" align="right" />
      <el-table-column label="预计单价(元/公斤)" prop="expectedUnitPrice" min-width="130" align="right">
        <template #default="scope">{{ resolveExpectedUnitPriceDisplay(scope.row) }}</template>
      </el-table-column>
      <el-table-column label="预计产值(万元)" prop="outputValue" min-width="120" align="right">
        <template #default="scope">{{ formatPlanDecimal(scope.row.outputValue) }}</template>
      </el-table-column>
      <el-table-column label="计划状态" prop="status" min-width="96" align="center">
        <template #default="scope"><el-tag :type="getTag(PLAN_STATUS_OPTIONS, scope.row.status)">{{ getLabel(PLAN_STATUS_OPTIONS, scope.row.status) }}</el-tag></template>
      </el-table-column>
      <el-table-column label="采收状态" prop="harvestStatus" min-width="96" align="center">
        <template #default="scope"><el-tag :type="getTag(PLAN_HARVEST_STATUS_OPTIONS, scope.row.harvestStatus)">{{ getLabel(PLAN_HARVEST_STATUS_OPTIONS, scope.row.harvestStatus) }}</el-tag></template>
      </el-table-column>
      <el-table-column label="开始时间" prop="startTime" width="168">
        <template #default="scope">{{ formatPlanDateCell(scope.row.startTime) }}</template>
      </el-table-column>
      <el-table-column label="结束时间" prop="endTime" width="168">
        <template #default="scope">{{ formatPlanDateCell(scope.row.endTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="136" align="center">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
      </el-table>
    </div>
    <Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
  </ContentWrap>
  <ContentWrap v-else class="plan-page">
    <div class="plan-cards">
      <div v-for="item in list" :key="item.id" class="plan-card">
        <div class="plan-card__body">
          <div class="plan-card__cover">
            <img v-if="resolvePlanImage(item)" :src="resolvePlanImage(item)" :alt="item.planName" />
            <div v-else class="plan-card__cover-empty">暂无图片</div>
          </div>
          <div class="plan-card__content">
            <div class="plan-card__title">{{ item.planName }}</div>
            <div class="plan-card__meta">计划编号：{{ item.batchNo || '-' }}</div>
            <div class="plan-card__meta">基地/地块：{{ item.baseName || '-' }} / {{ item.plotName || '-' }}</div>
            <div class="plan-card__meta">种植面积：{{ formatPlantingAreaLine(item) }}</div>
            <div class="plan-card__meta">品类/品种：{{ item.categoryName || '-' }} / {{ item.varietyName || '-' }}</div>
            <div class="plan-card__meta">预计产量：{{ item.expectedYield ?? 0 }} 公斤</div>
            <div class="plan-card__meta">预计单价：{{ formatExpectedUnitPriceLine(item) }}</div>
            <div class="plan-card__meta">预计产值：{{ formatPlanDecimal(item.outputValue) }} 万元</div>
            <div class="plan-card__meta">开始时间：{{ dateFormatter(undefined, undefined, item.startTime) || '-' }}</div>
            <div class="plan-card__meta">结束时间：{{ dateFormatter(undefined, undefined, item.endTime) || '-' }}</div>
          </div>
        </div>
        <div class="plan-card__footer">
          <el-tag :type="getTag(PLAN_STATUS_OPTIONS, item.status)">{{ getLabel(PLAN_STATUS_OPTIONS, item.status) }}</el-tag>
          <el-tag :type="getTag(PLAN_HARVEST_STATUS_OPTIONS, item.harvestStatus)">{{ getLabel(PLAN_HARVEST_STATUS_OPTIONS, item.harvestStatus) }}</el-tag>
          <div class="plan-card__actions">
            <el-button size="small" @click="openForm('update', item.id)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(item.id)">删除</el-button>
          </div>
        </div>
      </div>
    </div>
    <Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
  </ContentWrap>
  <PlanForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter, formatDate } from '@/utils/formatTime'
import {
  PLAN_HARVEST_STATUS_OPTIONS,
  PLAN_STATUS_OPTIONS,
  SmartIotPlantPlanApi,
  SmartIotPlantPlanVO
} from '@/api/smartiot/plan'
import PlanForm from './PlanForm.vue'
import {
  AgriCropOption,
  AgriPlotOption,
  loadAgriCropOptions,
  loadAgriParkPlotOptions
} from '@/views/smartiot/base/agriRelation'

defineOptions({ name: 'SmartIotPlan' })

const { t } = useI18n()
const message = useMessage()
const loading = ref(false)
const list = ref<SmartIotPlantPlanVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const formRef = ref()
const queryParams = reactive({ pageNo: 1, pageSize: 10, planName: '', batchNo: '' })
const viewMode = ref<'table' | 'card'>('table')
const cropOptions = ref<AgriCropOption[]>([])
/** 与编辑页一致：用于列表在库中无 planting_area_mu 时按基地+地块回显面积 */
const plotOptionsForArea = ref<AgriPlotOption[]>([])

const getLabel = (options: any[], value: number) => options.find((item) => item.value === value)?.label || '-'
const getTag = (options: any[], value: number) => options.find((item) => item.value === value)?.type || 'info'

const formatPlanDecimal = (value?: number | string | null) => {
  if (value === undefined || value === null || value === '') {
    return '-'
  }
  const n = Number(value)
  if (!Number.isFinite(n)) {
    return '-'
  }
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
}

const resolvePlantingAreaMuDisplay = (row: SmartIotPlantPlanVO) => {
  const stored = row.plantingAreaMu
  if (stored !== undefined && stored !== null && stored !== '') {
    const n = Number(stored)
    if (Number.isFinite(n)) {
      return formatPlanDecimal(stored)
    }
  }
  const plot = plotOptionsForArea.value.find(
    (p) => p.parkName === row.baseName && p.plotName === row.plotName
  )
  const raw = plot?.area
  if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
    const n = Number(raw)
    if (Number.isFinite(n) && n >= 0) {
      return formatPlanDecimal(Number(n.toFixed(2)))
    }
  }
  return '-'
}

const formatPlantingAreaLine = (row: SmartIotPlantPlanVO) => {
  const s = resolvePlantingAreaMuDisplay(row)
  return s === '-' ? '-' : `${s} 亩`
}

/** 与 PlanForm 编辑打开逻辑一致：库里有单价则用库；否则用产值(万元)×10000÷产量反算 */
const resolveExpectedUnitPriceDisplay = (row: SmartIotPlantPlanVO) => {
  const stored = row.expectedUnitPrice
  const unitNum = Number(stored)
  if (Number.isFinite(unitNum) && unitNum > 0) {
    return formatPlanDecimal(stored)
  }
  const y = Number(row.expectedYield)
  const ow = Number(row.outputValue)
  if (Number.isFinite(y) && y > 0 && Number.isFinite(ow) && ow >= 0) {
    const derived = Number(((ow * 10000) / y).toFixed(4))
    if (Number.isFinite(derived) && derived >= 0) {
      return formatPlanDecimal(derived)
    }
  }
  return '-'
}

const formatExpectedUnitPriceLine = (row: SmartIotPlantPlanVO) => {
  const s = resolveExpectedUnitPriceDisplay(row)
  return s === '-' ? '-' : `${s} 元/公斤`
}

/** 列表单元格展示时间，避免 formatter 与自定义列混用时列错位 */
const formatPlanDateCell = (value?: string | null) => {
  if (value === undefined || value === null || value === '') {
    return '-'
  }
  return formatDate(value as unknown as Date) || '-'
}
const buildCropKey = (categoryName?: string, varietyName?: string) =>
  `${(categoryName || '').trim()}||${(varietyName || '').trim()}`
const resolvePlanImage = (item: SmartIotPlantPlanVO) => {
  const exactMatch = cropOptions.value.find(
    (crop) => buildCropKey(crop.categoryName, crop.varietyName) === buildCropKey(item.categoryName, item.varietyName)
  )
  if (exactMatch?.imageUrl) {
    return exactMatch.imageUrl
  }
  const looseMatch = cropOptions.value.find(
    (crop) =>
      (crop.categoryName || '').trim() === (item.categoryName || '').trim() ||
      (crop.varietyName || '').trim() === (item.varietyName || '').trim()
  )
  return looseMatch?.imageUrl || item.imageUrl
}

const loadCropOptions = async () => {
  cropOptions.value = await loadAgriCropOptions()
}

const loadPlotOptionsForArea = async () => {
  const { plotOptions } = await loadAgriParkPlotOptions()
  plotOptionsForArea.value = plotOptions
}

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotPlantPlanApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const openForm = (type: string, id?: number) => formRef.value.open(type, id)
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotPlantPlanApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => {
  getList()
  loadCropOptions()
  loadPlotOptionsForArea()
})
</script>

<style scoped>
.plan-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.plan-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.plan-card {
  border: 1px solid #dbeafe;
  border-radius: 18px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
  padding: 18px;
  box-shadow: 0 14px 28px rgba(15, 23, 42, 0.06);
}

.plan-card__body {
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  gap: 14px;
  align-items: stretch;
}

.plan-card__cover {
  height: 112px;
  overflow: hidden;
  border-radius: 14px;
  border: 1px solid #dbeafe;
  background: #eff6ff;
}

.plan-card__cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.plan-card__cover-empty {
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 12px;
}

.plan-card__title {
  margin-bottom: 8px;
  font-size: 17px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.5;
}

.plan-card__meta {
  color: #475569;
  font-size: 13px;
  line-height: 1.75;
  word-break: break-word;
}

.plan-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px dashed #cbd5e1;
}

.plan-card__actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

@media (max-width: 768px) {
  .plan-card__body {
    grid-template-columns: 1fr;
  }

  .plan-card__cover {
    height: 180px;
  }

  .plan-card__actions {
    width: 100%;
    margin-left: 0;
  }

  .plan-card__actions .el-button {
    flex: 1;
  }
}

.plan-list-table-scroll {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
</style>
