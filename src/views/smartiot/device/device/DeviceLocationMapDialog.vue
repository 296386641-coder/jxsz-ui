<template>
  <Dialog v-model="dialogVisible" title="地图选点" width="min(1400px, 96vw)">
    <div v-loading="dialogLoading" class="device-location-dialog">
      <div class="device-location-dialog__toolbar">
        <div>
          <div class="device-location-dialog__title">设备点位选择</div>
          <div class="device-location-dialog__subtitle">
            地图会聚焦当前设备所属地块，并展示基地、地块围栏与名称。单击地图即可选点。
          </div>
        </div>
        <div class="device-location-dialog__summary">
          <span>所属基地：{{ context.parkName || '-' }}</span>
          <span>所属地块：{{ context.plotName || '-' }}</span>
          <span>当前坐标：{{ pickedLocationText }}</span>
        </div>
      </div>

      <div class="device-location-dialog__map">
        <TianDiTuMap
          :features="mapFeatures"
          :active-id="activeFeatureId"
          :marker="mapMarker"
          :pick-mode="true"
          :status-text="statusText"
          @pick="handlePick"
        />
      </div>
    </div>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :disabled="!pickedPoint" @click="handleConfirm">确定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { SmartIotParkApi, SmartIotParkPlotVO, SmartIotParkVO } from '@/api/smartiot/park'
import TianDiTuMap from '@/views/smartiot/base/park/TianDiTuMap.vue'
import { parseParkMapMeta } from '@/views/smartiot/base/park/parkMap'

defineOptions({ name: 'DeviceLocationMapDialog' })

const dialogVisible = ref(false)
const dialogLoading = ref(false)
const pickedPoint = ref<{ longitude: number; latitude: number }>()
const context = ref<{
  parkId?: number
  parkName?: string
  plotId?: number
  plotName?: string
  park?: SmartIotParkVO
  plot?: SmartIotParkPlotVO
  initLongitude?: number
  initLatitude?: number
}>({})

const pickedLocationText = computed(() => {
  if (!pickedPoint.value) {
    return '-'
  }
  return `${pickedPoint.value.longitude.toFixed(6)}, ${pickedPoint.value.latitude.toFixed(6)}`
})

const mapFeatures = computed(() => {
  const parkPolygon = parseParkMapMeta(context.value.park?.mapAddress).parkPolygon || ''
  const plotPolygon = context.value.plot?.areaPolygon || context.value.plot?.coordinates || ''
  return [
    context.value.parkName
      ? {
          id: 'park',
          name: context.value.parkName,
          polygon: parkPolygon,
          color: '#2563eb',
          fillColor: '#bfdbfe',
          labelColor: '#1d4ed8',
          type: 'park' as const
        }
      : undefined,
    context.value.plotName
      ? {
          id: 'plot',
          name: context.value.plotName,
          polygon: plotPolygon,
          color: '#ea580c',
          fillColor: '#fdba74',
          labelColor: '#c2410c',
          type: 'plot' as const
        }
      : undefined
  ].filter(Boolean)
})

const activeFeatureId = computed(() => (context.value.plotName ? 'plot' : 'park'))

const mapMarker = computed(() => ({
  longitude: pickedPoint.value?.longitude || context.value.initLongitude,
  latitude: pickedPoint.value?.latitude || context.value.initLatitude,
  name: context.value.plotName || context.value.parkName || '设备位置'
}))

const statusText = computed(() => {
  if (pickedPoint.value) {
    return `已选择坐标：${pickedPoint.value.longitude.toFixed(6)}, ${pickedPoint.value.latitude.toFixed(6)}`
  }
  return `当前聚焦：${context.value.plotName || context.value.parkName || '设备所属地块'}`
})

const open = async (payload: {
  parkId?: number
  parkName?: string
  plotId?: number
  plotName?: string
  longitude?: number
  latitude?: number
}) => {
  if (!payload.plotId) {
    throw new Error('请先选择设备所属地块')
  }
  dialogVisible.value = true
  dialogLoading.value = true
  pickedPoint.value =
    payload.longitude !== undefined && payload.latitude !== undefined
      ? {
          longitude: Number(payload.longitude),
          latitude: Number(payload.latitude)
        }
      : undefined
  try {
    const park = payload.parkId ? await SmartIotParkApi.get(payload.parkId) : undefined
    const plot = park?.plotList?.find((item) => item.id === payload.plotId)
    context.value = {
      parkId: payload.parkId,
      parkName: park?.parkName || payload.parkName,
      plotId: payload.plotId,
      plotName: plot?.plotName || payload.plotName,
      park,
      plot,
      initLongitude: payload.longitude,
      initLatitude: payload.latitude
    }
  } finally {
    dialogLoading.value = false
  }
}

const handlePick = (payload: { lng: number; lat: number }) => {
  pickedPoint.value = {
    longitude: payload.lng,
    latitude: payload.lat
  }
}

const emit = defineEmits<{
  (
    e: 'confirm',
    payload: {
      longitude: string
      latitude: string
    }
  ): void
}>()

const handleConfirm = () => {
  if (!pickedPoint.value) {
    return
  }
  emit('confirm', {
    longitude: String(pickedPoint.value.longitude),
    latitude: String(pickedPoint.value.latitude)
  })
  dialogVisible.value = false
}

defineExpose({ open })
</script>

<style scoped>
.device-location-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.device-location-dialog__toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.device-location-dialog__title {
  font-size: 18px;
  font-weight: 600;
  color: #1e3a8a;
}

.device-location-dialog__subtitle,
.device-location-dialog__summary {
  color: #64748b;
  font-size: 13px;
}

.device-location-dialog__summary {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.device-location-dialog__map {
  min-height: 560px;
}

@media (max-width: 768px) {
  .device-location-dialog__toolbar {
    flex-direction: column;
  }
}
</style>
