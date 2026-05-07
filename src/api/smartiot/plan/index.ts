import request from '@/config/axios'
import dayjs from 'dayjs'

export interface SmartIotPlantPlanVO {
  id?: number
  planName: string
  varietyName: string
  categoryName: string
  cropName: string
  imageUrl?: string
  baseName: string
  plotName: string
  /** 种植面积（亩），通常与所选地块面积一致 */
  plantingAreaMu?: number | null
  unit: string
  expectedYield: number
  /** 预计单价（元/公斤） */
  expectedUnitPrice?: number
  /** 预计产值（万元） */
  outputValue: number
  startTime: string
  endTime: string
  batchNo: string
  qrCode?: string
  modelEnabled: boolean
  harvestStatus: number
  status: number
  remark?: string
  createTime?: string
}

export const PLAN_STATUS_OPTIONS = [
  { label: '草稿', value: 0, type: 'info' },
  { label: '启用', value: 1, type: 'success' },
  { label: '停用', value: 2, type: 'warning' }
]

export const PLAN_HARVEST_STATUS_OPTIONS = [
  { label: '未采收', value: 0, type: 'warning' },
  { label: '采收中', value: 1, type: 'primary' },
  { label: '已采收', value: 2, type: 'success' }
]

const normalizeDateTime = (value: any): string => {
  if (!value) {
    return ''
  }
  if (typeof value === 'string') {
    const formatted = dayjs(value)
    return formatted.isValid() ? formatted.format('YYYY-MM-DD HH:mm:ss') : value
  }
  if (typeof value === 'number') {
    return dayjs(value).format('YYYY-MM-DD HH:mm:ss')
  }
  if (Array.isArray(value)) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = value
    return dayjs(new Date(year, month - 1, day, hour, minute, second)).format(
      'YYYY-MM-DD HH:mm:ss'
    )
  }
  if (typeof value === 'object' && value.year && value.monthValue && value.dayOfMonth) {
    return dayjs(
      new Date(
        value.year,
        value.monthValue - 1,
        value.dayOfMonth,
        value.hour || 0,
        value.minute || 0,
        value.second || 0
      )
    ).format('YYYY-MM-DD HH:mm:ss')
  }
  return ''
}

const normalizePlan = (item: SmartIotPlantPlanVO): SmartIotPlantPlanVO => ({
  ...item,
  startTime: normalizeDateTime(item.startTime),
  endTime: normalizeDateTime(item.endTime),
  createTime: normalizeDateTime(item.createTime)
})

export const SmartIotPlantPlanApi = {
  getPage: async (params: PageParam) => {
    const data = await request.get({ url: '/smartiot/plan/page', params })
    return {
      ...data,
      list: (data.list || []).map(normalizePlan)
    }
  },
  get: async (id: number) => normalizePlan(await request.get({ url: '/smartiot/plan/get?id=' + id })),
  create: (data: SmartIotPlantPlanVO) => request.post({ url: '/smartiot/plan/create', data }),
  update: (data: SmartIotPlantPlanVO) => request.put({ url: '/smartiot/plan/update', data }),
  delete: (id: number) => request.delete({ url: '/smartiot/plan/delete?id=' + id }),
  getSimpleList: () => request.get({ url: '/smartiot/plan/simple-list' })
}
