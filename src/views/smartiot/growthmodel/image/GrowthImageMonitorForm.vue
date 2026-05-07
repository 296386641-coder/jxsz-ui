<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="1080px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="记录名称" prop="recordName"><el-input v-model="formData.recordName" /></el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="基地" prop="baseId">
            <el-select v-model="formData.baseId" class="!w-1/1" clearable @change="handleBaseChange">
              <el-option v-for="item in baseOptions" :key="item.id" :label="item.parkName" :value="item.id!" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="地块">
            <el-select v-model="formData.blockId" class="!w-1/1" clearable @change="handleBlockChange">
              <el-option v-for="item in plotOptions" :key="item.id" :label="item.plotName" :value="item.id!" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="品种" prop="varietyName">
            <el-select v-model="formData.varietyName" class="!w-1/1" clearable @change="handleVarietyChange">
              <el-option v-for="item in varietyOptions" :key="item.id" :label="item.varietyName" :value="item.varietyName" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="生长阶段" prop="growthStage">
            <el-select v-model="formData.growthStage" class="!w-1/1">
              <el-option v-for="item in GROWTH_STAGE_OPTIONS" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="状态评估">
            <el-select v-model="formData.growthStatus" class="!w-1/1" clearable>
              <el-option
                v-for="item in GROWTH_STATUS_GRADE_OPTIONS"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="拍摄时间">
            <el-date-picker v-model="formData.shootTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="图像来源">
            <el-select v-model="formData.imageType" class="!w-1/1">
              <el-option v-for="item in GROWTH_CAPTURE_MODE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="设备状态">
            <el-input v-model="formData.deviceStatus" placeholder="预留：在线/离线/维护中" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="长势图像" prop="imageUrl">
            <UploadImgs v-model="imageUrlList" :limit="6" width="120px" height="120px" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="监测维度"><el-input v-model="formData.monitorDimension" placeholder="例如：树冠、花果密度、叶片颜色" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采集位置"><el-input v-model="formData.shootLocation" placeholder="自动带入基地/地块，也可补充机位说明" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="监测描述"><el-input v-model="formData.monitorDesc" type="textarea" :rows="3" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="长势说明"><el-input v-model="formData.trendDescription" type="textarea" :rows="3" /></el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="对比结果(JSON)">
            <el-input v-model="formData.compareResult" type="textarea" :rows="3" placeholder='例如：{"progress":65,"deviation":"局部偏差","advice":"建议关注"}' />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="设备API配置"><el-input v-model="formData.apiConfig" type="textarea" :rows="2" placeholder="预留：URL/账号/密码 JSON" /></el-form-item>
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
import { UploadImgs } from '@/components/UploadFile'
import { SmartIotGrowthImageMonitorApi, SmartIotGrowthImageMonitorVO } from '@/api/smartiot/growthmodel/image'
import { GROWTH_CAPTURE_MODE_OPTIONS, GROWTH_STAGE_OPTIONS, GROWTH_STATUS_GRADE_OPTIONS } from '@/api/smartiot/growthmodel/common'
import { SmartIotParkApi, SmartIotParkPlotVO, SmartIotParkVO } from '@/api/smartiot/park'
import { SmartIotCropApi, SmartIotCropVO } from '@/api/smartiot/crop'

defineOptions({ name: 'SmartIotGrowthImageMonitorForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const baseOptions = ref<SmartIotParkVO[]>([])
const plotOptions = ref<SmartIotParkPlotVO[]>([])
const varietyOptions = ref<SmartIotCropVO[]>([])
const imageUrlList = ref<string[]>([])
const formData = ref<SmartIotGrowthImageMonitorVO>({
  recordName: '',
  baseId: undefined,
  baseName: '',
  blockId: undefined,
  blockName: '',
  varietyId: undefined,
  varietyName: '',
  growthStage: GROWTH_STAGE_OPTIONS[0],
  shootTime: '',
  imageUrl: '',
  imageType: GROWTH_CAPTURE_MODE_OPTIONS[0].value,
  captureMode: GROWTH_CAPTURE_MODE_OPTIONS[0].value,
  monitorDimension: '',
  shootLocation: '',
  monitorDesc: '',
  trendDescription: '',
  growthStatus: 'normal',
  compareResult: '',
  deviceStatus: '',
  apiConfig: '',
  remark: ''
})
const formRules = reactive({
  recordName: [{ required: true, message: '请输入记录名称', trigger: 'blur' }],
  baseId: [{ required: true, message: '请选择基地', trigger: 'change' }],
  varietyName: [{ required: true, message: '请选择品种', trigger: 'change' }],
  growthStage: [{ required: true, message: '请选择生长阶段', trigger: 'change' }]
})
const emit = defineEmits(['success'])

const flattenCrops = (list: SmartIotCropVO[] = []) =>
  list.flatMap((item) => {
    const children = item.children || []
    if (children.length > 0) {
      return flattenCrops(children)
    }
    return item.parentId && item.parentId !== 0 ? [item] : []
  })

const resetForm = () => {
  formData.value = {
    recordName: '',
    baseId: undefined,
    baseName: '',
    blockId: undefined,
    blockName: '',
    varietyId: undefined,
    varietyName: '',
    growthStage: GROWTH_STAGE_OPTIONS[0],
    shootTime: '',
    imageUrl: '',
    imageType: GROWTH_CAPTURE_MODE_OPTIONS[0].value,
    captureMode: GROWTH_CAPTURE_MODE_OPTIONS[0].value,
    monitorDimension: '',
    shootLocation: '',
    monitorDesc: '',
    trendDescription: '',
    growthStatus: 'normal',
    compareResult: '',
    deviceStatus: '',
    apiConfig: '',
    remark: ''
  }
  imageUrlList.value = []
  plotOptions.value = []
  formRef.value?.resetFields()
}

const loadOptions = async () => {
  const [parks, crops] = await Promise.all([SmartIotParkApi.getSimpleList(), SmartIotCropApi.getList()])
  baseOptions.value = parks || []
  varietyOptions.value = flattenCrops(crops || [])
}

const handleBaseChange = async (parkId?: number) => {
  const currentBase = baseOptions.value.find((item) => item.id === parkId)
  formData.value.baseName = currentBase?.parkName || ''
  formData.value.blockId = undefined
  formData.value.blockName = ''
  plotOptions.value = []
  if (parkId) {
    const detail = await SmartIotParkApi.get(parkId)
    plotOptions.value = detail.plotList || []
  }
}

const handleBlockChange = (plotId?: number) => {
  const currentPlot = plotOptions.value.find((item) => item.id === plotId)
  formData.value.blockName = currentPlot?.plotName || ''
  formData.value.shootLocation = [formData.value.baseName, currentPlot?.plotName].filter(Boolean).join(' / ')
}

const handleVarietyChange = (varietyName?: string) => {
  const currentVariety = varietyOptions.value.find((item) => item.varietyName === varietyName)
  formData.value.varietyName = currentVariety?.varietyName || ''
  formData.value.varietyId = currentVariety?.id
}

const parseImageValue = (value?: string) => {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter(Boolean) : []
  } catch {
    return value ? [value] : []
  }
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  await loadOptions()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SmartIotGrowthImageMonitorApi.get(id)
      formData.value.imageType = formData.value.imageType || formData.value.captureMode || GROWTH_CAPTURE_MODE_OPTIONS[0].value
      formData.value.captureMode = formData.value.imageType
      imageUrlList.value = parseImageValue(formData.value.imageUrl)
      if (formData.value.baseId) {
        await handleBaseChange(formData.value.baseId)
      }
    } finally {
      formLoading.value = false
    }
  }
}

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    formData.value.captureMode = formData.value.imageType
    formData.value.imageUrl = JSON.stringify(imageUrlList.value || [])
    if (formType.value === 'create') {
      await SmartIotGrowthImageMonitorApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotGrowthImageMonitorApi.update(formData.value)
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
