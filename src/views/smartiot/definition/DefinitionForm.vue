<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="620px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="农事类型" prop="activityName"><el-input v-model="formData.activityName" /></el-form-item>
      <el-form-item label="适应阶段" prop="stageName"><el-input v-model="formData.stageName" /></el-form-item>
      <el-form-item label="基本要求" prop="basicRequirement"><el-input v-model="formData.basicRequirement" type="textarea" :rows="3" /></el-form-item>
      <el-form-item label="排序" prop="sort"><el-input-number v-model="formData.sort" :min="1" class="!w-1/1" /></el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio v-for="item in DEFINITION_STATUS_OPTIONS" :key="item.value" :label="item.value">{{ item.label }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="2" /></el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary" :loading="formLoading" @click="submitForm">确定</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import {
  DEFINITION_STATUS_OPTIONS,
  SmartIotFarmDefinitionApi,
  SmartIotFarmDefinitionVO
} from '@/api/smartiot/definition'

defineOptions({ name: 'SmartIotDefinitionForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const formData = ref<SmartIotFarmDefinitionVO>({ activityName: '', stageName: '', basicRequirement: '', sort: 1, status: 1, remark: '' })
const formRules = reactive({
  activityName: [{ required: true, message: '请输入农事类型', trigger: 'blur' }],
  stageName: [{ required: true, message: '请输入适应阶段', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }]
})
const emit = defineEmits(['success'])

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SmartIotFarmDefinitionApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await SmartIotFarmDefinitionApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotFarmDefinitionApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const resetForm = () => {
  formData.value = { activityName: '', stageName: '', basicRequirement: '', sort: 1, status: 1, remark: '' }
  formRef.value?.resetFields()
}
</script>
