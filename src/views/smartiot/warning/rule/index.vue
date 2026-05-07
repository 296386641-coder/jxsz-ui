<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="90px">
      <el-form-item label="规则标题" prop="title">
        <el-input v-model="queryParams.title" class="!w-240px" clearable placeholder="请输入规则标题" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="规则类型" prop="ruleType">
        <el-select v-model="queryParams.ruleType" class="!w-240px" clearable placeholder="请选择规则类型">
          <el-option v-for="item in ruleTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" class="!w-240px" clearable placeholder="请选择状态">
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon class="mr-5px" icon="ep:search" />搜索</el-button>
        <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" />重置</el-button>
        <el-button plain type="primary" @click="openForm('create')">
          <Icon class="mr-5px" icon="ep:plus" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true">
      <el-table-column label="规则标题" align="center" prop="title" min-width="180" />
      <el-table-column label="规则类型" align="center" prop="ruleType" min-width="120" />
      <el-table-column label="预警等级" align="center" prop="level" width="110">
        <template #default="scope">
          <el-tag :type="getLevelTag(scope.row.level)">{{ getLevelLabel(scope.row.level) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="阈值范围" align="center" min-width="160">
        <template #default="scope">
          {{ scope.row.lowerLimit ?? '-' }} ~ {{ scope.row.upperLimit ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="责任人" align="center" prop="principal" width="120" />
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template #default="scope">
          <el-tag :type="getStatusTag(scope.row.status)">{{ getStatusLabel(scope.row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建用户" align="center" prop="creator" width="120" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" width="160">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNo" :total="total" @pagination="getList" />
  </ContentWrap>
  <WarningRuleForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import {
  SmartIotWarningRuleApi,
  SmartIotWarningRuleVO,
  SMART_IOT_RULE_STATUS_OPTIONS,
  SMART_IOT_RULE_TYPE_OPTIONS,
  SMART_IOT_WARNING_LEVEL_OPTIONS
} from '@/api/smartiot/warning-rule'
import WarningRuleForm from './WarningRuleForm.vue'

defineOptions({ name: 'SmartIotWarningRule' })

const { t } = useI18n()
const message = useMessage()
const loading = ref(false)
const list = ref<SmartIotWarningRuleVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const formRef = ref()
const ruleTypeOptions = SMART_IOT_RULE_TYPE_OPTIONS
const levelOptions = SMART_IOT_WARNING_LEVEL_OPTIONS
const statusOptions = SMART_IOT_RULE_STATUS_OPTIONS
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  title: '',
  ruleType: '',
  status: undefined
})

const getLevelLabel = (value?: string) =>
  levelOptions.find((item) => item.value === value)?.label || '-'
const getLevelTag = (value?: string) =>
  (levelOptions.find((item) => item.value === value)?.type || 'info') as any
const getStatusLabel = (value?: number) =>
  statusOptions.find((item) => item.value === value)?.label || '-'
const getStatusTag = (value?: number) =>
  (statusOptions.find((item) => item.value === value)?.type || 'info') as any

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotWarningRuleApi.getWarningRulePage(queryParams)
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

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotWarningRuleApi.deleteWarningRule(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => {
  getList()
})
</script>
