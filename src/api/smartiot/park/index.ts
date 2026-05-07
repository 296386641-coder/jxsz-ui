import request from '@/config/axios'

export interface SmartIotParkPlotVO {
  id?: number
  parkId?: number
  plotName: string
  plotType?: string
  altitude?: number
  longitude?: number
  latitude?: number
  contactAddress?: string
  contactName?: string
  contactPhone?: string
  imageUrl?: string
  area: number
  quantity?: number
  mode?: string
  categoryName?: string
  varietyName?: string
  cropSuitability?: string
  terrainSuitability?: string
  climateSuitability?: string
  areaPolygon?: string
  coordinates?: string
  remark?: string
}

export interface SmartIotParkVO {
  id?: number
  parkName: string
  parkType?: string
  altitude?: number
  longitude?: number
  latitude?: number
  area?: number
  address?: string
  contactAddress?: string
  contactName?: string
  contactPhone?: string
  businessEntity?: string
  mapAddress?: string
  imageUrl?: string
  imageIntro?: string
  videoUrl?: string
  attachmentUrl?: string
  remark?: string
  plotList?: SmartIotParkPlotVO[]
  createTime?: string
}

export const SmartIotParkApi = {
  getPage: (params: PageParam) => request.get({ url: '/smartiot/base/park/page', params }),
  get: (id: number) => request.get({ url: '/smartiot/base/park/get?id=' + id }),
  create: (data: SmartIotParkVO) => request.post({ url: '/smartiot/base/park/create', data }),
  update: (data: SmartIotParkVO) => request.put({ url: '/smartiot/base/park/update', data }),
  delete: (id: number) => request.delete({ url: '/smartiot/base/park/delete?id=' + id }),
  getSimpleList: () => request.get({ url: '/smartiot/base/park/simple-list' })
}
