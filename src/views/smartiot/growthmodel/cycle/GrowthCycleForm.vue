<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="1180px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="品种名称" prop="varietyName">
            <el-input v-model="formData.varietyName" readonly placeholder="请绑定作物" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="品类名称" prop="categoryName">
            <el-input v-model="formData.categoryName" readonly placeholder="请绑定作物" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="绑定作物">
            <el-button plain type="primary" @click="cropBindRef.open()">绑定作物</el-button>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="图片"><UploadImg v-model="formData.imageUrl" /></el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="生长期" prop="growthStage">
            <el-select v-model="formData.growthStage" class="!w-1/1">
              <el-option v-for="item in GROWTH_STAGE_OPTIONS" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="周期(天)" prop="cycleDays">
            <el-input-number v-model="formData.cycleDays" :min="0" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="开始时间">
            <el-date-picker v-model="formData.startTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="结束时间">
            <el-date-picker v-model="formData.endTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="种植顺序">
            <el-input-number v-model="formData.plantingOrder" :min="1" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="生长地点"><el-input v-model="formData.growthLocation" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="环境条件"><el-input v-model="formData.environmentCondition" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="阶段特点"><el-input v-model="formData.feature" type="textarea" :rows="2" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="农事建议"><el-input v-model="formData.farmingAdvice" type="textarea" :rows="2" /></el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="2" /></el-form-item>
        </el-col>
      </el-row>
      <ContentWrap>
        <div class="mb-12px flex items-center justify-between">
          <span class="font-600">周期事项</span>
          <el-button plain type="primary" @click="handleAddItem">新增事项</el-button>
        </div>
        <el-table :data="formData.itemList || []" border>
          <el-table-column label="生长期" min-width="130">
            <template #default="scope">
              <el-select v-model="scope.row.growthStage">
                <el-option v-for="item in GROWTH_STAGE_OPTIONS" :key="item" :label="item" :value="item" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="事项名称" min-width="150">
            <template #default="scope"><el-input v-model="scope.row.itemName" /></template>
          </el-table-column>
          <el-table-column label="事项内容" min-width="180">
            <template #default="scope"><el-input v-model="scope.row.itemContent" type="textarea" :rows="2" /></template>
          </el-table-column>
          <el-table-column label="周期(天)" width="120">
            <template #default="scope"><el-input-number v-model="scope.row.cycleDays" :min="0" class="!w-1/1" /></template>
          </el-table-column>
          <el-table-column label="技术指导文件" min-width="180">
            <template #default="scope"><UploadFile v-model="scope.row.technicalGuidance" :limit="1" /></template>
          </el-table-column>
          <el-table-column label="排序" width="110">
            <template #default="scope"><el-input-number v-model="scope.row.sort" :min="1" class="!w-1/1" /></template>
          </el-table-column>
          <el-table-column label="操作" width="90">
            <template #default="scope"><el-button link type="danger" @click="handleRemoveItem(scope.$index)">删除</el-button></template>
          </el-table-column>
        </el-table>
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
import { UploadFile, UploadImg } from '@/components/UploadFile'
import {
  SmartIotGrowthCycleApi,
  SmartIotGrowthCycleItemVO,
  SmartIotGrowthCycleVO
} from '@/api/smartiot/growthmodel/cycle'
import { GROWTH_STAGE_OPTIONS } from '@/api/smartiot/growthmodel/common'
import CropBindDialog from '../components/CropBindDialog.vue'

defineOptions({ name: 'SmartIotGrowthCycleForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const cropBindRef = ref()
const formData = ref<SmartIotGrowthCycleVO>({
  varietyName: '',
  categoryName: '',
  imageUrl: '',
  growthStage: GROWTH_STAGE_OPTIONS[0],
  cycleDays: 0,
  plantingOrder: 1,
  environmentCondition: '',
  growthLocation: '',
  feature: '',
  farmingAdvice: '',
  remark: '',
  itemList: []
})
const formRules = reactive({
  varietyName: [{ required: true, message: '请先绑定品种', trigger: 'blur' }],
  categoryName: [{ required: true, message: '请先绑定品类', trigger: 'blur' }],
  growthStage: [{ required: true, message: '请选择生长期', trigger: 'change' }]
})
const emit = defineEmits(['success'])

const createEmptyItem = (): SmartIotGrowthCycleItemVO => ({
  growthStage: GROWTH_STAGE_OPTIONS[0],
  itemName: '',
  itemContent: '',
  cycleDays: 0,
  technicalGuidance: '',
  sort: (formData.value.itemList?.length || 0) + 1
})

const resetForm = () => {
  formData.value = {
    varietyName: '',
    categoryName: '',
    imageUrl: '',
    growthStage: GROWTH_STAGE_OPTIONS[0],
    cycleDays: 0,
    plantingOrder: 1,
    environmentCondition: '',
    growthLocation: '',
    feature: '',
    farmingAdvice: '',
    remark: '',
    itemList: []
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
      formData.value = await SmartIotGrowthCycleApi.get(id)
      formData.value.itemList = formData.value.itemList || []
    } finally {
      formLoading.value = false
    }
  }
}

const handleCropBind = (crop: any) => {
  formData.value.varietyName = crop.varietyName
  formData.value.categoryName = crop.categoryName
  if (!formData.value.imageUrl) {
    formData.value.imageUrl = crop.imageUrl || ''
  }
}

const handleAddItem = () => {
  formData.value.itemList = formData.value.itemList || []
  formData.value.itemList.push(createEmptyItem())
}

const handleRemoveItem = (index: number) => {
  formData.value.itemList?.splice(index, 1)
}

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await SmartIotGrowthCycleApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotGrowthCycleApi.update(formData.value)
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
