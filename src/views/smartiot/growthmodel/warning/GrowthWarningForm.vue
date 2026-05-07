<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="980px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="规则名称" prop="ruleName"><el-input v-model="formData.ruleName" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="规则类型" prop="ruleType">
            <el-select v-model="formData.ruleType" class="!w-1/1">
              <el-option v-for="item in GROWTH_WARNING_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="关联模型">
            <el-input-number v-model="formData.modelId" class="!w-1/1" :min="0" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="适用生长期">
            <el-select v-model="formData.growthStage" class="!w-1/1" clearable>
              <el-option v-for="item in GROWTH_STAGE_OPTIONS" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="监测要素"><el-input v-model="formData.elementName" placeholder="例如：空气温度、土壤湿度" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="责任人"><el-input v-model="formData.responsibleUser" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="预警等级">
            <el-select v-model="formData.warningLevel" class="!w-1/1">
              <el-option v-for="item in GROWTH_WARNING_LEVEL_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="通知方式">
            <el-select v-model="formData.notifyWay" class="!w-1/1">
              <el-option v-for="item in GROWTH_NOTIFY_WAY_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="下限值"><el-input-number v-model="formData.lowerLimit" class="!w-1/1" /></el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="上限值"><el-input-number v-model="formData.upperLimit" class="!w-1/1" /></el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="最优值"><el-input-number v-model="formData.optimalValue" class="!w-1/1" /></el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="预警消息模板">
            <el-input v-model="formData.warningMsg" type="textarea" :rows="3" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="数据来源"><el-input v-model="formData.dataSource" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态">
            <el-select v-model="formData.status" class="!w-1/1">
              <el-option v-for="item in GROWTH_STATUS_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="条件说明"><el-input v-model="formData.conditionDesc" type="textarea" :rows="3" /></el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="2" /></el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button type="primary" :loading="formLoading" @click="submitForm">确定</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SmartIotGrowthWarningApi, SmartIotGrowthWarningVO } from '@/api/smartiot/growthmodel/warning'
import { GROWTH_NOTIFY_WAY_OPTIONS, GROWTH_STAGE_OPTIONS, GROWTH_STATUS_OPTIONS, GROWTH_WARNING_LEVEL_OPTIONS, GROWTH_WARNING_TYPE_OPTIONS } from '@/api/smartiot/growthmodel/common'

defineOptions({ name: 'SmartIotGrowthWarningForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const formData = ref<SmartIotGrowthWarningVO>({
  ruleName: '',
  ruleType: GROWTH_WARNING_TYPE_OPTIONS[0].value,
  modelId: undefined,
  growthStage: '',
  elementName: '',
  lowerLimit: undefined,
  upperLimit: undefined,
  optimalValue: undefined,
  warningLevel: GROWTH_WARNING_LEVEL_OPTIONS[0].value,
  warningMsg: '',
  notifyWay: GROWTH_NOTIFY_WAY_OPTIONS[0].value,
  responsibleUser: '',
  conditionDesc: '',
  dataSource: '数据智能采集',
  status: 1,
  remark: ''
})
const formRules = reactive({
  ruleName: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
  ruleType: [{ required: true, message: '请选择规则类型', trigger: 'change' }]
})
const emit = defineEmits(['success'])

const resetForm = () => {
  formData.value = {
    ruleName: '',
    ruleType: GROWTH_WARNING_TYPE_OPTIONS[0].value,
    modelId: undefined,
    growthStage: '',
    elementName: '',
    lowerLimit: undefined,
    upperLimit: undefined,
    optimalValue: undefined,
    warningLevel: GROWTH_WARNING_LEVEL_OPTIONS[0].value,
    warningMsg: '',
    notifyWay: GROWTH_NOTIFY_WAY_OPTIONS[0].value,
    responsibleUser: '',
    conditionDesc: '',
    dataSource: '数据智能采集',
    status: 1,
    remark: ''
  }
  formRef.value?.resetFields()
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SmartIotGrowthWarningApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await SmartIotGrowthWarningApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotGrowthWarningApi.update(formData.value)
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
