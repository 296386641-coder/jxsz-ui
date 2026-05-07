<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="1200px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="模型名称" prop="modelName"><el-input v-model="formData.modelName" /></el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="模型类型" prop="modelType">
            <el-select v-model="formData.modelType" class="!w-1/1">
              <el-option v-for="item in GROWTH_MODEL_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="模型版本">
            <el-input v-model="versionLabel" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="绑定作物">
            <el-button plain type="primary" @click="cropBindRef.open()">绑定作物</el-button>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="关联品种" prop="varietyName"><el-input v-model="formData.varietyName" readonly /></el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="关联品类" prop="categoryName"><el-input v-model="formData.categoryName" readonly /></el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="监测参数">
            <el-input v-model="formData.modelField" placeholder="例如：空气温度、土壤湿度、光照强度" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="启停状态">
            <el-switch v-model="formData.status" :active-value="1" :inactive-value="0" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="历史来源">
            <el-input :model-value="historySourceLabel" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="2" /></el-form-item>
        </el-col>
      </el-row>
      <ContentWrap class="metric-wrap">
        <div class="mb-12px flex items-center justify-between">
          <span class="font-600">监测指标阈值</span>
          <el-button plain type="primary" @click="handleAddMetric">新增指标</el-button>
        </div>
        <div class="metric-table-scroll">
          <el-table class="metric-table" :data="formData.metricList || []" border :fit="false">
          <el-table-column label="生长阶段" width="140">
            <template #default="scope">
              <el-select v-model="scope.row.growthStage">
                <el-option v-for="item in GROWTH_STAGE_OPTIONS" :key="item" :label="item" :value="item" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="要素名称" width="160">
            <template #default="scope"><el-input v-model="scope.row.elementName" /></template>
          </el-table-column>
          <el-table-column label="指标说明" width="190">
            <template #default="scope"><el-input v-model="scope.row.indicatorDesc" /></template>
          </el-table-column>
          <el-table-column label="正常范围" width="150">
            <template #default="scope"><el-input v-model="scope.row.indicatorRange" /></template>
          </el-table-column>
          <el-table-column label="指标结果" width="150">
            <template #default="scope"><el-input v-model="scope.row.indicatorResult" /></template>
          </el-table-column>
          <el-table-column label="健康值" width="132">
            <template #default="scope"><el-input-number v-model="scope.row.healthValue" :min="0" :max="100" class="!w-1/1" /></template>
          </el-table-column>
          <el-table-column label="下限值" width="132">
            <template #default="scope"><el-input-number v-model="scope.row.warnLowerLimit" class="!w-1/1" /></template>
          </el-table-column>
          <el-table-column label="上限值" width="132">
            <template #default="scope"><el-input-number v-model="scope.row.warnUpperLimit" class="!w-1/1" /></template>
          </el-table-column>
          <el-table-column label="最优值" width="132">
            <template #default="scope"><el-input-number v-model="scope.row.optimalValue" class="!w-1/1" /></template>
          </el-table-column>
          <el-table-column label="排序" width="120">
            <template #default="scope"><el-input-number v-model="scope.row.sort" :min="1" class="!w-1/1" /></template>
          </el-table-column>
          <el-table-column label="操作" width="90">
            <template #default="scope"><el-button link type="danger" @click="handleRemoveMetric(scope.$index)">删除</el-button></template>
          </el-table-column>
        </el-table>
        </div>
      </ContentWrap>
    </el-form>
    <template #footer>
      <el-button type="primary" :loading="formLoading" @click="submitForm">确定</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
    <CropBindDialog ref="cropBindRef" @success="handleCropBind" />
  </Dialog>
</template>

<script setup lang="ts">
import {
  SmartIotGrowthMetricVO,
  SmartIotGrowthStandardModelApi,
  SmartIotGrowthStandardModelVO
} from '@/api/smartiot/growthmodel/model'
import { GROWTH_MODEL_TYPE_OPTIONS, GROWTH_STAGE_OPTIONS } from '@/api/smartiot/growthmodel/common'
import CropBindDialog from '../components/CropBindDialog.vue'

defineOptions({ name: 'SmartIotGrowthStandardModelForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const cropBindRef = ref()
const formData = ref<SmartIotGrowthStandardModelVO>({
  modelName: '',
  modelType: GROWTH_MODEL_TYPE_OPTIONS[0].value,
  varietyName: '',
  categoryName: '',
  versionNo: 1,
  status: 1,
  sourceModelId: undefined,
  modelField: '',
  remark: '',
  metricList: []
})
const formRules = reactive({
  modelName: [{ required: true, message: '请输入模型名称', trigger: 'blur' }],
  modelType: [{ required: true, message: '请选择模型类型', trigger: 'change' }],
  varietyName: [{ required: true, message: '请先绑定品种', trigger: 'blur' }],
  categoryName: [{ required: true, message: '请先绑定品类', trigger: 'blur' }]
})
const emit = defineEmits(['success'])

const createEmptyMetric = (): SmartIotGrowthMetricVO => ({
  growthStage: GROWTH_STAGE_OPTIONS[0],
  elementName: '',
  indicatorDesc: '',
  indicatorRange: '',
  indicatorResult: '',
  healthValue: 0,
  warnLowerLimit: undefined,
  warnUpperLimit: undefined,
  optimalValue: undefined,
  sort: (formData.value.metricList?.length || 0) + 1
})

const resetForm = () => {
  formData.value = {
    modelName: '',
    modelType: GROWTH_MODEL_TYPE_OPTIONS[0].value,
    varietyName: '',
    categoryName: '',
    versionNo: 1,
    status: 1,
    sourceModelId: undefined,
    modelField: '',
    remark: '',
    metricList: []
  }
  formRef.value?.resetFields()
}

const versionLabel = computed(() => `V${formData.value.versionNo || 1}`)

const historySourceLabel = computed(() => {
  if (!formData.value.sourceModelId) {
    return '初始版本'
  }
  return `复制自模型 #${formData.value.sourceModelId}`
})

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SmartIotGrowthStandardModelApi.get(id)
      formData.value.metricList = formData.value.metricList || []
    } finally {
      formLoading.value = false
    }
  }
}

const handleCropBind = (crop: any) => {
  formData.value.varietyName = crop.varietyName
  formData.value.categoryName = crop.categoryName
}

const handleAddMetric = () => {
  formData.value.metricList = formData.value.metricList || []
  formData.value.metricList.push(createEmptyMetric())
}

const handleRemoveMetric = (index: number) => {
  formData.value.metricList?.splice(index, 1)
}

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await SmartIotGrowthStandardModelApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotGrowthStandardModelApi.update(formData.value)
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

<style scoped>
.metric-wrap :deep(.content-wrap) {
  overflow: hidden;
}

.metric-table-scroll {
  overflow-x: auto;
  overflow-y: hidden;
}

.metric-table {
  min-width: 1528px;
}

.metric-table :deep(.el-input-number) {
  width: 100%;
}

.metric-table :deep(.el-input-number .el-input__wrapper) {
  padding-left: 8px;
  padding-right: 8px;
}

.metric-table :deep(.el-select),
.metric-table :deep(.el-input) {
  width: 100%;
}
</style>
