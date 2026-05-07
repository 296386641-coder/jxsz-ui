<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="920px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="农事任务" prop="taskId">
            <el-select v-model="formData.taskId" class="!w-1/1" filterable @change="handleTaskChange">
              <el-option v-for="item in taskList" :key="item.id" :label="item.taskName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="农事类型" prop="farmDefinitionId">
            <el-select v-model="formData.farmDefinitionId" class="!w-1/1" filterable @change="handleDefinitionChange">
              <el-option v-for="item in definitionList" :key="item.id" :label="item.activityName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12"><el-form-item label="基地名称"><el-input v-model="formData.baseName" readonly /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="地块名称"><el-input v-model="formData.plotName" readonly /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="作物名称"><el-input v-model="formData.cropName" readonly /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="品种名称"><el-input v-model="formData.varietyName" readonly /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="品类名称"><el-input v-model="formData.categoryName" readonly /></el-form-item></el-col>
        <el-col :span="12">
          <el-form-item label="责任人" prop="responsibleUserId">
            <el-select v-model="formData.responsibleUserId" class="!w-1/1" filterable @change="handleUserChange">
              <el-option v-for="item in userList" :key="item.id" :label="item.nickname" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12"><el-form-item label="记录时间" prop="recordTime"><el-date-picker v-model="formData.recordTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" class="!w-1/1" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="土地面积(亩)" prop="landArea"><el-input-number v-model="formData.landArea" :min="0" class="!w-1/1" /></el-form-item></el-col>
        <el-col :span="24"><el-form-item label="生长信息"><el-input v-model="formData.growthInfo" type="textarea" :rows="3" /></el-form-item></el-col>
        <el-col :span="24"><el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="2" /></el-form-item></el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button type="primary" :loading="loading" @click="submitForm">确定</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import * as UserApi from '@/api/system/user'
import { SmartIotFarmDefinitionApi } from '@/api/smartiot/definition'
import { SmartIotFarmRecordApi, SmartIotFarmRecordVO } from '@/api/smartiot/record'
import { SmartIotFarmTaskApi } from '@/api/smartiot/task'

defineOptions({ name: 'SmartIotRecordForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const loading = ref(false)
const formType = ref('')
const formRef = ref()
const taskList = ref<any[]>([])
const definitionList = ref<any[]>([])
const userList = ref<UserApi.UserVO[]>([])
const formData = ref<SmartIotFarmRecordVO>({
  taskId: 0, taskName: '', farmDefinitionId: 0, farmTypeName: '', cropName: '', varietyName: '',
  categoryName: '', baseName: '', plotName: '', responsibleUserId: 0, responsibleUserName: '',
  recordTime: '', landArea: 0, growthInfo: '', remark: ''
})
const formRules = reactive({
  taskId: [{ required: true, message: '请选择农事任务', trigger: 'change' }],
  farmDefinitionId: [{ required: true, message: '请选择农事类型', trigger: 'change' }],
  responsibleUserId: [{ required: true, message: '请选择责任人', trigger: 'change' }],
  recordTime: [{ required: true, message: '请选择记录时间', trigger: 'change' }],
  landArea: [{ required: true, message: '请输入土地面积', trigger: 'blur' }]
})
const emit = defineEmits(['success'])

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  await loadOptions()
  resetForm()
  if (id) {
    loading.value = true
    try {
      formData.value = await SmartIotFarmRecordApi.get(id)
    } finally {
      loading.value = false
    }
  }
}
defineExpose({ open })

const loadOptions = async () => {
  ;[taskList.value, definitionList.value, userList.value] = await Promise.all([
    SmartIotFarmTaskApi.getApprovedSimpleList(),
    SmartIotFarmDefinitionApi.getSimpleList(),
    UserApi.getSimpleUserList()
  ])
}
const handleTaskChange = (value: number) => {
  const task = taskList.value.find((item) => item.id === value)
  if (!task) return
  formData.value.taskName = task.taskName
  formData.value.planId = task.planId
  formData.value.planName = task.planName
  formData.value.baseName = task.baseName
  formData.value.plotName = task.plotName
  formData.value.cropName = task.cropName
  formData.value.varietyName = task.varietyName
  formData.value.categoryName = task.categoryName
  formData.value.responsibleUserId = task.executorId
  formData.value.responsibleUserName = task.executorName
  if (!formData.value.farmDefinitionId) {
    formData.value.farmDefinitionId = task.farmDefinitionId
    formData.value.farmTypeName = task.farmTypeName
  }
}
const handleDefinitionChange = (value: number) => {
  formData.value.farmTypeName = definitionList.value.find((item) => item.id === value)?.activityName || ''
}
const handleUserChange = (value: number) => {
  formData.value.responsibleUserName = userList.value.find((item) => item.id === value)?.nickname || ''
}
const submitForm = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    if (formType.value === 'create') {
      await SmartIotFarmRecordApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotFarmRecordApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    loading.value = false
  }
}
const resetForm = () => {
  formData.value = {
    taskId: 0, taskName: '', farmDefinitionId: 0, farmTypeName: '', cropName: '', varietyName: '',
    categoryName: '', baseName: '', plotName: '', responsibleUserId: 0, responsibleUserName: '',
    recordTime: '', landArea: 0, growthInfo: '', remark: ''
  }
  formRef.value?.resetFields()
}
</script>
