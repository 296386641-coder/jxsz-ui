import request from '@/config/axios'

export interface SmartIotMaterialInventoryVO {
  id?: number
  materialArchiveId?: number
  materialCode?: string
  materialName: string
  specification: string
  stockQuantity: number
  productionDate: string
  expiryDate: string
  outboundDetail?: string
  remark?: string
  createTime?: string
  outboundDetailList?: SmartIotMaterialInventoryOutboundVO[]
}

export interface SmartIotMaterialInventoryOutboundVO {
  id?: number
  inventoryId?: number
  parkId: number
  parkName?: string
  outboundDate: string
  outboundQuantity: number
  createTime?: string
}

export const SmartIotMaterialInventoryApi = {
  getPage: (params: any) => request.get({ url: '/smartiot/material/inventory/page', params }),
  get: (id: number) => request.get({ url: '/smartiot/material/inventory/get?id=' + id }),
  create: (data: SmartIotMaterialInventoryVO) =>
    request.post({ url: '/smartiot/material/inventory/create', data }),
  update: (data: SmartIotMaterialInventoryVO) =>
    request.put({ url: '/smartiot/material/inventory/update', data }),
  delete: (id: number) => request.delete({ url: '/smartiot/material/inventory/delete?id=' + id }),
  outbound: (data: SmartIotMaterialInventoryOutboundVO) =>
    request.post({ url: '/smartiot/material/inventory/outbound', data }),
  getOutboundList: (inventoryId: number) =>
    request.get({ url: '/smartiot/material/inventory/outbound-list', params: { inventoryId } }),
  exportExcel: (params: any) => request.download({ url: '/smartiot/material/inventory/export-excel', params }),
  importTemplate: () => request.download({ url: '/smartiot/material/inventory/get-import-template' }),
  importExcel: (data: FormData) =>
    request.upload({ url: '/smartiot/material/inventory/import', data })
}
