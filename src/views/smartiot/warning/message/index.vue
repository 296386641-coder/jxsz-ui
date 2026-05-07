<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="90px">
      <el-form-item label="设备名称" prop="deviceName">
        <el-input v-model="queryParams.deviceName" class="!w-240px" clearable placeholder="请输入设备名称" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="预警类型" prop="warningType">
        <el-input v-model="queryParams.warningType" class="!w-240px" clearable placeholder="请输入预警类型" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="处理状态" prop="status">
        <el-select v-model="queryParams.status" class="!w-240px" clearable placeholder="请选择处理状态">
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon class="mr-5px" icon="ep:search" />搜索</el-button>
        <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" />重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true">
      <el-table-column label="设备名称" align="center" prop="deviceName" min-width="140" />
      <el-table-column label="预警类型" align="center" prop="warningType" min-width="120" />
      <el-table-column label="预警等级" align="center" prop="level" width="110">
        <template #default="scope">
          <el-tag :type="getLevelTag(scope.row.level)">{{ getLevelLabel(scope.row.level) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="预警信息" align="center" prop="message" min-width="220" />
      <el-table-column label="当前值" align="center" prop="currentValue" width="100" />
      <el-table-column label="阈值" align="center" prop="thresholdValue" width="120" />
      <el-table-column label="预警时间" align="center" prop="warningTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template #default="scope">
          <el-tag :type="getStatusTag(scope.row.status)">{{ getStatusLabel(scope.row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="处理人" align="center" prop="processUser" width="120" />
      <el-table-column label="处理时间" align="center" prop="processTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" width="120">
        <template #default="scope">
          <el-button link type="primary" :disabled="scope.row.status === 2" @click="openProcessForm(scope.row.id)">处理</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNo" :total="total" @pagination="getList" />
  </ContentWrap>
  <WarningProcessForm ref="processFormRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import {
  SmartIotWarningMessageApi,
  SmartIotWarningMessageVO,
  SMART_IOT_WARNING_LEVEL_OPTIONS,
  SMART_IOT_WARNING_MESSAGE_STATUS_OPTIONS
} from '@/api/smartiot/warning-message'
import WarningProcessForm from './WarningProcessForm.vue'

defineOptions({ name: 'SmartIotWarningMessage' })

const loading = ref(false)
const list = ref<SmartIotWarningMessageVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const processFormRef = ref()
const levelOptions = SMART_IOT_WARNING_LEVEL_OPTIONS
const statusOptions = SMART_IOT_WARNING_MESSAGE_STATUS_OPTIONS
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  deviceName: '',
  warningType: '',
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
    const data = await SmartIotWarningMessageApi.getWarningMessagePage(queryParams)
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

const openProcessForm = (id: number) => {
  processFormRef.value.open(id)
}

onMounted(() => {
  getList()
})
</script>
