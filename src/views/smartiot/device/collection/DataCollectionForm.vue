<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="110px"
    >
      <el-form-item label="设备分类" prop="categoryId">
        <el-tree-select
          v-model="formData.categoryId"
          :data="categoryTree"
          :props="{ label: 'name', value: 'id' }"
          check-strictly
          clearable
          default-expand-all
          node-key="id"
          placeholder="请选择设备分类"
        />
      </el-form-item>
      <el-form-item label="监测类型" prop="monitorType">
        <el-select v-model="formData.monitorType" clearable filterable placeholder="请选择监测类型">
          <el-option v-for="item in monitorTypeOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="设备名称" prop="deviceId">
        <el-select v-model="formData.deviceId" clearable filterable placeholder="请选择设备">
          <el-option
            v-for="item in filteredDeviceOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="采集类型" prop="collectionType">
        <el-select v-model="formData.collectionType" placeholder="请选择采集类型">
          <el-option
            v-for="item in collectionTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="数据值" prop="value">
        <el-select
          v-if="isLampStatusCollection"
          v-model="formData.value"
          placeholder="请选择状态"
        >
          <el-option
            v-for="item in lampStatusValueOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <el-input v-else v-model="formData.value" placeholder="请输入数据值" />
      </el-form-item>
      <el-form-item label="单位" prop="unit">
        <el-input
          v-model="formData.unit"
          :disabled="isLampStatusCollection"
          :placeholder="isLampStatusCollection ? '状态数据无需填写单位' : '请输入单位'"
        />
      </el-form-item>
      <el-form-item label="采集时间" prop="collectTime">
        <el-date-picker
          v-model="formData.collectTime"
          class="!w-full"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          placeholder="请选择采集时间"
        />
      </el-form-item>
      <el-form-item label="基地名称" prop="baseName">
        <el-input v-model="formData.baseName" placeholder="请输入基地名称" />
      </el-form-item>
      <el-form-item label="地块名称" prop="plotName">
        <el-input v-model="formData.plotName" placeholder="请输入地块名称" />
      </el-form-item>
      <template v-if="isPestCollection">
        <el-form-item label="害虫种类" prop="pestType">
          <el-input v-model="formData.pestType" placeholder="请输入害虫种类" />
        </el-form-item>
        <el-form-item label="虫体数量" prop="pestCount">
          <el-input-number v-model="formData.pestCount" class="!w-full" :min="0" />
        </el-form-item>
        <el-form-item label="识别方式" prop="identifyMode">
          <el-select v-model="formData.identifyMode" clearable placeholder="请选择识别方式">
            <el-option
              v-for="item in identifyModeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="采样时间" prop="sampleTime">
          <el-date-picker
            v-model="formData.sampleTime"
            class="!w-full"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="请选择采样时间"
          />
        </el-form-item>
        <el-form-item label="确认时间" prop="confirmTime">
          <el-date-picker
            v-model="formData.confirmTime"
            class="!w-full"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="请选择确认时间"
          />
        </el-form-item>
        <el-form-item label="虫情图片" prop="imageUrl">
          <UploadImg v-model="formData.imageUrl" :height="'100px'" :width="'100px'" />
        </el-form-item>
        <el-form-item label="AI报告摘要" prop="aiReportSummary">
          <el-input
            v-model="formData.aiReportSummary"
            type="textarea"
            placeholder="请输入AI识别报告摘要"
          />
        </el-form-item>
      </template>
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
  SmartIotDeviceCategoryApi,
  SmartIotDeviceCategoryVO
} from '@/api/smartiot/device-category'
import {
  SmartIotDataCollectionApi,
  SmartIotDataCollectionVO,
  SMART_IOT_COLLECTION_TYPE_OPTIONS,
  SMART_IOT_PEST_IDENTIFY_MODE_OPTIONS
} from '@/api/smartiot/collection'
import { UploadImg } from '@/components/UploadFile'

defineOptions({ name: 'SmartIotDataCollectionForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const deviceOptions = ref<SmartIotOptionVO[]>([])
const categoryTree = ref<SmartIotDeviceCategoryVO[]>([])
const collectionTypeOptions = SMART_IOT_COLLECTION_TYPE_OPTIONS
const identifyModeOptions = SMART_IOT_PEST_IDENTIFY_MODE_OPTIONS
const lampStatusTypes = ['诱虫灯状态', '风扇状态']
const lampStatusValueOptions = [
  { label: '开', value: '1' },
  { label: '关', value: '0' }
]
const formData = ref<SmartIotDataCollectionVO>({
  categoryId: undefined,
  monitorType: '',
  collectionType: 'manual',
  value: '',
  collectTime: ''
} as SmartIotDataCollectionVO & { categoryId?: number })
const findCategoryById = (
  list: SmartIotDeviceCategoryVO[],
  id?: number
): SmartIotDeviceCategoryVO | undefined => {
  if (!id) {
    return undefined
  }
  for (const item of list) {
    if (item.id === id) {
      return item
    }
    const matched = findCategoryById(item.children || [], id)
    if (matched) {
      return matched
    }
  }
  return undefined
}
const selectedDevice = computed(() =>
  deviceOptions.value.find((item) => item.id === formData.value.deviceId)
)
const filteredDeviceOptions = computed(() =>
  deviceOptions.value.filter((item) => {
    if (formData.value.categoryId && item.categoryId !== formData.value.categoryId) {
      return false
    }
    return true
  })
)
const monitorTypeOptions = computed(() => {
  const currentCategoryId = formData.value.categoryId || selectedDevice.value?.categoryId
  if (!currentCategoryId) {
    const values: string[] = []
    const walk = (list: SmartIotDeviceCategoryVO[]) => {
      list.forEach((item) => {
        ;(item.monitorTypeList || []).forEach((monitorItem) => {
          const monitorType = monitorItem.monitorType?.trim()
          if (monitorType && !values.includes(monitorType)) {
            values.push(monitorType)
          }
        })
        if (item.children?.length) {
          walk(item.children)
        }
      })
    }
    walk(categoryTree.value)
    return values
  }
  const category = findCategoryById(categoryTree.value, currentCategoryId)
  return (category?.monitorTypeList || [])
    .map((item) => item.monitorType?.trim())
    .filter((item): item is string => !!item)
})
const isPestCollection = computed(() =>
  ['虫情', '虫体种类', '虫体数量'].includes(formData.value.monitorType || '')
)
const isLampStatusCollection = computed(() =>
  lampStatusTypes.includes(formData.value.monitorType || '')
)
const formRules = reactive({
  categoryId: [{ required: true, message: '设备分类不能为空', trigger: 'change' }],
  monitorType: [{ required: true, message: '监测类型不能为空', trigger: 'change' }],
  collectionType: [{ required: true, message: '采集类型不能为空', trigger: 'change' }],
  value: [{ required: true, message: '数据值不能为空', trigger: 'blur' }],
  collectTime: [{ required: true, message: '采集时间不能为空', trigger: 'change' }]
})

const resetForm = () => {
  formData.value = {
    categoryId: undefined,
    monitorType: '',
    collectionType: 'manual',
    value: '',
    collectTime: ''
  } as SmartIotDataCollectionVO & { categoryId?: number }
  formRef.value?.resetFields()
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  categoryTree.value = await SmartIotDeviceCategoryApi.getSimpleDeviceCategoryList()
  deviceOptions.value = await SmartIotDeviceApi.getSimpleDeviceList()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SmartIotDataCollectionApi.getDataCollection(id)
      formData.value.categoryId = selectedDevice.value?.categoryId
    } finally {
      formLoading.value = false
    }
  }
}

watch(
  () => [formData.value.deviceId, monitorTypeOptions.value.join('|')],
  () => {
    if (formData.value.deviceId && selectedDevice.value?.categoryId) {
      formData.value.categoryId = selectedDevice.value.categoryId
    }
    if (
      formData.value.monitorType &&
      monitorTypeOptions.value.length > 0 &&
      !monitorTypeOptions.value.includes(formData.value.monitorType)
    ) {
      formData.value.monitorType = ''
    }
  }
)

watch(
  () => [formData.value.categoryId, filteredDeviceOptions.value.map((item) => item.id).join('|')],
  () => {
    if (
      formData.value.deviceId &&
      !filteredDeviceOptions.value.some((item) => item.id === formData.value.deviceId)
    ) {
      formData.value.deviceId = undefined
    }
  }
)

watch(
  () => formData.value.monitorType,
  () => {
    if (isLampStatusCollection.value) {
      formData.value.unit = ''
      if (!['0', '1'].includes(String(formData.value.value ?? ''))) {
        formData.value.value = '1'
      } else {
        formData.value.value = String(formData.value.value)
      }
      return
    }
  }
)

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const payload = { ...formData.value }
    delete payload.categoryId
    if (formType.value === 'create') {
      await SmartIotDataCollectionApi.createDataCollection(payload)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotDataCollectionApi.updateDataCollection(payload)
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
