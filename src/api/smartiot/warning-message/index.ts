import request from '@/config/axios'
import { SMART_IOT_WARNING_LEVEL_OPTIONS } from '@/api/smartiot/warning-rule'

export interface SmartIotWarningMessageVO {
  id?: number
  deviceName?: string
  warningType?: string
  level?: string
  message?: string
  currentValue?: number | string
  thresholdValue?: string
  warningTime?: string
  status?: number
  processTime?: string
  processUser?: string
  processInfo?: string
}

export const SMART_IOT_WARNING_MESSAGE_STATUS_OPTIONS = [
  { label: '待处理', value: 0, type: 'danger' },
  { label: '处理中', value: 1, type: 'warning' },
  { label: '已处理', value: 2, type: 'success' }
]

export { SMART_IOT_WARNING_LEVEL_OPTIONS }

export const SmartIotWarningMessageApi = {
  getWarningMessagePage: async (params: any) => {
    return await request.get({ url: '/smartiot/warning-message/page', params })
  },

  getWarningMessage: async (id: number) => {
    return await request.get<SmartIotWarningMessageVO>({
      url: '/smartiot/warning-message/get',
      params: { id }
    })
  },

  processWarningMessage: async (data: SmartIotWarningMessageVO) => {
    return await request.put({ url: '/smartiot/warning-message/process', data })
  }
}
