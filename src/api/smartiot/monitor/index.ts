import request from '@/config/axios'
import { SMART_IOT_ONLINE_STATUS_OPTIONS } from '@/api/smartiot/device'

export interface SmartIotOnlineMonitorVO {
  id?: number
  deviceId?: number
  deviceName?: string
  deviceType?: string
  monitorType?: string
  connectionType?: string
  status?: number
  remark?: string
  createTime?: Date | string
}

export const SMART_IOT_CONNECTION_TYPE_OPTIONS = [
  { label: '长连接设备', value: 'long' },
  { label: '无连接设备', value: 'none' }
]

export { SMART_IOT_ONLINE_STATUS_OPTIONS }

export const SmartIotOnlineMonitorApi = {
  getOnlineMonitorPage: async (params: any) => {
    return await request.get({ url: '/smartiot/online-monitor/page', params })
  },

  getOnlineMonitor: async (id: number) => {
    return await request.get<SmartIotOnlineMonitorVO>({
      url: '/smartiot/online-monitor/get',
      params: { id }
    })
  },

  createOnlineMonitor: async (data: SmartIotOnlineMonitorVO) => {
    return await request.post({ url: '/smartiot/online-monitor/create', data })
  },

  updateOnlineMonitor: async (data: SmartIotOnlineMonitorVO) => {
    return await request.put({ url: '/smartiot/online-monitor/update', data })
  },

  deleteOnlineMonitor: async (id: number) => {
    return await request.delete({ url: '/smartiot/online-monitor/delete', params: { id } })
  }
}
