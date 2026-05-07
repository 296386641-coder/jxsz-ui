<template>
  <div class="growth-monitoring-page">
    <ContentWrap class="overview-banner">
      <div class="banner-grid">
        <div>
          <div class="banner-eyebrow">Growth Monitoring</div>
          <h2 class="banner-title">长势监测</h2>
          <p class="banner-text">
            基于图像采集、基地地块定位与生长模型对比，持续跟踪山楂从萌芽到采收的全过程长势变化。
          </p>
        </div>
        <div class="summary-grid">
          <div class="summary-card">
            <span>监测记录</span>
            <strong>{{ total }}</strong>
          </div>
          <div class="summary-card">
            <span>异常提示</span>
            <strong>{{ abnormalCount }}</strong>
          </div>
          <div class="summary-card">
            <span>覆盖基地</span>
            <strong>{{ baseCount }}</strong>
          </div>
          <div class="summary-card">
            <span>最新采集</span>
            <strong>{{ latestShootTime }}</strong>
          </div>
        </div>
      </div>
    </ContentWrap>

    <ContentWrap>
      <div class="latest-grid">
        <div v-for="card in latestCards" :key="card.id" class="latest-card">
          <img v-if="card.coverUrl" :src="card.coverUrl" class="latest-image" />
          <div v-else class="latest-empty">暂无图像</div>
          <div class="latest-body">
            <div class="latest-head">
              <strong>{{ card.baseName || '未关联基地' }}</strong>
              <el-tag :type="growthStatusTagType(card.growthStatus)">
                {{ growthStatusText(card.growthStatus) }}
              </el-tag>
            </div>
            <div class="latest-meta">{{ card.blockName || '-' }} / {{ card.varietyName || '-' }}</div>
            <div class="latest-meta">{{ card.growthStage }} / {{ imageTypeText(card.imageType || card.captureMode) }}</div>
            <div class="latest-desc">{{ card.monitorDesc || card.trendDescription || '暂无监测描述' }}</div>
          </div>
        </div>
      </div>
    </ContentWrap>

    <ContentWrap>
      <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="88px">
        <el-form-item label="记录名称" prop="recordName">
          <el-input v-model="queryParams.recordName" class="!w-220px" clearable placeholder="请输入记录名称" @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="基地名称" prop="baseName">
          <el-input v-model="queryParams.baseName" class="!w-220px" clearable placeholder="请输入基地名称" @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="品种名称" prop="varietyName">
          <el-input v-model="queryParams.varietyName" class="!w-220px" clearable placeholder="请输入品种名称" @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="生长期" prop="growthStage">
          <el-select v-model="queryParams.growthStage" class="!w-220px" clearable placeholder="请选择生长期">
            <el-option v-for="item in GROWTH_STAGE_OPTIONS" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态评估" prop="growthStatus">
          <el-select v-model="queryParams.growthStatus" class="!w-220px" clearable placeholder="请选择状态">
            <el-option
              v-for="item in GROWTH_STATUS_GRADE_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button @click="handleQuery"><Icon class="mr-5px" icon="ep:search" />搜索</el-button>
          <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" />重置</el-button>
          <el-button plain type="primary" @click="openForm('create')"><Icon class="mr-5px" icon="ep:plus" />手动上传</el-button>
        </el-form-item>
      </el-form>
    </ContentWrap>

    <ContentWrap>
      <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true">
        <el-table-column label="图像" width="96">
          <template #default="scope">
            <img v-if="coverImage(scope.row)" :src="coverImage(scope.row)!" class="table-cover" />
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="记录名称" prop="recordName" min-width="150" />
        <el-table-column label="基地/地块" min-width="180">
          <template #default="scope">
            <span>{{ scope.row.baseName || '-' }} / {{ scope.row.blockName || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="品种" prop="varietyName" min-width="120" />
        <el-table-column label="生长期" prop="growthStage" width="120" />
        <el-table-column label="图像来源" width="120">
          <template #default="scope">
            {{ imageTypeText(scope.row.imageType || scope.row.captureMode) }}
          </template>
        </el-table-column>
        <el-table-column label="状态评估" width="110">
          <template #default="scope">
            <el-tag :type="growthStatusTagType(scope.row.growthStatus)">
              {{ growthStatusText(scope.row.growthStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="采集时间" prop="shootTime" :formatter="dateFormatter" width="180" />
        <el-table-column label="监测描述" prop="monitorDesc" min-width="240" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
            <el-button link type="primary" @click="openDetail(scope.row)">详情</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <Pagination v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNo" :total="total" @pagination="getList" />
    </ContentWrap>

    <el-drawer v-model="detailVisible" title="图像详情" size="720px">
      <template v-if="currentDetail">
        <div class="detail-gallery">
          <img v-for="(item, index) in imageList(currentDetail)" :key="index" :src="item" class="detail-image" />
        </div>
        <div class="detail-section">
          <div class="detail-row"><strong>基地地块：</strong>{{ currentDetail.baseName || '-' }} / {{ currentDetail.blockName || '-' }}</div>
          <div class="detail-row"><strong>品种：</strong>{{ currentDetail.varietyName || '-' }}</div>
          <div class="detail-row"><strong>生长期：</strong>{{ currentDetail.growthStage }}</div>
          <div class="detail-row"><strong>状态评估：</strong>{{ growthStatusText(currentDetail.growthStatus) }}</div>
          <div class="detail-row"><strong>图像来源：</strong>{{ imageTypeText(currentDetail.imageType || currentDetail.captureMode) }}</div>
          <div class="detail-row"><strong>采集时间：</strong>{{ formatDisplayTime(currentDetail.shootTime) }}</div>
          <div class="detail-row"><strong>监测描述：</strong>{{ currentDetail.monitorDesc || '-' }}</div>
          <div class="detail-row"><strong>模型对比：</strong>{{ currentDetail.compareResult || '-' }}</div>
          <div class="detail-row"><strong>趋势说明：</strong>{{ currentDetail.trendDescription || '-' }}</div>
        </div>
      </template>
    </el-drawer>

    <GrowthImageMonitorForm ref="formRef" @success="getList" />
  </div>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { SmartIotGrowthImageMonitorApi, SmartIotGrowthImageMonitorVO } from '@/api/smartiot/growthmodel/image'
import { GROWTH_CAPTURE_MODE_OPTIONS, GROWTH_STAGE_OPTIONS, GROWTH_STATUS_GRADE_OPTIONS } from '@/api/smartiot/growthmodel/common'
import GrowthImageMonitorForm from './GrowthImageMonitorForm.vue'

defineOptions({ name: 'SmartIotGrowthImageMonitor' })

const { t } = useI18n()
const message = useMessage()
const loading = ref(false)
const list = ref<SmartIotGrowthImageMonitorVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const formRef = ref()
const detailVisible = ref(false)
const currentDetail = ref<SmartIotGrowthImageMonitorVO>()
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  recordName: '',
  baseName: '',
  varietyName: '',
  growthStage: '',
  growthStatus: ''
})

const imageTypeText = (value?: string) =>
  GROWTH_CAPTURE_MODE_OPTIONS.find((item) => item.value === value)?.label || '-'

const growthStatusText = (value?: string) =>
  GROWTH_STATUS_GRADE_OPTIONS.find((item) => item.value === value)?.label || '-'

const growthStatusTagType = (value?: string) =>
  GROWTH_STATUS_GRADE_OPTIONS.find((item) => item.value === value)?.type || 'info'

const normalizeTime = (value?: string | number) => {
  if (value === undefined || value === null || value === '') return undefined
  if (typeof value === 'number' || /^\d+$/.test(String(value))) {
    const numeric = Number(value)
    const timestamp = String(Math.trunc(numeric)).length <= 10 ? numeric * 1000 : numeric
    return new Date(timestamp)
  }
  const parsed = new Date(String(value))
  return Number.isNaN(parsed.getTime()) ? undefined : parsed
}

const formatDisplayTime = (value?: string | number) => {
  const date = normalizeTime(value)
  if (!date) return '-'
  return dateFormatter(date)
}

const imageList = (row: SmartIotGrowthImageMonitorVO) => {
  if (!row.imageUrl) return []
  try {
    const parsed = JSON.parse(row.imageUrl)
    return Array.isArray(parsed) ? parsed.filter(Boolean) : row.imageUrl ? [row.imageUrl] : []
  } catch {
    return row.imageUrl ? [row.imageUrl] : []
  }
}

const coverImage = (row: SmartIotGrowthImageMonitorVO) => imageList(row)[0]

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotGrowthImageMonitorApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const openDetail = (row: SmartIotGrowthImageMonitorVO) => {
  currentDetail.value = row
  detailVisible.value = true
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotGrowthImageMonitorApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

const abnormalCount = computed(
  () => list.value.filter((item) => ['deviation', 'abnormal'].includes(item.growthStatus || '')).length
)

const baseCount = computed(() => new Set(list.value.map((item) => item.baseName).filter(Boolean)).size)

const latestShootTime = computed(() => {
  const latest = [...list.value]
    .filter((item) => item.shootTime)
    .sort((a, b) => {
      const aTime = normalizeTime(a.shootTime)?.getTime() || 0
      const bTime = normalizeTime(b.shootTime)?.getTime() || 0
      return bTime - aTime
    })[0]
  return formatDisplayTime(latest?.shootTime)
})

const latestCards = computed(() => {
  const grouped = new Map<string, SmartIotGrowthImageMonitorVO>()
  list.value.forEach((item) => {
    const key = item.baseName || item.recordName
    const prev = grouped.get(key)
    if (
      !prev ||
      (normalizeTime(item.shootTime)?.getTime() || 0) >
        (normalizeTime(prev.shootTime)?.getTime() || 0)
    ) {
      grouped.set(key, item)
    }
  })
  return Array.from(grouped.values()).slice(0, 4).map((item) => ({
    ...item,
    coverUrl: coverImage(item)
  }))
})

onMounted(() => {
  getList()
})
</script>

<style scoped>
.growth-monitoring-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.banner-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.8fr) minmax(260px, 1fr);
  gap: 20px;
}

.banner-eyebrow {
  color: #8a5a14;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.banner-title {
  margin: 8px 0 12px;
  font-size: 28px;
}

.banner-text {
  margin: 0;
  color: var(--el-text-color-regular);
  line-height: 1.8;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.summary-card {
  padding: 16px;
  border-radius: 14px;
  background: linear-gradient(135deg, #fff6ea 0%, #f6efe6 100%);
  border: 1px solid #eed8b7;
}

.summary-card span {
  display: block;
  color: #93611a;
  font-size: 12px;
  margin-bottom: 8px;
}

.summary-card strong {
  font-size: 22px;
  color: #55340d;
}

.latest-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.latest-card {
  border: 1px solid #ebe7df;
  border-radius: 16px;
  overflow: hidden;
  background: #fff;
}

.latest-image,
.latest-empty {
  width: 100%;
  height: 160px;
  object-fit: cover;
  background: #f5f5f5;
}

.latest-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--el-text-color-secondary);
}

.latest-body {
  padding: 14px;
}

.latest-head {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  align-items: center;
}

.latest-meta {
  margin-top: 8px;
  color: var(--el-text-color-secondary);
  font-size: 13px;
}

.latest-desc {
  margin-top: 10px;
  color: var(--el-text-color-regular);
  font-size: 13px;
  line-height: 1.7;
}

.table-cover {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  object-fit: cover;
}

.detail-gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.detail-image {
  width: 100%;
  height: 220px;
  object-fit: cover;
  border-radius: 12px;
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  line-height: 1.8;
}

@media (max-width: 1100px) {
  .banner-grid,
  .latest-grid,
  .detail-gallery {
    grid-template-columns: 1fr;
  }
}
</style>
