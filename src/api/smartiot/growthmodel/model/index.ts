import request from '@/config/axios'

export interface SmartIotGrowthMetricVO {
  id?: number
  modelId?: number
  growthStage: string
  elementName: string
  indicatorDesc?: string
  indicatorRange?: string
  indicatorResult?: string
  healthValue?: number
  warnLowerLimit?: number
  warnUpperLimit?: number
  optimalValue?: number
  sort?: number
}

export interface SmartIotGrowthStandardModelVO {
  id?: number
  modelName: string
  modelType: string
  varietyName: string
  categoryName: string
  versionNo?: number
  status?: number
  sourceModelId?: number
  modelField?: string
  remark?: string
  metricList?: SmartIotGrowthMetricVO[]
  createTime?: string
}

export const SmartIotGrowthStandardModelApi = {
  getPage: (params: PageParam) =>
    request.get({ url: '/smartiot/growth-standard-model/page', params }),
  get: (id: number) => request.get({ url: '/smartiot/growth-standard-model/get?id=' + id }),
  create: (data: SmartIotGrowthStandardModelVO) =>
    request.post({ url: '/smartiot/growth-standard-model/create', data }),
  copy: (id: number) => request.post({ url: '/smartiot/growth-standard-model/copy?id=' + id }),
  update: (data: SmartIotGrowthStandardModelVO) =>
    request.put({ url: '/smartiot/growth-standard-model/update', data }),
  updateStatus: (id: number, status: number) =>
    request.put({ url: '/smartiot/growth-standard-model/update-status?id=' + id + '&status=' + status }),
  delete: (id: number) => request.delete({ url: '/smartiot/growth-standard-model/delete?id=' + id })
}
