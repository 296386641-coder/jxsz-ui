import request from '@/config/axios'

export interface SmartIotGrowthWarningVO {
  id?: number
  ruleName: string
  ruleType: string
  modelId?: number
  growthStage?: string
  elementName?: string
  optimalValue?: number
  lowerLimit?: number
  upperLimit?: number
  warningLevel?: string
  warningMsg?: string
  notifyWay?: string
  responsibleUser?: string
  conditionDesc?: string
  dataSource?: string
  status?: number
  remark?: string
  createTime?: string
}

export interface SmartIotGrowthWarningRecordVO {
  id?: number
  ruleId?: number
  deviceId?: number
  baseId?: number
  baseName?: string
  blockId?: number
  blockName?: string
  warningType?: string
  warningLevel?: string
  warningInfo?: string
  currentValue?: number
  thresholdValue?: number
  warningTime?: string
  handleStatus?: string
  handleTime?: string
  handler?: string
  handleResult?: string
  handleImage?: string
  createTime?: string
}

export const SmartIotGrowthWarningApi = {
  getPage: (params: PageParam) => request.get({ url: '/smartiot/growth-warning/page', params }),
  get: (id: number) => request.get({ url: '/smartiot/growth-warning/get?id=' + id }),
  create: (data: SmartIotGrowthWarningVO) => request.post({ url: '/smartiot/growth-warning/create', data }),
  update: (data: SmartIotGrowthWarningVO) => request.put({ url: '/smartiot/growth-warning/update', data }),
  delete: (id: number) => request.delete({ url: '/smartiot/growth-warning/delete?id=' + id })
}

export const SmartIotGrowthWarningRecordApi = {
  getPage: (params: PageParam) => request.get({ url: '/smartiot/growth-warning-record/page', params }),
  get: (id: number) => request.get({ url: '/smartiot/growth-warning-record/get?id=' + id }),
  create: (data: SmartIotGrowthWarningRecordVO) =>
    request.post({ url: '/smartiot/growth-warning-record/create', data }),
  update: (data: SmartIotGrowthWarningRecordVO) =>
    request.put({ url: '/smartiot/growth-warning-record/update', data }),
  delete: (id: number) => request.delete({ url: '/smartiot/growth-warning-record/delete?id=' + id })
}
