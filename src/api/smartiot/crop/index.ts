import request from '@/config/axios'

export interface SmartIotCropVO {
  id?: number
  parentId: number
  categoryName: string
  varietyName: string
  imageUrl?: string
  introduction?: string
  feature?: string
  distributionArea?: string
  advantage?: string
  plantingPark?: string
  plantingPlot?: string
  plantingArea?: number
  sort: number
  remark?: string
  children?: SmartIotCropVO[]
  createTime?: string
}

export const SmartIotCropApi = {
  getList: (params?: any) => request.get({ url: '/smartiot/base/crop/list', params }),
  get: (id: number) => request.get({ url: '/smartiot/base/crop/get?id=' + id }),
  create: (data: SmartIotCropVO) => request.post({ url: '/smartiot/base/crop/create', data }),
  update: (data: SmartIotCropVO) => request.put({ url: '/smartiot/base/crop/update', data }),
  delete: (id: number) => request.delete({ url: '/smartiot/base/crop/delete?id=' + id })
}
