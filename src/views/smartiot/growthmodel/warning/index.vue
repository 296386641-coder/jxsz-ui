<template>
  <div class="warning-page">
    <ContentWrap class="warning-hero">
      <div class="warning-hero-grid">
        <div>
          <div class="warning-eyebrow">Warning Parameters</div>
          <h2 class="warning-title">预警参数</h2>
          <p class="warning-text">
            统一管理模型预警和自定义预警规则，实时跟踪异常告警、处理闭环和农事联动建议。
          </p>
        </div>
        <div class="warning-summary">
          <div class="summary-tile">
            <span>启用规则</span>
            <strong>{{ enabledRuleCount }}</strong>
          </div>
          <div class="summary-tile">
            <span>待处理预警</span>
            <strong>{{ pendingRecordCount }}</strong>
          </div>
          <div class="summary-tile">
            <span>紧急预警</span>
            <strong>{{ urgentRecordCount }}</strong>
          </div>
        </div>
      </div>
    </ContentWrap>

    <ContentWrap>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="预警规则" name="rules">
          <ContentWrap>
            <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="88px">
              <el-form-item label="规则名称" prop="ruleName">
                <el-input v-model="queryParams.ruleName" class="!w-220px" clearable placeholder="请输入规则名称" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item label="规则类型" prop="ruleType">
                <el-select v-model="queryParams.ruleType" class="!w-220px" clearable placeholder="请选择规则类型">
                  <el-option v-for="item in GROWTH_WARNING_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="状态" prop="status">
                <el-select v-model="queryParams.status" class="!w-220px" clearable placeholder="请选择状态">
                  <el-option v-for="item in GROWTH_STATUS_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button @click="handleQuery"><Icon class="mr-5px" icon="ep:search" />搜索</el-button>
                <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" />重置</el-button>
                <el-button plain type="primary" @click="openForm('create')"><Icon class="mr-5px" icon="ep:plus" />新增规则</el-button>
              </el-form-item>
            </el-form>
          </ContentWrap>

          <ContentWrap>
            <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true">
              <el-table-column label="规则名称" prop="ruleName" min-width="170" />
              <el-table-column label="规则类型" min-width="120">
                <template #default="scope">{{ warningTypeText(scope.row.ruleType) }}</template>
              </el-table-column>
              <el-table-column label="关联模型" prop="modelId" width="110" />
              <el-table-column label="生长阶段" prop="growthStage" min-width="120" />
              <el-table-column label="监测要素" prop="elementName" min-width="140" />
              <el-table-column label="阈值区间" min-width="180">
                <template #default="scope">
                  {{ scope.row.lowerLimit ?? '-' }} ~ {{ scope.row.upperLimit ?? '-' }} / 最优 {{ scope.row.optimalValue ?? '-' }}
                </template>
              </el-table-column>
              <el-table-column label="通知方式" min-width="120">
                <template #default="scope">{{ notifyWayText(scope.row.notifyWay) }}</template>
              </el-table-column>
              <el-table-column label="预警等级" min-width="100">
                <template #default="scope">
                  <el-tag :type="warningLevelTag(scope.row.warningLevel)">{{ warningLevelText(scope.row.warningLevel) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="110">
                <template #default="scope">
                  <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0" @change="handleRuleStatusChange(scope.row)" />
                </template>
              </el-table-column>
              <el-table-column label="创建时间" prop="createTime" :formatter="dateFormatter" width="180" />
              <el-table-column label="操作" width="180" fixed="right">
                <template #default="scope">
                  <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
                  <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <Pagination v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNo" :total="total" @pagination="getList" />
          </ContentWrap>
        </el-tab-pane>

        <el-tab-pane label="预警记录" name="records">
          <ContentWrap>
            <div class="record-strip">
              <div v-for="item in latestRecords" :key="item.id" class="record-chip">
                <el-tag :type="warningLevelTag(item.warningLevel)">{{ warningLevelText(item.warningLevel) }}</el-tag>
                <span>{{ item.warningInfo }}</span>
              </div>
            </div>
          </ContentWrap>

          <ContentWrap>
            <el-form ref="recordQueryFormRef" :inline="true" :model="recordQueryParams" class="-mb-15px" label-width="88px">
              <el-form-item label="基地名称" prop="baseName">
                <el-input v-model="recordQueryParams.baseName" class="!w-220px" clearable placeholder="请输入基地名称" @keyup.enter="getRecordList" />
              </el-form-item>
              <el-form-item label="预警等级" prop="warningLevel">
                <el-select v-model="recordQueryParams.warningLevel" class="!w-220px" clearable placeholder="请选择等级">
                  <el-option v-for="item in GROWTH_WARNING_LEVEL_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="处理状态" prop="handleStatus">
                <el-select v-model="recordQueryParams.handleStatus" class="!w-220px" clearable placeholder="请选择处理状态">
                  <el-option v-for="item in GROWTH_WARNING_HANDLE_STATUS_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button @click="getRecordList"><Icon class="mr-5px" icon="ep:search" />搜索</el-button>
                <el-button @click="resetRecordQuery"><Icon class="mr-5px" icon="ep:refresh" />重置</el-button>
              </el-form-item>
            </el-form>
          </ContentWrap>

          <ContentWrap>
            <el-table v-loading="recordLoading" :data="recordList" :show-overflow-tooltip="true" :stripe="true">
              <el-table-column label="预警时间" prop="warningTime" :formatter="dateFormatter" width="180" />
              <el-table-column label="基地/地块" min-width="180">
                <template #default="scope">{{ scope.row.baseName || '-' }} / {{ scope.row.blockName || '-' }}</template>
              </el-table-column>
              <el-table-column label="预警类型" min-width="120">
                <template #default="scope">{{ warningTypeText(scope.row.warningType) }}</template>
              </el-table-column>
              <el-table-column label="预警等级" width="100">
                <template #default="scope">
                  <el-tag :type="warningLevelTag(scope.row.warningLevel)">{{ warningLevelText(scope.row.warningLevel) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="当前值/阈值" min-width="140">
                <template #default="scope">{{ scope.row.currentValue ?? '-' }} / {{ scope.row.thresholdValue ?? '-' }}</template>
              </el-table-column>
              <el-table-column label="预警信息" prop="warningInfo" min-width="260" />
              <el-table-column label="处理状态" width="110">
                <template #default="scope">
                  <el-tag :type="handleStatusTag(scope.row.handleStatus)">{{ handleStatusText(scope.row.handleStatus) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="140" fixed="right">
                <template #default="scope">
                  <el-button link type="primary" @click="openRecordDrawer(scope.row)">处理</el-button>
                  <el-button link type="danger" @click="handleDeleteRecord(scope.row.id)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <Pagination v-model:limit="recordQueryParams.pageSize" v-model:page="recordQueryParams.pageNo" :total="recordTotal" @pagination="getRecordList" />
          </ContentWrap>
        </el-tab-pane>
      </el-tabs>
    </ContentWrap>

    <el-drawer v-model="recordDrawerVisible" title="预警处理" size="620px">
      <el-form ref="recordFormRef" :model="recordForm" label-width="100px">
        <el-form-item label="预警信息">
          <el-input :model-value="recordForm.warningInfo" type="textarea" :rows="3" readonly />
        </el-form-item>
        <el-form-item label="处理状态">
          <el-select v-model="recordForm.handleStatus" class="!w-1/1">
            <el-option v-for="item in GROWTH_WARNING_HANDLE_STATUS_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理人">
          <el-input v-model="recordForm.handler" />
        </el-form-item>
        <el-form-item label="处理结果">
          <el-input v-model="recordForm.handleResult" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="submitRecordHandle">提交处理</el-button>
        <el-button @click="recordDrawerVisible = false">取消</el-button>
      </template>
    </el-drawer>

    <GrowthWarningForm ref="formRef" @success="getList" />
  </div>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { SmartIotGrowthWarningApi, SmartIotGrowthWarningRecordApi, SmartIotGrowthWarningRecordVO, SmartIotGrowthWarningVO } from '@/api/smartiot/growthmodel/warning'
import { GROWTH_NOTIFY_WAY_OPTIONS, GROWTH_STATUS_OPTIONS, GROWTH_WARNING_HANDLE_STATUS_OPTIONS, GROWTH_WARNING_LEVEL_OPTIONS, GROWTH_WARNING_TYPE_OPTIONS } from '@/api/smartiot/growthmodel/common'
import GrowthWarningForm from './GrowthWarningForm.vue'

defineOptions({ name: 'SmartIotGrowthWarning' })

const { t } = useI18n()
const message = useMessage()
const activeTab = ref('rules')
const loading = ref(false)
const recordLoading = ref(false)
const list = ref<SmartIotGrowthWarningVO[]>([])
const recordList = ref<SmartIotGrowthWarningRecordVO[]>([])
const total = ref(0)
const recordTotal = ref(0)
const queryFormRef = ref()
const recordQueryFormRef = ref()
const formRef = ref()
const recordFormRef = ref()
const recordDrawerVisible = ref(false)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  ruleName: '',
  ruleType: '',
  status: undefined as number | undefined
})
const recordQueryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  baseName: '',
  warningLevel: '',
  handleStatus: ''
})
const recordForm = ref<SmartIotGrowthWarningRecordVO>({
  handleStatus: 'pending',
  handler: '',
  handleResult: ''
})

const warningTypeText = (value?: string) => GROWTH_WARNING_TYPE_OPTIONS.find((item) => item.value === value)?.label || '-'
const warningLevelText = (value?: string) => GROWTH_WARNING_LEVEL_OPTIONS.find((item) => item.value === value)?.label || '-'
const warningLevelTag = (value?: string) => (GROWTH_WARNING_LEVEL_OPTIONS.find((item) => item.value === value)?.type || 'info') as any
const notifyWayText = (value?: string) => GROWTH_NOTIFY_WAY_OPTIONS.find((item) => item.value === value)?.label || '-'
const handleStatusText = (value?: string) => GROWTH_WARNING_HANDLE_STATUS_OPTIONS.find((item) => item.value === value)?.label || '-'
const handleStatusTag = (value?: string) => (GROWTH_WARNING_HANDLE_STATUS_OPTIONS.find((item) => item.value === value)?.type || 'info') as any

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotGrowthWarningApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const getRecordList = async () => {
  recordLoading.value = true
  try {
    const data = await SmartIotGrowthWarningRecordApi.getPage(recordQueryParams)
    recordList.value = data.list
    recordTotal.value = data.total
  } finally {
    recordLoading.value = false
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

const resetRecordQuery = () => {
  recordQueryFormRef.value?.resetFields()
  recordQueryParams.pageNo = 1
  getRecordList()
}

const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleRuleStatusChange = async (row: SmartIotGrowthWarningVO) => {
  try {
    await SmartIotGrowthWarningApi.update(row)
    message.success('规则状态已更新')
  } catch {
    row.status = row.status === 1 ? 0 : 1
  }
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotGrowthWarningApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

const openRecordDrawer = (row: SmartIotGrowthWarningRecordVO) => {
  recordForm.value = { ...row }
  recordDrawerVisible.value = true
}

const submitRecordHandle = async () => {
  recordForm.value.handleTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
  await SmartIotGrowthWarningRecordApi.update(recordForm.value)
  message.success('处理结果已提交')
  recordDrawerVisible.value = false
  await getRecordList()
}

const handleDeleteRecord = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotGrowthWarningRecordApi.delete(id)
    message.success(t('common.delSuccess'))
    await getRecordList()
  } catch {}
}

const enabledRuleCount = computed(() => list.value.filter((item) => item.status === 1).length)
const pendingRecordCount = computed(() => recordList.value.filter((item) => item.handleStatus === 'pending').length)
const urgentRecordCount = computed(() => recordList.value.filter((item) => item.warningLevel === 'urgent').length)
const latestRecords = computed(() => recordList.value.slice(0, 3))

onMounted(() => {
  getList()
  getRecordList()
})
</script>

<style scoped>
.warning-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.warning-hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.8fr) minmax(240px, 1fr);
  gap: 18px;
}

.warning-eyebrow {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #8a1f1f;
  text-transform: uppercase;
}

.warning-title {
  margin: 8px 0 12px;
  font-size: 28px;
}

.warning-text {
  margin: 0;
  color: var(--el-text-color-regular);
  line-height: 1.8;
}

.warning-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.summary-tile {
  padding: 16px;
  border-radius: 14px;
  background: linear-gradient(135deg, #fff1f1 0%, #f9e7e7 100%);
  border: 1px solid #efcaca;
}

.summary-tile span {
  display: block;
  font-size: 12px;
  color: #9f3030;
  margin-bottom: 8px;
}

.summary-tile strong {
  font-size: 22px;
  color: #641919;
}

.record-strip {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.record-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 12px;
  background: #faf7f7;
}

@media (max-width: 1100px) {
  .warning-hero-grid,
  .warning-summary {
    grid-template-columns: 1fr;
  }
}
</style>
