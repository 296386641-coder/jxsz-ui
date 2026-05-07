import request from '@/config/axios'
import { SMART_IOT_MONITOR_TYPE_OPTIONS } from '@/api/smartiot/device'

export interface SmartIotDataCollectionVO {
  id?: number
  categoryId?: number
  monitorType: string
  deviceId?: number
  deviceName?: string
  collectionType: string
  value: number | string
  unit?: string
  collectTime?: string
  baseName?: string
  plotName?: string
  pestType?: string
  pestCount?: number
  identifyMode?: string
  sampleTime?: string
  confirmTime?: string
  imageUrl?: string
  aiReportSummary?: string
  remark?: string
  createTime?: Date | string
}

export const SMART_IOT_COLLECTION_TYPE_OPTIONS = [
  { label: '手动录入', value: 'manual' },
  { label: '设备采集', value: 'device' },
  { label: '接口同步', value: 'api' }
]

export const SMART_IOT_PEST_IDENTIFY_MODE_OPTIONS = [
  { label: 'AI自动识别', value: 'ai' },
  { label: '人工补录', value: 'manual' }
]

export { SMART_IOT_MONITOR_TYPE_OPTIONS }

export const SmartIotDataCollectionApi = {
  getDataCollectionPage: async (params: any) => {
    return await request.get({ url: '/smartiot/data-collection/page', params })
  },

  getDataCollection: async (id: number) => {
    return await request.get<SmartIotDataCollectionVO>({
      url: '/smartiot/data-collection/get',
      params: { id }
    })
  },

  createDataCollection: async (data: SmartIotDataCollectionVO) => {
    return await request.post({ url: '/smartiot/data-collection/create', data })
  },

  updateDataCollection: async (data: SmartIotDataCollectionVO) => {
    return await request.put({ url: '/smartiot/data-collection/update', data })
  },

  deleteDataCollection: async (id: number) => {
    return await request.delete({ url: '/smartiot/data-collection/delete', params: { id } })
  }
}
