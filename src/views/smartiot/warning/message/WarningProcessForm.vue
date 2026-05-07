<template>
  <Dialog title="处理预警" v-model="dialogVisible">
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="100px">
      <el-form-item label="处理状态" prop="status">
        <el-select v-model="formData.status" placeholder="请选择处理状态">
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="处理人" prop="processUser">
        <el-input v-model="formData.processUser" placeholder="请输入处理人" />
      </el-form-item>
      <el-form-item label="处理时间" prop="processTime">
        <el-date-picker v-model="formData.processTime" class="!w-full" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="请选择处理时间" />
      </el-form-item>
      <el-form-item label="处理信息" prop="processInfo">
        <el-input v-model="formData.processInfo" type="textarea" placeholder="请输入处理信息" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary" :disabled="formLoading" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import {
  SmartIotWarningMessageApi,
  SmartIotWarningMessageVO,
  SMART_IOT_WARNING_MESSAGE_STATUS_OPTIONS
} from '@/api/smartiot/warning-message'

defineOptions({ name: 'SmartIotWarningProcessForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const formLoading = ref(false)
const formRef = ref()
const statusOptions = SMART_IOT_WARNING_MESSAGE_STATUS_OPTIONS
const formData = ref<SmartIotWarningMessageVO>({
  status: 2,
  processUser: '',
  processTime: '',
  processInfo: ''
})
const formRules = reactive({
  status: [{ required: true, message: '处理状态不能为空', trigger: 'change' }],
  processUser: [{ required: true, message: '处理人不能为空', trigger: 'blur' }],
  processInfo: [{ required: true, message: '处理信息不能为空', trigger: 'blur' }]
})

const open = async (id: number) => {
  dialogVisible.value = true
  formData.value = { status: 2, processUser: '', processTime: '', processInfo: '', id }
  formLoading.value = true
  try {
    const detail = await SmartIotWarningMessageApi.getWarningMessage(id)
    formData.value = {
      ...detail,
      status: detail.status ?? 2,
      processUser: detail.processUser || '',
      processTime: detail.processTime || '',
      processInfo: detail.processInfo || ''
    }
  } finally {
    formLoading.value = false
  }
}

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    await SmartIotWarningMessageApi.processWarningMessage(formData.value)
    message.success(t('common.updateSuccess'))
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

defineExpose({ open })
</script>
