import request from '@/config/axios'

export interface SmartIotMaterialArchiveVO {
  id?: number
  category: string
  materialCode: string
  name: string
  imageUrl?: string
  manufacturer?: string
  specification: string
  purchaseUnit: string
  purchasePrice: number
  shelfLifeDays: number
  productionDate?: string
  expiryDate?: string
  registrationNo?: string
  packageRelation?: string
  certificationStatus?: string
  remark?: string
  createTime?: string
}

export const MATERIAL_CERTIFICATION_STATUS_OPTIONS = ['待认证', '认证中', '已认证']

export const SmartIotMaterialArchiveApi = {
  getPage: (params: any) => request.get({ url: '/smartiot/material/archive/page', params }),
  get: (id: number) => request.get({ url: '/smartiot/material/archive/get?id=' + id }),
  create: (data: SmartIotMaterialArchiveVO) =>
    request.post({ url: '/smartiot/material/archive/create', data }),
  update: (data: SmartIotMaterialArchiveVO) =>
    request.put({ url: '/smartiot/material/archive/update', data }),
  delete: (id: number) => request.delete({ url: '/smartiot/material/archive/delete?id=' + id }),
  exportExcel: (params: any) => request.download({ url: '/smartiot/material/archive/export-excel', params }),
  importTemplate: () => request.download({ url: '/smartiot/material/archive/get-import-template' }),
  importExcel: (data: FormData) =>
    request.upload({ url: '/smartiot/material/archive/import', data }),
  getSimpleList: () => request.get({ url: '/smartiot/material/archive/simple-list' })
}
