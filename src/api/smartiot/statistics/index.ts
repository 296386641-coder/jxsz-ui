import request from '@/config/axios'

export interface SmartIotStatisticsCardVO {
  monitorType: string
  value: number | string
  unit?: string
  updateTime?: string
}

export interface SmartIotStatisticsTrendVO {
  time: string
  value: number
}

export interface SmartIotStatisticsOverviewRespVO {
  weather: SmartIotStatisticsCardVO[]
  soil: SmartIotStatisticsCardVO[]
  water: SmartIotStatisticsCardVO[]
}

export const SmartIotStatisticsApi = {
  getOverview: async () => {
    return await request.get<SmartIotStatisticsOverviewRespVO>({
      url: '/smartiot/statistics/overview'
    })
  },

  getTrend: async (params: { monitorType: string }) => {
    return await request.get<SmartIotStatisticsTrendVO[]>({
      url: '/smartiot/statistics/trend',
      params
    })
  }
}
