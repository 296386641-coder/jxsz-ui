import request from '@/config/axios'
import { SMART_IOT_MONITOR_TYPE_OPTIONS } from '@/api/smartiot/device'

export interface SmartIotWarningRuleVO {
  id?: number
  title: string
  ruleType: string
  level: string
  lowerLimit?: number | string
  upperLimit?: number | string
  normalFlag?: boolean
  messageTemplate: string
  principal?: string
  status?: number
  creator?: string
  deviceIds?: number[]
  createTime?: Date | string
}

export const SMART_IOT_RULE_TYPE_OPTIONS = SMART_IOT_MONITOR_TYPE_OPTIONS.map((item) => ({
  label: item,
  value: item
}))

export const SMART_IOT_WARNING_LEVEL_OPTIONS = [
  { label: '一级', value: 'level1', type: 'danger' },
  { label: '二级', value: 'level2', type: 'warning' },
  { label: '三级', value: 'level3', type: 'info' }
]

export const SMART_IOT_RULE_STATUS_OPTIONS = [
  { label: '生效', value: 1, type: 'success' },
  { label: '停用', value: 0, type: 'info' }
]

export const SmartIotWarningRuleApi = {
  getWarningRulePage: async (params: any) => {
    return await request.get({ url: '/smartiot/warning-rule/page', params })
  },

  getWarningRule: async (id: number) => {
    return await request.get<SmartIotWarningRuleVO>({
      url: '/smartiot/warning-rule/get',
      params: { id }
    })
  },

  createWarningRule: async (data: SmartIotWarningRuleVO) => {
    return await request.post({ url: '/smartiot/warning-rule/create', data })
  },

  updateWarningRule: async (data: SmartIotWarningRuleVO) => {
    return await request.put({ url: '/smartiot/warning-rule/update', data })
  },

  deleteWarningRule: async (id: number) => {
    return await request.delete({ url: '/smartiot/warning-rule/delete', params: { id } })
  }
}
