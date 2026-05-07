import request from '@/config/axios'

export interface SmartIotGrowthCycleItemVO {
  id?: number
  cycleId?: number
  growthStage: string
  itemName: string
  itemContent?: string
  cycleDays?: number
  technicalGuidance?: string
  sort?: number
}

export interface SmartIotGrowthCycleVO {
  id?: number
  varietyName: string
  categoryName: string
  imageUrl?: string
  growthStage: string
  startTime?: string
  endTime?: string
  environmentCondition?: string
  growthLocation?: string
  cycleDays?: number
  feature?: string
  farmingAdvice?: string
  plantingOrder?: number
  remark?: string
  itemList?: SmartIotGrowthCycleItemVO[]
  createTime?: string
}

export const SmartIotGrowthCycleApi = {
  getPage: (params: PageParam) => request.get({ url: '/smartiot/growth-cycle/page', params }),
  get: (id: number) => request.get({ url: '/smartiot/growth-cycle/get?id=' + id }),
  create: (data: SmartIotGrowthCycleVO) => request.post({ url: '/smartiot/growth-cycle/create', data }),
  update: (data: SmartIotGrowthCycleVO) => request.put({ url: '/smartiot/growth-cycle/update', data }),
  delete: (id: number) => request.delete({ url: '/smartiot/growth-cycle/delete?id=' + id })
}
