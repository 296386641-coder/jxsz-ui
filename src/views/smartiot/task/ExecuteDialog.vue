<template>
  <Dialog title="执行任务并提交审批" v-model="dialogVisible" width="720px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="loading">
      <el-form-item label="执行人" prop="executorId">
        <el-select v-model="formData.executorId" class="!w-1/1" filterable @change="handleUserChange">
          <el-option v-for="item in userList" :key="item.id" :label="item.nickname" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="实际开始时间" prop="actualStartTime"><el-date-picker v-model="formData.actualStartTime" type="datetime" value-format="x" class="!w-1/1" /></el-form-item>
      <el-form-item label="实际完成时间" prop="actualEndTime"><el-date-picker v-model="formData.actualEndTime" type="datetime" value-format="x" class="!w-1/1" /></el-form-item>
      <el-form-item label="执行结果" prop="executionResult"><el-input v-model="formData.executionResult" type="textarea" :rows="3" /></el-form-item>
      <el-form-item label="完成说明"><el-input v-model="formData.completionRemark" type="textarea" :rows="2" /></el-form-item>
      <el-form-item label="附件"><UploadFile v-model="formData.attachmentUrls" :limit="3" /></el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary" :loading="loading" @click="submitForm">提交审批</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { UploadFile } from '@/components/UploadFile'
import * as UserApi from '@/api/system/user'
import { SmartIotFarmTaskApi, SmartIotFarmTaskExecutionVO, SmartIotFarmTaskVO } from '@/api/smartiot/task'

defineOptions({ name: 'SmartIotTaskExecuteDialog' })

const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const userList = ref<UserApi.UserVO[]>([])
const formRef = ref()
const formData = ref<SmartIotFarmTaskExecutionVO>({
  taskId: 0,
  executorId: 0,
  executorName: '',
  actualStartTime: '',
  actualEndTime: '',
  executionResult: '',
  completionRemark: '',
  attachmentUrls: ''
})
const formRules = reactive({
  executorId: [{ required: true, message: '请选择执行人', trigger: 'change' }],
  actualStartTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  actualEndTime: [{ required: true, message: '请选择完成时间', trigger: 'change' }],
  executionResult: [{ required: true, message: '请输入执行结果', trigger: 'blur' }]
})
const emit = defineEmits(['success'])

const toTimestamp = (value?: number | string) => {
  if (value === undefined || value === null || value === '') {
    return ''
  }
  if (typeof value === 'number') {
    return value
  }
  const formatted = dayjs(value)
  return formatted.isValid() ? String(formatted.valueOf()) : value
}

const open = async (task: SmartIotFarmTaskVO) => {
  dialogVisible.value = true
  userList.value = await UserApi.getSimpleUserList()
  formData.value = {
    taskId: task.id!,
    executorId: task.executorId,
    executorName: task.executorName,
    actualStartTime: toTimestamp(task.startTime),
    actualEndTime: toTimestamp(task.endTime),
    executionResult: '',
    completionRemark: '',
    attachmentUrls: ''
  }
}
defineExpose({ open })

const handleUserChange = (value: number) => {
  formData.value.executorName = userList.value.find((item) => item.id === value)?.nickname || ''
}

const submitForm = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    await SmartIotFarmTaskApi.executeAndSubmit({
      ...formData.value,
      actualStartTime: toTimestamp(formData.value.actualStartTime),
      actualEndTime: toTimestamp(formData.value.actualEndTime)
    })
    message.success('任务已提交审批')
    dialogVisible.value = false
    emit('success')
  } finally {
    loading.value = false
  }
}
</script>
