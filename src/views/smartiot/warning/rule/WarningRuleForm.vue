<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="110px"
    >
      <el-form-item label="规则标题" prop="title">
        <el-input v-model="formData.title" placeholder="请输入规则标题" />
      </el-form-item>
      <el-form-item label="规则类型" prop="ruleType">
        <el-select v-model="formData.ruleType" clearable filterable placeholder="请选择规则类型">
          <el-option v-for="item in ruleTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="预警等级" prop="level">
        <el-select v-model="formData.level" placeholder="请选择预警等级">
          <el-option v-for="item in levelOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="预警下限" prop="lowerLimit">
        <el-input v-model="formData.lowerLimit" placeholder="请输入预警下限" />
      </el-form-item>
      <el-form-item label="预警上限" prop="upperLimit">
        <el-input v-model="formData.upperLimit" placeholder="请输入预警上限" />
      </el-form-item>
      <el-form-item label="是否正常" prop="normalFlag">
        <el-switch v-model="formData.normalFlag" />
      </el-form-item>
      <el-form-item label="预警消息" prop="messageTemplate">
        <el-input v-model="formData.messageTemplate" type="textarea" placeholder="请输入预警消息模板" />
      </el-form-item>
      <el-form-item label="责任人" prop="principal">
        <el-input v-model="formData.principal" placeholder="请输入责任人" />
      </el-form-item>
      <el-form-item label="绑定设备" prop="deviceIds">
        <el-select v-model="formData.deviceIds" clearable collapse-tags filterable multiple placeholder="请选择绑定设备">
          <el-option v-for="item in deviceOptions" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="生效状态" prop="status">
        <el-select v-model="formData.status" placeholder="请选择生效状态">
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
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
  SmartIotWarningRuleApi,
  SmartIotWarningRuleVO,
  SMART_IOT_RULE_STATUS_OPTIONS,
  SMART_IOT_RULE_TYPE_OPTIONS,
  SMART_IOT_WARNING_LEVEL_OPTIONS
} from '@/api/smartiot/warning-rule'

defineOptions({ name: 'SmartIotWarningRuleForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const deviceOptions = ref<SmartIotOptionVO[]>([])
const ruleTypeOptions = SMART_IOT_RULE_TYPE_OPTIONS
const levelOptions = SMART_IOT_WARNING_LEVEL_OPTIONS
const statusOptions = SMART_IOT_RULE_STATUS_OPTIONS
const formData = ref<SmartIotWarningRuleVO>({
  title: '',
  ruleType: '',
  level: 'level1',
  normalFlag: false,
  messageTemplate: '',
  principal: '',
  deviceIds: [],
  status: 1
})
const formRules = reactive({
  title: [{ required: true, message: '规则标题不能为空', trigger: 'blur' }],
  ruleType: [{ required: true, message: '规则类型不能为空', trigger: 'change' }],
  level: [{ required: true, message: '预警等级不能为空', trigger: 'change' }],
  messageTemplate: [{ required: true, message: '预警消息不能为空', trigger: 'blur' }]
})

const resetForm = () => {
  formData.value = {
    title: '',
    ruleType: '',
    level: 'level1',
    normalFlag: false,
    messageTemplate: '',
    principal: '',
    deviceIds: [],
    status: 1
  }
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
      formData.value = await SmartIotWarningRuleApi.getWarningRule(id)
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
      await SmartIotWarningRuleApi.createWarningRule(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotWarningRuleApi.updateWarningRule(formData.value)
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
