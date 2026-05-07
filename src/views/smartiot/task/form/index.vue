<template>
  <ContentWrap>
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="种植计划" prop="planId">
            <el-select v-model="formData.planId" class="!w-1/1" filterable @change="handlePlanChange">
              <el-option v-for="item in planList" :key="item.id" :label="item.planName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12"><el-form-item label="任务名称" prop="taskName"><el-input v-model="formData.taskName" /></el-form-item></el-col>
        <el-col :span="12">
          <el-form-item label="农事类型" prop="farmDefinitionId">
            <el-select v-model="formData.farmDefinitionId" class="!w-1/1" filterable @change="handleDefinitionChange">
              <el-option v-for="item in definitionList" :key="item.id" :label="item.activityName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="执行人" prop="executorId">
            <el-select v-model="formData.executorId" class="!w-1/1" filterable @change="handleUserChange">
              <el-option v-for="item in userList" :key="item.id" :label="item.nickname" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12"><el-form-item label="开始时间" prop="startTime"><el-date-picker v-model="formData.startTime" type="datetime" value-format="x" class="!w-1/1" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="完成时间" prop="endTime"><el-date-picker v-model="formData.endTime" type="datetime" value-format="x" class="!w-1/1" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="基地名称"><el-input v-model="formData.baseName" readonly /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="地块名称"><el-input v-model="formData.plotName" readonly /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="作物名称"><el-input v-model="formData.cropName" readonly /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="品种名称"><el-input v-model="formData.varietyName" readonly /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="品类名称"><el-input v-model="formData.categoryName" readonly /></el-form-item></el-col>
        <el-col :span="24"><el-form-item label="验收标准" prop="acceptanceStandard"><el-input v-model="formData.acceptanceStandard" type="textarea" :rows="2" /></el-form-item></el-col>
        <el-col :span="24"><el-form-item label="任务要求"><el-input v-model="formData.taskRequirement" type="textarea" :rows="3" /></el-form-item></el-col>
        <el-col :span="24"><el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="2" /></el-form-item></el-col>
      </el-row>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-tabs model-value="plan">
      <el-tab-pane label="种植计划信息" name="plan">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="计划名称">{{ formData.planName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="基地/地块">{{ formData.baseName || '-' }} / {{ formData.plotName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="作物">{{ formData.cropName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="品种/品类">{{ formData.varietyName || '-' }} / {{ formData.categoryName || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-tab-pane>
    </el-tabs>
  </ContentWrap>
  <ContentWrap class="text-right">
    <el-button @click="router.back()">返回</el-button>
    <el-button type="primary" :loading="loading" @click="submitForm">保存草稿</el-button>
  </ContentWrap>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import * as UserApi from '@/api/system/user'
import { SmartIotFarmDefinitionApi } from '@/api/smartiot/definition'
import { SmartIotPlantPlanApi } from '@/api/smartiot/plan'
import { SmartIotFarmTaskApi, SmartIotFarmTaskVO } from '@/api/smartiot/task'

defineOptions({ name: 'SmartIotTaskForm' })

const { t } = useI18n()
const message = useMessage()
const route = useRoute()
const router = useRouter()
const loading = ref(false)
const formRef = ref()
const planList = ref<any[]>([])
const definitionList = ref<any[]>([])
const userList = ref<UserApi.UserVO[]>([])
const formData = ref<SmartIotFarmTaskVO>({
  planId: 0, planName: '', farmDefinitionId: 0, farmTypeName: '', taskName: '',
  cropName: '', varietyName: '', categoryName: '', baseName: '', plotName: '',
  executorId: 0, executorName: '', startTime: '', endTime: '', acceptanceStandard: '',
  taskRequirement: '', remark: ''
})
const formRules = reactive({
  planId: [{ required: true, message: '请选择种植计划', trigger: 'change' }],
  taskName: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  farmDefinitionId: [{ required: true, message: '请选择农事类型', trigger: 'change' }],
  executorId: [{ required: true, message: '请选择执行人', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择完成时间', trigger: 'change' }],
  acceptanceStandard: [{ required: true, message: '请输入验收标准', trigger: 'blur' }]
})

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

const buildSubmitData = (): SmartIotFarmTaskVO => ({
  ...formData.value,
  startTime: toTimestamp(formData.value.startTime),
  endTime: toTimestamp(formData.value.endTime)
})

const handlePlanChange = (value: number) => {
  const plan = planList.value.find((item) => item.id === value)
  if (!plan) return
  formData.value.planName = plan.planName
  formData.value.baseName = plan.baseName
  formData.value.plotName = plan.plotName
  formData.value.cropName = plan.cropName
  formData.value.varietyName = plan.varietyName
  formData.value.categoryName = plan.categoryName
}
const handleDefinitionChange = (value: number) => {
  formData.value.farmTypeName = definitionList.value.find((item) => item.id === value)?.activityName || ''
}
const handleUserChange = (value: number) => {
  formData.value.executorName = userList.value.find((item) => item.id === value)?.nickname || ''
}

const submitForm = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    const submitData = buildSubmitData()
    if (formData.value.id) {
      await SmartIotFarmTaskApi.update(submitData)
      message.success(t('common.updateSuccess'))
    } else {
      await SmartIotFarmTaskApi.create(submitData)
      message.success(t('common.createSuccess'))
    }
    router.push({ path: '/smartfarm/plant/task' })
  } finally {
    loading.value = false
  }
}

const loadData = async () => {
  ;[planList.value, definitionList.value, userList.value] = await Promise.all([
    SmartIotPlantPlanApi.getSimpleList(),
    SmartIotFarmDefinitionApi.getSimpleList(),
    UserApi.getSimpleUserList()
  ])
  const id = Number(route.params.id || route.query.id || 0)
  if (id) {
    loading.value = true
    try {
      const data = await SmartIotFarmTaskApi.get(id)
      formData.value = {
        ...data,
        startTime: toTimestamp(data.startTime),
        endTime: toTimestamp(data.endTime)
      }
    } finally {
      loading.value = false
    }
  }
}

onMounted(loadData)
</script>
