import request from '@/config/axios'

export interface SmartIotDeviceVO {
  id?: number
  deviceNo: string
  deviceName: string
  pointName?: string
  categoryId?: number
  categoryName?: string
  parkId?: number
  parkName?: string
  plotId?: number
  plotName?: string
  monitorType: string
  channelNo?: string
  longitude?: number | string
  latitude?: number | string
  onlineStatus?: number
  picUrl?: string
  address?: string
  trapMode?: string
  powerMode?: string
  cameraEnabled?: boolean
  aiEnabled?: boolean
  remark?: string
  createTime?: Date | string
}

export interface SmartIotOptionVO {
  id: number
  name: string
  categoryId?: number
  categoryName?: string
  monitorType?: string
  channelNo?: string
  deviceNo?: string
  picUrl?: string
}

export const SMART_IOT_MONITOR_TYPE_OPTIONS = [
  '空气温度',
  '空气湿度',
  '光照强度',
  '雨量',
  '风速',
  '风向',
  '气压',
  '二氧化碳浓度',
  '土壤温度',
  '土壤湿度',
  '土壤氮',
  '土壤磷',
  '土壤钾',
  '水质',
  '虫情',
  '虫体种类',
  '虫体数量',
  '诱虫灯状态',
  '风扇状态',
  '生长记录',
  '视频监控'
]

export const SMART_IOT_PEST_TRAP_MODE_OPTIONS = ['光学诱虫', '生物信息素诱虫']

export const SMART_IOT_PEST_POWER_MODE_OPTIONS = ['220VAC', '太阳能']

export const SMART_IOT_ONLINE_STATUS_OPTIONS = [
  { label: '在线', value: 1, type: 'success' },
  { label: '异常', value: 2, type: 'warning' },
  { label: '离线', value: 3, type: 'danger' }
]

/**
 * 列表接口里 onlineStatus 可能被序列化为字符串（如 "1"），严格 === 1 会误判为离线。
 * 与设备总览卡片统计口径统一为数值 1/2/3。
 */
export const normalizeSmartIotOnlineStatus = (value: unknown): 1 | 2 | 3 => {
  const n = Number(value)
  if (n === 1) return 1
  if (n === 2) return 2
  if (n === 3) return 3
  return 3
}

export const SmartIotDeviceApi = {
  getDevicePage: async (params: any) => {
    return await request.get({ url: '/smartiot/device/page', params })
  },

  getDevice: async (id: number) => {
    return await request.get<SmartIotDeviceVO>({ url: '/smartiot/device/get', params: { id } })
  },

  createDevice: async (data: SmartIotDeviceVO) => {
    return await request.post({ url: '/smartiot/device/create', data })
  },

  updateDevice: async (data: SmartIotDeviceVO) => {
    return await request.put({ url: '/smartiot/device/update', data })
  },

  deleteDevice: async (id: number) => {
    return await request.delete({ url: '/smartiot/device/delete', params: { id } })
  },

  getSimpleDeviceList: async () => {
    return await request.get<SmartIotOptionVO[]>({ url: '/smartiot/device/simple-list' })
  }
}
