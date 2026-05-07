<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="110px"
    >
      <el-form-item label="设备名称" prop="deviceId">
        <el-select v-model="formData.deviceId" clearable filterable placeholder="请选择设备">
          <el-option
            v-for="item in deviceOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="设备类型" prop="deviceType">
        <el-input v-model="formData.deviceType" placeholder="请输入设备类型" />
      </el-form-item>
      <el-form-item label="监测类型" prop="monitorType">
        <el-input v-model="formData.monitorType" placeholder="请输入监测类型" />
      </el-form-item>
      <el-form-item label="连接属性" prop="connectionType">
        <el-select v-model="formData.connectionType" placeholder="请选择连接属性">
          <el-option
            v-for="item in connectionTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="formData.status" placeholder="请选择状态">
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary" :disabled="formLoading" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SmartIotDeviceApi, SmartIotOptionVO } from '@/api/smartiot/device'
import {
  SmartIotOnlineMonitorApi,
  SmartIotOnlineMonitorVO,
  SMART_IOT_CONNECTION_TYPE_OPTIONS,
  SMART_IOT_ONLINE_STATUS_OPTIONS
} from '@/api/smartiot/monitor'

defineOptions({ name: 'SmartIotOnlineMonitorForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const deviceOptions = ref<SmartIotOptionVO[]>([])
const connectionTypeOptions = SMART_IOT_CONNECTION_TYPE_OPTIONS
const statusOptions = SMART_IOT_ONLINE_STATUS_OPTIONS
const formData = ref<SmartIotOnlineMonitorVO>({
  connectionType: 'long',
  status: 1
})
const formRules = reactive({
  deviceId: [{ required: true, message: '设备不能为空', trigger: 'change' }],
  connectionType: [{ required: true, message: '连接属性不能为空', trigger: 'change' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }]
})

const resetForm = () => {
  formData.value = { connectionType: 'long', status: 1 }
  formRef.value?.resetFields()
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  deviceOptions.value = await SmartIotDeviceApi.getSimpleDeviceList()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SmartIotOnlineMonitorApi.getOnlineMonitor(id)
    } finally {
      formLoading.value = false
    }
  }
}

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await SmartIotOnlineMonitorApi.createOnlineMonitor(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotOnlineMonitorApi.updateOnlineMonitor(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

defineExpose({ open })
</script>
