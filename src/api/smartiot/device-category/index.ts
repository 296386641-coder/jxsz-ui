import request from '@/config/axios'

export interface SmartIotDeviceCategoryVO {
  id?: number
  parentId?: number
  name: string
  code: string
  label: string
  visible?: boolean
  sort: number
  imageUrl?: string
  monitorProperty?: string
  monitorTypeList?: SmartIotDeviceCategoryMonitorItemVO[]
  description?: string
  remark?: string
  children?: SmartIotDeviceCategoryVO[]
  createTime?: Date
}

export interface SmartIotDeviceCategoryMonitorItemVO {
  no?: string
  monitorType: string
  unit?: string
  remark?: string
}

export const SmartIotDeviceCategoryApi = {
  getDeviceCategoryList: async (params?: any) => {
    return await request.get<SmartIotDeviceCategoryVO[]>({
      url: '/smartiot/device-category/list',
      params
    })
  },

  getDeviceCategory: async (id: number) => {
    return await request.get<SmartIotDeviceCategoryVO>({
      url: '/smartiot/device-category/get',
      params: { id }
    })
  },

  createDeviceCategory: async (data: SmartIotDeviceCategoryVO) => {
    return await request.post({ url: '/smartiot/device-category/create', data })
  },

  updateDeviceCategory: async (data: SmartIotDeviceCategoryVO) => {
    return await request.put({ url: '/smartiot/device-category/update', data })
  },

  deleteDeviceCategory: async (id: number) => {
    return await request.delete({ url: '/smartiot/device-category/delete', params: { id } })
  },

  getSimpleDeviceCategoryList: async () => {
    return await request.get<SmartIotDeviceCategoryVO[]>({
      url: '/smartiot/device-category/simple-list'
    })
  }
}
