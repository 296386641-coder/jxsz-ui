<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="80px">
      <el-form-item label="任务名称" prop="taskName"><el-input v-model="queryParams.taskName" class="!w-240px" clearable @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="审批状态" prop="status">
        <el-select v-model="queryParams.status" class="!w-240px" clearable>
          <el-option v-for="item in TASK_STATUS_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="handleCreate"><Icon icon="ep:plus" class="mr-5px" />新增</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" stripe>
      <el-table-column label="任务名称" prop="taskName" min-width="160" />
      <el-table-column label="种植计划" prop="planName" min-width="150" />
      <el-table-column label="农事类型" prop="farmTypeName" min-width="120" />
      <el-table-column label="基地/地块" min-width="180"><template #default="scope">{{ scope.row.baseName }} / {{ scope.row.plotName }}</template></el-table-column>
      <el-table-column label="执行人" prop="executorName" min-width="100" />
      <el-table-column label="审批状态" min-width="100"><template #default="scope"><el-tag :type="getTag(scope.row.status)">{{ getLabel(scope.row.status) }}</el-tag></template></el-table-column>
      <el-table-column label="开始时间" prop="startTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="完成时间" prop="endTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" fixed="right" min-width="260">
        <template #default="scope">
          <el-button link type="primary" @click="handleDetail(scope.row.id)">详情</el-button>
          <el-button v-if="canEdit(scope.row.status)" link type="primary" @click="handleEdit(scope.row.id)">编辑</el-button>
          <el-button v-if="canExecute(scope.row.status)" link type="success" @click="openExecute(scope.row)">执行</el-button>
          <el-button v-if="scope.row.processInstanceId" link type="primary" @click="handleProcessDetail(scope.row.processInstanceId)">查看审批</el-button>
          <el-button v-if="canEdit(scope.row.status)" link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
  </ContentWrap>
  <ExecuteDialog ref="executeRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { SmartIotFarmTaskApi, SmartIotFarmTaskVO, TASK_STATUS_OPTIONS } from '@/api/smartiot/task'
import ExecuteDialog from './ExecuteDialog.vue'

defineOptions({ name: 'SmartIotTask' })

const { t } = useI18n()
const message = useMessage()
const router = useRouter()
const loading = ref(false)
const list = ref<SmartIotFarmTaskVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const executeRef = ref()
const queryParams = reactive({ pageNo: 1, pageSize: 10, taskName: '', status: undefined as number | undefined })

const getLabel = (value: number) => TASK_STATUS_OPTIONS.find((item) => item.value === value)?.label || '-'
const getTag = (value: number) => TASK_STATUS_OPTIONS.find((item) => item.value === value)?.type || 'info'
const canEdit = (status?: number) => status === -1 || status === 3 || status === 4
const canExecute = (status?: number) => canEdit(status)

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotFarmTaskApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const handleCreate = () => router.push({ name: 'SmartIotTaskCreate' })
const handleEdit = (id: number) => router.push({ name: 'SmartIotTaskEdit', params: { id } })
const handleDetail = (id: number) => router.push({ name: 'SmartIotTaskDetail', query: { id } })
const handleProcessDetail = (id: string) => router.push({ name: 'BpmProcessInstanceDetail', query: { id } })
const openExecute = (row: SmartIotFarmTaskVO) => executeRef.value.open(row)
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotFarmTaskApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(getList)
onActivated(getList)
</script>
