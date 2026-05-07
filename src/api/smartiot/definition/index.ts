import request from '@/config/axios'

export interface SmartIotFarmDefinitionVO {
  id?: number
  activityName: string
  stageName: string
  basicRequirement?: string
  sort: number
  status: number
  remark?: string
  createTime?: string
}

export const DEFINITION_STATUS_OPTIONS = [
  { label: '停用', value: 0, type: 'info' },
  { label: '启用', value: 1, type: 'success' }
]

export const SmartIotFarmDefinitionApi = {
  getPage: (params: PageParam) => request.get({ url: '/smartiot/farm-definition/page', params }),
  get: (id: number) => request.get({ url: '/smartiot/farm-definition/get?id=' + id }),
  create: (data: SmartIotFarmDefinitionVO) =>
    request.post({ url: '/smartiot/farm-definition/create', data }),
  update: (data: SmartIotFarmDefinitionVO) =>
    request.put({ url: '/smartiot/farm-definition/update', data }),
  delete: (id: number) => request.delete({ url: '/smartiot/farm-definition/delete?id=' + id }),
  getSimpleList: () => request.get({ url: '/smartiot/farm-definition/simple-list' })
}
