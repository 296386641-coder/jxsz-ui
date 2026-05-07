import request from '@/config/axios'
import dayjs from 'dayjs'

export interface SmartIotFarmTaskExecutionVO {
  id?: number
  taskId: number
  executorId: number
  executorName: string
  actualStartTime: number | string
  actualEndTime: number | string
  executionResult: string
  completionRemark?: string
  attachmentUrls?: string
  createTime?: number | string
}

export interface SmartIotFarmTaskVO {
  id?: number
  planId: number
  planName: string
  farmDefinitionId: number
  farmTypeName: string
  taskName: string
  cropName: string
  varietyName: string
  categoryName: string
  baseName: string
  plotName: string
  executorId: number
  executorName: string
  startTime: number | string
  endTime: number | string
  acceptanceStandard: string
  taskRequirement?: string
  remark?: string
  status?: number
  processInstanceId?: string
  createTime?: number | string
  executionList?: SmartIotFarmTaskExecutionVO[]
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

const normalizeExecution = (item: SmartIotFarmTaskExecutionVO): SmartIotFarmTaskExecutionVO => ({
  ...item,
  actualStartTime: normalizeDateTime(item.actualStartTime),
  actualEndTime: normalizeDateTime(item.actualEndTime),
  createTime: normalizeDateTime(item.createTime)
})

const normalizeTask = (item: SmartIotFarmTaskVO): SmartIotFarmTaskVO => ({
  ...item,
  startTime: normalizeDateTime(item.startTime),
  endTime: normalizeDateTime(item.endTime),
  createTime: normalizeDateTime(item.createTime),
  executionList: item.executionList?.map(normalizeExecution) || []
})

export const TASK_STATUS_OPTIONS = [
  { label: '草稿', value: -1, type: 'info' },
  { label: '审批中', value: 1, type: 'warning' },
  { label: '审批通过', value: 2, type: 'success' },
  { label: '驳回重做', value: 3, type: 'danger' },
  { label: '已撤销', value: 4, type: 'info' }
]

export const SmartIotFarmTaskApi = {
  getPage: async (params: PageParam) => {
    const data = await request.get({ url: '/smartiot/farm-task/page', params })
    return {
      ...data,
      list: (data.list || []).map(normalizeTask)
    }
  },
  get: async (id: number) => normalizeTask(await request.get({ url: '/smartiot/farm-task/get?id=' + id })),
  create: (data: SmartIotFarmTaskVO) => request.post({ url: '/smartiot/farm-task/create', data }),
  update: (data: SmartIotFarmTaskVO) => request.put({ url: '/smartiot/farm-task/update', data }),
  delete: (id: number) => request.delete({ url: '/smartiot/farm-task/delete?id=' + id }),
  executeAndSubmit: (data: SmartIotFarmTaskExecutionVO) =>
    request.post({ url: '/smartiot/farm-task/execute-and-submit', data }),
  getApprovedSimpleList: () => request.get({ url: '/smartiot/farm-task/approved-simple-list' })
}
