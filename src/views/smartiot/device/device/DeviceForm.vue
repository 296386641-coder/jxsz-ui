<template>
  <Dialog
    :title="dialogTitle"
    v-model="dialogVisible"
    width="920px"
    scroll
    max-height="680px"
  >
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="110px"
    >
      <el-form-item label="设备编号" prop="deviceNo">
        <el-input v-model="formData.deviceNo" placeholder="请输入设备编号" />
      </el-form-item>
      <el-form-item label="设备名称" prop="deviceName">
        <el-input v-model="formData.deviceName" placeholder="请输入设备名称" />
      </el-form-item>
      <el-form-item label="设备点位" prop="pointName">
        <el-input v-model="formData.pointName" placeholder="请输入设备点位" />
      </el-form-item>
      <el-form-item label="设备类型" prop="categoryId">
        <el-tree-select
          v-model="formData.categoryId"
          :data="categoryTree"
          :props="{ label: 'name', value: 'id' }"
          check-strictly
          clearable
          default-expand-all
          node-key="id"
          placeholder="请选择设备类型"
        />
      </el-form-item>
      <el-form-item label="监测类型" prop="monitorType">
        <el-select
          v-model="monitorTypeMulti"
          multiple
          collapse-tags
          collapse-tags-tooltip
          clearable
          filterable
          placeholder="请选择监测类型（可多选）"
          class="!w-1/1"
        >
          <el-option v-for="item in monitorTypeOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="通道号" prop="channelNo">
        <el-input v-model="formData.channelNo" placeholder="请输入通道号" />
      </el-form-item>
      <el-form-item label="设备状态" prop="onlineStatus">
        <el-select v-model="formData.onlineStatus" placeholder="请选择设备状态">
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="设备图片" prop="picUrl">
        <UploadImg v-model="formData.picUrl" :height="'100px'" :width="'100px'" />
      </el-form-item>
      <el-form-item label="设备所属地块" prop="plotId">
        <div class="flex w-full items-center gap-2">
          <el-input :model-value="plotDisplayName" class="flex-1" readonly placeholder="请选择基地及地块" />
          <el-button type="primary" plain @click="openPlotDialog">选择地块</el-button>
        </div>
      </el-form-item>
      <template v-if="isPestDevice">
        <el-form-item label="诱虫方式" prop="trapMode">
          <el-select v-model="formData.trapMode" clearable placeholder="请选择诱虫方式">
            <el-option v-for="item in trapModeOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="供电方式" prop="powerMode">
          <el-select v-model="formData.powerMode" clearable placeholder="请选择供电方式">
            <el-option v-for="item in powerModeOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="功能配置">
          <div class="flex items-center gap-4">
            <el-switch
              v-model="formData.cameraEnabled"
              inline-prompt
              active-text="摄像头"
              inactive-text="摄像头"
            />
            <el-switch
              v-model="formData.aiEnabled"
              inline-prompt
              active-text="AI识别"
              inactive-text="AI识别"
            />
          </div>
        </el-form-item>
      </template>
      <el-form-item label="设备位置" prop="longitude">
        <div class="flex w-full items-center gap-2">
          <el-input v-model="formData.longitude" class="flex-1" placeholder="经度">
            <template #prepend>经度</template>
          </el-input>
          <el-input v-model="formData.latitude" class="flex-1" placeholder="纬度">
            <template #prepend>纬度</template>
          </el-input>
          <el-button type="primary" @click="openMapDialog">地图选点</el-button>
        </div>
      </el-form-item>
      <el-form-item label="位置描述" prop="address">
        <el-input v-model="formData.address" placeholder="请输入位置描述" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary" :disabled="formLoading" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
  <DevicePlotSelectDialog ref="plotDialogRef" @confirm="handlePlotConfirm" />
  <DeviceLocationMapDialog ref="mapDialogRef" @confirm="handleMapConfirm" />
</template>

<script setup lang="ts">
import { UploadImg } from '@/components/UploadFile'
import {
  SmartIotDeviceApi,
  SmartIotDeviceVO,
  SMART_IOT_ONLINE_STATUS_OPTIONS,
  SMART_IOT_PEST_POWER_MODE_OPTIONS,
  SMART_IOT_PEST_TRAP_MODE_OPTIONS
} from '@/api/smartiot/device'
import {
  SmartIotDeviceCategoryApi,
  SmartIotDeviceCategoryVO
} from '@/api/smartiot/device-category'
import DevicePlotSelectDialog from './DevicePlotSelectDialog.vue'
import DeviceLocationMapDialog from './DeviceLocationMapDialog.vue'
import {
  joinDeviceMonitorTypes,
  splitDeviceMonitorTypes
} from '@/utils/smartiot/deviceMonitorType'

defineOptions({ name: 'SmartIotDeviceForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const mapDialogRef = ref()
const plotDialogRef = ref()
const categoryTree = ref<SmartIotDeviceCategoryVO[]>([])
const statusOptions = SMART_IOT_ONLINE_STATUS_OPTIONS
const trapModeOptions = SMART_IOT_PEST_TRAP_MODE_OPTIONS
const powerModeOptions = SMART_IOT_PEST_POWER_MODE_OPTIONS
const pestMonitorTypes = ['虫情', '虫体种类', '虫体数量', '诱虫灯状态', '风扇状态']
const formData = ref<SmartIotDeviceVO>({
  deviceNo: '',
  deviceName: '',
  pointName: '',
  parkId: undefined,
  parkName: '',
  plotId: undefined,
  plotName: '',
  monitorType: '',
  channelNo: '',
  onlineStatus: 1,
  cameraEnabled: false,
  aiEnabled: false,
  address: '',
  remark: ''
})
const plotDisplayName = computed(() => {
  const values = [formData.value.parkName, formData.value.plotName].filter(Boolean)
  return values.join(' / ')
})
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
const monitorTypeOptions = computed(() => {
  const category = findCategoryById(categoryTree.value, formData.value.categoryId)
  return (category?.monitorTypeList || [])
    .map((item) => item.monitorType?.trim())
    .filter((item): item is string => !!item)
})
const currentCategory = computed(() =>
  findCategoryById(categoryTree.value, formData.value.categoryId)
)
const selectedMonitorTypes = computed(() => splitDeviceMonitorTypes(formData.value.monitorType))

const monitorTypeMulti = computed({
  get: () => selectedMonitorTypes.value,
  set: (val: string[]) => {
    formData.value.monitorType = joinDeviceMonitorTypes(val || [])
  }
})

const isPestDevice = computed(() => {
  if (currentCategory.value?.name === '物联网杀虫灯' || currentCategory.value?.name === '虫情监测设备') {
    return true
  }
  return selectedMonitorTypes.value.some((t) => pestMonitorTypes.includes(t))
})
const formRules = reactive({
  deviceNo: [{ required: true, message: '设备编号不能为空', trigger: 'blur' }],
  deviceName: [{ required: true, message: '设备名称不能为空', trigger: 'blur' }],
  categoryId: [{ required: true, message: '设备类型不能为空', trigger: 'change' }],
  monitorType: [
    {
      required: true,
      validator: (_rule: unknown, _value: unknown, callback: (e?: Error) => void) => {
        if (selectedMonitorTypes.value.length > 0) {
          callback()
          return
        }
        callback(new Error('请至少选择一个监测类型'))
      },
      trigger: 'change'
    }
  ]
})

const resetForm = () => {
  formData.value = {
    deviceNo: '',
    deviceName: '',
    pointName: '',
    parkId: undefined,
    parkName: '',
    plotId: undefined,
    plotName: '',
    monitorType: '',
    channelNo: '',
    onlineStatus: 1,
    cameraEnabled: false,
    aiEnabled: false,
    address: '',
    remark: ''
  }
  formRef.value?.resetFields()
}

const openMapDialog = () => {
  if (!formData.value.plotId) {
    message.warning('请先选择设备所属地块')
    return
  }
  mapDialogRef.value?.open({
    parkId: formData.value.parkId,
    parkName: formData.value.parkName,
    plotId: formData.value.plotId,
    plotName: formData.value.plotName,
    longitude: formData.value.longitude ? Number(formData.value.longitude) : undefined,
    latitude: formData.value.latitude ? Number(formData.value.latitude) : undefined
  })
}

const openPlotDialog = () => {
  plotDialogRef.value?.open({
    parkId: formData.value.parkId,
    plotId: formData.value.plotId
  })
}

const handlePlotConfirm = (data: {
  parkId?: number
  parkName?: string
  plotId?: number
  plotName?: string
  displayName: string
}) => {
  formData.value.parkId = data.parkId
  formData.value.parkName = data.parkName
  formData.value.plotId = data.plotId
  formData.value.plotName = data.plotName
}

const handleMapConfirm = (data: { longitude: string; latitude: string }) => {
  formData.value.longitude = data.longitude
  formData.value.latitude = data.latitude
}

watch(
  () => [formData.value.categoryId, monitorTypeOptions.value.join('|')],
  () => {
    const allowed = new Set(monitorTypeOptions.value)
    const next = selectedMonitorTypes.value.filter((t) => allowed.has(t))
    formData.value.monitorType = joinDeviceMonitorTypes(next)
  }
)

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  categoryTree.value = await SmartIotDeviceCategoryApi.getSimpleDeviceCategoryList()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SmartIotDeviceApi.getDevice(id)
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
      await SmartIotDeviceApi.createDevice(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotDeviceApi.updateDevice(formData.value)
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
