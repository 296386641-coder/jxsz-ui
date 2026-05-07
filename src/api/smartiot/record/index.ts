import request from '@/config/axios'
import dayjs from 'dayjs'

export interface SmartIotFarmRecordQuery {
  pageNo?: number
  pageSize?: number
  baseName?: string
  plotName?: string
  cropName?: string
  varietyName?: string
  farmTypeName?: string
  recordTimeStart?: string
  recordTimeEnd?: string
}

export interface SmartIotFarmRecordVO {
  id?: number
  planId?: number
  planName?: string
  taskId?: number
  taskName: string
  farmDefinitionId?: number
  farmTypeName: string
  cropName: string
  varietyName: string
  categoryName?: string
  baseName: string
  plotName: string
  executorId?: number
  executorName?: string
  responsibleUserId?: number
  responsibleUserName?: string
  taskStartTime?: string
  taskEndTime?: string
  acceptanceStandard?: string
  taskRequirement?: string
  status?: number
  processInstanceId?: string
  actualStartTime?: string
  actualEndTime?: string
  executionResult?: string
  completionRemark?: string
  attachmentUrls?: string
  recordTime?: string
  landArea?: number
  growthInfo?: string
  remark?: string
  createTime?: string
}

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

const normalizeRecord = (item: SmartIotFarmRecordVO): SmartIotFarmRecordVO => ({
  ...item,
  taskStartTime: normalizeDateTime(item.taskStartTime),
  taskEndTime: normalizeDateTime(item.taskEndTime),
  actualStartTime: normalizeDateTime(item.actualStartTime),
  actualEndTime: normalizeDateTime(item.actualEndTime),
  recordTime: normalizeDateTime(item.recordTime),
  createTime: normalizeDateTime(item.createTime)
})

export const SmartIotFarmRecordApi = {
  getPage: async (params: SmartIotFarmRecordQuery) => {
    const data = await request.get({ url: '/smartiot/farm-record/page', params })
    return {
      ...data,
      list: (data.list || []).map(normalizeRecord)
    }
  },
  getList: async (params: SmartIotFarmRecordQuery) => {
    const data = await request.get({ url: '/smartiot/farm-record/list', params })
    return (data || []).map(normalizeRecord)
  },
  get: async (id: number) => normalizeRecord(await request.get({ url: '/smartiot/farm-record/get?id=' + id }))
}
