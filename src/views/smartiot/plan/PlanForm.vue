<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="920px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="计划名称" prop="planName"><el-input v-model="formData.planName" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="基地名称" prop="baseName">
            <el-select v-model="formData.baseName" class="!w-1/1" filterable @change="handleParkChange">
              <el-option v-for="item in parkOptions" :key="item.id" :label="item.parkName" :value="item.parkName" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="地块名称" prop="plotName">
            <el-select v-model="formData.plotName" class="!w-1/1" filterable @change="handlePlotChange">
              <el-option v-for="item in filteredPlotOptions" :key="item.parkId + '-' + item.plotName" :label="item.plotName" :value="item.plotName" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="种植面积(亩)" prop="plantingAreaMu">
            <el-input-number
              v-model="formData.plantingAreaMu"
              :min="0"
              :precision="2"
              class="!w-1/1"
              placeholder="选择地块后自动带出面积，可改"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="品类名称" prop="categoryName"><el-input v-model="formData.categoryName" @change="syncImageByCropInfo" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="品种名称" prop="varietyName"><el-input v-model="formData.varietyName" @change="syncImageByCropInfo" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="计划编号" prop="batchNo"><el-input v-model="formData.batchNo" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="预计产量(公斤)" prop="expectedYield">
            <el-input-number v-model="formData.expectedYield" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="预计单价(元/公斤)" prop="expectedUnitPrice">
            <el-input-number v-model="formData.expectedUnitPrice" :min="0" :precision="4" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="预计产值(万元)" prop="outputValue">
            <el-input-number v-model="formData.outputValue" :min="0" :precision="4" disabled class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="开始时间" prop="startTime">
            <el-date-picker
              v-model="formData.startTime"
              type="datetime"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结束时间" prop="endTime">
            <el-date-picker
              v-model="formData.endTime"
              type="datetime"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="计划状态" prop="status">
            <el-select v-model="formData.status" class="!w-1/1">
              <el-option v-for="item in PLAN_STATUS_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采收状态" prop="harvestStatus">
            <el-select v-model="formData.harvestStatus" class="!w-1/1">
              <el-option v-for="item in PLAN_HARVEST_STATUS_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="作物图片" prop="imageUrl"><UploadImg v-model="formData.imageUrl" /></el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="2" /></el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button type="primary" @click="submitForm" :loading="formLoading">确定</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { UploadImg } from '@/components/UploadFile'
import {
  PLAN_HARVEST_STATUS_OPTIONS,
  PLAN_STATUS_OPTIONS,
  SmartIotPlantPlanApi,
  SmartIotPlantPlanVO
} from '@/api/smartiot/plan'
import { AgriCropOption, AgriPlotOption, loadAgriCropOptions, loadAgriParkPlotOptions } from '@/views/smartiot/base/agriRelation'
import { SmartIotParkVO } from '@/api/smartiot/park'

defineOptions({ name: 'SmartIotPlanForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const parkOptions = ref<SmartIotParkVO[]>([])
const plotOptions = ref<AgriPlotOption[]>([])
const cropOptions = ref<AgriCropOption[]>([])
const selectedCropKey = ref('')
const formData = ref<SmartIotPlantPlanVO>({
  planName: '',
  varietyName: '',
  categoryName: '',
  cropName: '',
  imageUrl: '',
  baseName: '',
  plotName: '',
  plantingAreaMu: undefined as number | undefined,
  unit: '',
  expectedYield: 0,
  expectedUnitPrice: 0,
  outputValue: 0,
  startTime: '',
  endTime: '',
  batchNo: '',
  qrCode: '',
  modelEnabled: false,
  harvestStatus: 0,
  status: 1,
  remark: ''
})
const formRules = reactive({
  planName: [{ required: true, message: '请输入计划名称', trigger: 'blur' }],
  varietyName: [{ required: true, message: '请输入品种名称', trigger: 'blur' }],
  categoryName: [{ required: true, message: '请输入品类名称', trigger: 'blur' }],
  baseName: [{ required: true, message: '请输入基地名称', trigger: 'blur' }],
  plotName: [{ required: true, message: '请输入地块名称', trigger: 'blur' }],
  unit: [{ required: true, message: '请输入单位', trigger: 'blur' }],
  expectedYield: [{ required: true, message: '请输入预计产量', trigger: 'blur' }],
  expectedUnitPrice: [{ required: true, message: '请输入预计单价', trigger: 'blur' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
  batchNo: [{ required: true, message: '请输入批次号', trigger: 'blur' }]
})

const emit = defineEmits(['success'])

const filteredPlotOptions = computed(() =>
  plotOptions.value.filter((item) => item.parkName === formData.value.baseName)
)

/** 预计产值（万元）= 预计产量(kg)×预计单价(元/kg)÷10000 */
const syncOutputValueWan = () => {
  const y = Number(formData.value.expectedYield)
  const u = Number(formData.value.expectedUnitPrice)
  if (!Number.isFinite(y) || !Number.isFinite(u) || y < 0 || u < 0) {
    formData.value.outputValue = 0
    return
  }
  formData.value.outputValue = Number(((y * u) / 10000).toFixed(4))
}

watch(
  () => [formData.value.expectedYield, formData.value.expectedUnitPrice],
  () => {
    syncOutputValueWan()
  },
  { immediate: true }
)

const buildCropKey = (categoryName?: string, varietyName?: string) =>
  `${(categoryName || '').trim()}||${(varietyName || '').trim()}`

const findCropOption = (categoryName?: string, varietyName?: string) =>
  cropOptions.value.find((item) => buildCropKey(item.categoryName, item.varietyName) === buildCropKey(categoryName, varietyName))

const syncCropSelection = (categoryName?: string, varietyName?: string) => {
  selectedCropKey.value = categoryName && varietyName ? buildCropKey(categoryName, varietyName) : ''
}

const applyCropOption = (crop?: AgriCropOption) => {
  formData.value.cropName = crop?.cropName || formData.value.categoryName || ''
  formData.value.categoryName = crop?.categoryName || ''
  formData.value.varietyName = crop?.varietyName || ''
  if (crop?.imageUrl) {
    formData.value.imageUrl = crop.imageUrl
  }
  syncCropSelection(crop?.categoryName, crop?.varietyName)
}

const syncImageByCropInfo = () => {
  const crop = findCropOption(formData.value.categoryName, formData.value.varietyName)
  syncCropSelection(formData.value.categoryName, formData.value.varietyName)
  formData.value.cropName = formData.value.categoryName || ''
  if (crop?.imageUrl) {
    formData.value.imageUrl = crop.imageUrl
  }
}

const applyPlantingAreaFromPlot = (plot: AgriPlotOption) => {
  const raw = plot.area
  if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
    const n = Number(raw)
    if (Number.isFinite(n) && n >= 0) {
      formData.value.plantingAreaMu = Number(n.toFixed(2))
      return
    }
  }
  formData.value.plantingAreaMu = undefined
}

const handleParkChange = () => {
  formData.value.plotName = ''
  formData.value.plantingAreaMu = undefined
  applyCropOption()
}

const handlePlotChange = (_value: string) => {
  const plot = filteredPlotOptions.value.find((item) => item.plotName === formData.value.plotName)
  if (!plot) {
    formData.value.plantingAreaMu = undefined
    return
  }
  applyPlantingAreaFromPlot(plot)
  if (plot.categoryName && plot.varietyName) {
    applyCropOption(findCropOption(plot.categoryName, plot.varietyName))
    return
  }
  applyCropOption()
}

const loadRelationOptions = async () => {
  const [{ parkOptions: parkList, plotOptions: plotList }, cropList] = await Promise.all([
    loadAgriParkPlotOptions(),
    loadAgriCropOptions()
  ])
  parkOptions.value = parkList
  plotOptions.value = plotList
  cropOptions.value = cropList
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  formLoading.value = true
  try {
    await loadRelationOptions()
    if (id) {
      formData.value = await SmartIotPlantPlanApi.get(id)
      const y = Number(formData.value.expectedYield)
      const unitNum = Number(formData.value.expectedUnitPrice)
      const hasUnit = Number.isFinite(unitNum) && unitNum > 0
      if (!hasUnit && y > 0) {
        const ow = Number(formData.value.outputValue)
        if (Number.isFinite(ow) && ow >= 0) {
          formData.value.expectedUnitPrice = Number(((ow * 10000) / y).toFixed(4))
        }
      }
      syncCropSelection(formData.value.categoryName, formData.value.varietyName)
      syncImageByCropInfo()
      syncOutputValueWan()
      // 编辑时若尚无种植面积，按当前基地+地块名称从选项补一次
      const plot = plotOptions.value.find(
        (p) => p.parkName === formData.value.baseName && p.plotName === formData.value.plotName
      )
      if (plot && formData.value.plantingAreaMu == null) {
        applyPlantingAreaFromPlot(plot)
      }
      return
    }
  } finally {
    formLoading.value = false
  }
}
defineExpose({ open })

const submitForm = async () => {
  formData.value.cropName = formData.value.categoryName || ''
  await formRef.value.validate()
  if (!formData.value.categoryName || !formData.value.varietyName) {
    message.warning('请选择已关联作物的地块，系统会自动带出品类和品种')
    return
  }
  formLoading.value = true
  try {
    formData.value.cropName = formData.value.categoryName
    formData.value.unit = '公斤'
    formData.value.qrCode = formData.value.batchNo
    formData.value.modelEnabled = false
    if (formType.value === 'create') {
      await SmartIotPlantPlanApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotPlantPlanApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const resetForm = () => {
  selectedCropKey.value = ''
  formData.value = {
    planName: '',
    varietyName: '',
    categoryName: '',
    cropName: '',
    imageUrl: '',
    baseName: '',
    plotName: '',
    plantingAreaMu: undefined as number | undefined,
    unit: '公斤',
    expectedYield: 0,
    expectedUnitPrice: 0,
    outputValue: 0,
    startTime: '',
    endTime: '',
    batchNo: '',
    qrCode: '',
    modelEnabled: false,
    harvestStatus: 0,
    status: 1,
    remark: ''
  }
  formRef.value?.resetFields()
}
</script>
