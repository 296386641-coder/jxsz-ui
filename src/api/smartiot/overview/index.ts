import request from '@/config/axios'

export interface SmartIotFarmOverviewCardVO {
  baseName: string
  monitorType: string
  value?: number
  unit?: string
  collectTime?: string
}

export interface SmartIotFarmOverviewRespVO {
  moisture: SmartIotFarmOverviewCardVO[]
  pest: SmartIotFarmOverviewCardVO[]
  weather: SmartIotFarmOverviewCardVO[]
  suggestions: string[]
}

export interface SmartIotFarmOverviewTrendVO {
  baseName: string
  time: string
  value: number
}

export const FARM_OVERVIEW_MONITOR_OPTIONS = ['土壤湿度', '病虫害指数', '空气温度']

export const SmartIotFarmOverviewApi = {
  getSummary: (params?: { baseNames?: string }) =>
    request.get<SmartIotFarmOverviewRespVO>({ url: '/smartiot/farm-overview/summary', params }),
  getTrend: (params: { baseNames?: string; monitorType: string }) =>
    request.get<SmartIotFarmOverviewTrendVO[]>({ url: '/smartiot/farm-overview/trend', params })
}
