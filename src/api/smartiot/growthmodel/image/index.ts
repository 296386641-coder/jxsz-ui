import request from '@/config/axios'

export interface SmartIotGrowthImageMonitorVO {
  id?: number
  recordName: string
  baseId?: number
  baseName?: string
  blockId?: number
  blockName?: string
  varietyId?: number
  varietyName?: string
  growthStage: string
  shootTime?: string
  imageUrl?: string
  imageType?: string
  captureMode?: string
  monitorDimension?: string
  shootLocation?: string
  monitorDesc?: string
  trendDescription?: string
  growthStatus?: string
  compareResult?: string
  deviceId?: number
  deviceStatus?: string
  apiConfig?: string
  remark?: string
  createTime?: string
}

export const SmartIotGrowthImageMonitorApi = {
  getPage: (params: PageParam) =>
    request.get({ url: '/smartiot/growth-image-monitor/page', params }),
  get: (id: number) => request.get({ url: '/smartiot/growth-image-monitor/get?id=' + id }),
  create: (data: SmartIotGrowthImageMonitorVO) =>
    request.post({ url: '/smartiot/growth-image-monitor/create', data }),
  update: (data: SmartIotGrowthImageMonitorVO) =>
    request.put({ url: '/smartiot/growth-image-monitor/update', data }),
  delete: (id: number) => request.delete({ url: '/smartiot/growth-image-monitor/delete?id=' + id })
}
