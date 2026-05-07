<template>
  <ContentWrap class="iot-statistics-page">
    <div class="iot-statistics-page__hero">
      <div>
        <div class="iot-statistics-page__title">智能统计</div>
        <div class="iot-statistics-page__desc">
          面向物联网管理模块展示气象、土壤、水质三类监测数据，并联动 24 小时趋势分析。
        </div>
      </div>
      <el-radio-group v-model="activeGroup" class="iot-statistics-page__switch">
        <el-radio-button
          v-for="group in monitorGroups"
          :key="group.key"
          :label="group.key"
        >
          {{ group.label }}
        </el-radio-button>
      </el-radio-group>
    </div>
  </ContentWrap>

  <ContentWrap>
    <div class="iot-statistics-kpis">
      <div
        v-for="card in currentCards"
        :key="`${activeGroup}-${card.monitorType}`"
        class="iot-statistics-kpi"
        @click="handleMonitorChange(card.monitorType)"
      >
        <div class="iot-statistics-kpi__header">
          <span class="iot-statistics-kpi__name">{{ card.monitorType }}</span>
          <el-tag size="small" type="primary">最新</el-tag>
        </div>
        <div class="iot-statistics-kpi__value">
          {{ formatValue(card.value) }}
          <span v-if="card.unit" class="iot-statistics-kpi__unit">{{ card.unit }}</span>
        </div>
        <div class="iot-statistics-kpi__time">更新时间：{{ formatDateTime(card.updateTime) || '--' }}</div>
      </div>
    </div>
  </ContentWrap>

  <ContentWrap>
    <el-row :gutter="16">
      <el-col :xs="24" :xl="16">
        <el-card shadow="never" class="iot-statistics-card">
          <template #header>
            <div class="iot-statistics-card__header">
              <div>
                <div class="iot-statistics-card__title">
                  {{ selectedMonitorType }} 24小时趋势图
                </div>
                <div class="iot-statistics-card__desc">
                  横坐标统一按时间展示，避免出现难以识别的时间戳数字。
                </div>
              </div>
              <el-button
                class="business-blue-btn"
                :loading="trendLoading"
                @click="loadTrend(selectedMonitorType)"
              >
                <Icon icon="ep:refresh" class="mr-5px" />
                刷新趋势
              </el-button>
            </div>
          </template>
          <Echart :height="360" :options="trendChartOptions" />
        </el-card>
      </el-col>

      <el-col :xs="24" :xl="8">
        <el-card shadow="never" class="iot-statistics-card">
          <template #header>
            <div class="iot-statistics-card__header">
              <div>
                <div class="iot-statistics-card__title">{{ currentGroupLabel }}监测明细</div>
                <div class="iot-statistics-card__desc">点击左侧指标可切换右侧趋势展示。</div>
              </div>
            </div>
          </template>
          <div class="iot-statistics-list">
            <div
              v-for="card in currentCards"
              :key="`${card.monitorType}-detail`"
              :class="['iot-statistics-list__item', { 'is-active': selectedMonitorType === card.monitorType }]"
              @click="handleMonitorChange(card.monitorType)"
            >
              <div class="iot-statistics-list__main">
                <div class="iot-statistics-list__name">{{ card.monitorType }}</div>
                <div class="iot-statistics-list__time">{{ formatDateTime(card.updateTime) || '--' }}</div>
              </div>
              <div class="iot-statistics-list__value">
                {{ formatValue(card.value) }}{{ card.unit || '' }}
              </div>
            </div>
            <el-empty v-if="!currentCards.length" description="暂无监测数据" />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </ContentWrap>

  <ContentWrap>
    <el-card shadow="never" class="iot-statistics-card">
      <template #header>
        <div class="iot-statistics-card__header">
          <div>
            <div class="iot-statistics-card__title">{{ selectedMonitorType }}历史数据</div>
            <div class="iot-statistics-card__desc">
              支持按时间段查看历史数据，并可切换折线图或柱状图展示。
            </div>
          </div>
        </div>
      </template>

      <el-form :inline="true" :model="historyQuery" class="-mb-15px">
        <el-form-item label="数据时间段">
          <el-date-picker
            v-model="historyQuery.timeRange"
            class="!w-360px"
            type="datetimerange"
            value-format="YYYY-MM-DD HH:mm:ss"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            range-separator="至"
          />
        </el-form-item>
        <el-form-item label="图表类型">
          <el-radio-group v-model="historyQuery.chartType">
            <el-radio-button label="line">折线图</el-radio-button>
            <el-radio-button label="bar">柱状图</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-button class="business-blue-btn" :loading="historyLoading" @click="loadHistoryData">
            <Icon icon="ep:search" class="mr-5px" />
            查询历史
          </el-button>
          <el-button @click="resetHistoryQuery">
            <Icon icon="ep:refresh" class="mr-5px" />
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <div class="mt-16px">
        <el-empty v-if="!historyFilteredRows.length" description="当前时间段暂无历史数据" />
        <Echart v-else :height="320" :options="historyChartOptions" />
      </div>

      <el-table
        v-if="historyFilteredRows.length"
        class="mt-16px"
        :data="historyFilteredRows"
        :show-overflow-tooltip="true"
        stripe
      >
        <el-table-column label="采集时间" prop="collectTime" min-width="180" />
        <el-table-column label="监测类型" prop="monitorType" min-width="140" />
        <el-table-column label="数据值" min-width="140">
          <template #default="scope">
            {{ formatValue(scope.row.value) }}{{ scope.row.unit ? ` ${scope.row.unit}` : '' }}
          </template>
        </el-table-column>
        <el-table-column label="采集方式" prop="collectionType" min-width="120">
          <template #default="scope">
            {{ getCollectionTypeLabel(scope.row.collectionType) }}
          </template>
        </el-table-column>
        <el-table-column label="基地名称" prop="baseName" min-width="160" />
        <el-table-column label="地块名称" prop="plotName" min-width="160" />
        <el-table-column label="设备名称" prop="deviceName" min-width="160" />
      </el-table>
    </el-card>
  </ContentWrap>
</template>

<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import dayjs from 'dayjs'
import {
  SmartIotDataCollectionApi,
  SMART_IOT_COLLECTION_TYPE_OPTIONS,
  type SmartIotDataCollectionVO
} from '@/api/smartiot/collection'
import {
  SmartIotStatisticsApi,
  type SmartIotStatisticsCardVO,
  type SmartIotStatisticsOverviewRespVO,
  type SmartIotStatisticsTrendVO
} from '@/api/smartiot/statistics'

defineOptions({ name: 'SmartIotStatistics' })

type MonitorGroupKey = 'weather' | 'soil' | 'water'

const loading = ref(false)
const trendLoading = ref(false)
const historyLoading = ref(false)
const activeGroup = ref<MonitorGroupKey>('weather')
const selectedMonitorType = ref('')

const overviewData = ref<SmartIotStatisticsOverviewRespVO>({
  weather: [],
  soil: [],
  water: []
})
const trendRows = ref<SmartIotStatisticsTrendVO[]>([])
const historyRows = ref<SmartIotDataCollectionVO[]>([])
const historyQuery = reactive({
  timeRange: [] as string[],
  chartType: 'line'
})

const monitorGroups = [
  { key: 'weather' as MonitorGroupKey, label: '气象监测' },
  { key: 'soil' as MonitorGroupKey, label: '土壤监测' },
  { key: 'water' as MonitorGroupKey, label: '水质监测' }
]

const currentCards = computed<SmartIotStatisticsCardVO[]>(() => overviewData.value[activeGroup.value] || [])
const currentGroupLabel = computed(
  () => monitorGroups.find((item) => item.key === activeGroup.value)?.label || ''
)
const collectionTypeOptions = SMART_IOT_COLLECTION_TYPE_OPTIONS

const formatDateTime = (value?: string) => {
  if (!value) return ''
  const parsed = dayjs(value)
  return parsed.isValid() ? parsed.format('YYYY-MM-DD HH:mm:ss') : value
}

const normalizeTimeNumber = (value?: string | number | Date) => {
  if (value === undefined || value === null || value === '') {
    return 0
  }
  if (typeof value === 'number') {
    return value < 1000000000000 ? value * 1000 : value
  }
  if (value instanceof Date) {
    return value.getTime()
  }
  const raw = String(value).trim()
  if (/^\d{10,13}$/.test(raw)) {
    const numeric = Number(raw)
    return raw.length === 10 ? numeric * 1000 : numeric
  }
  const parsed = new Date(raw).getTime()
  return Number.isNaN(parsed) ? 0 : parsed
}

const getCollectionTypeLabel = (value?: string) =>
  collectionTypeOptions.find((item) => item.value === value)?.label || value || '-'

const formatValue = (value?: number | string) => {
  if (value === undefined || value === null || value === '') return '--'
  return value
}

const historyFilteredRows = computed(() => {
  return [...historyRows.value]
    .filter((item) => {
      if (!historyQuery.timeRange.length || !item.collectTime) {
        return true
      }
      const time = normalizeTimeNumber(item.collectTime)
      const start = normalizeTimeNumber(historyQuery.timeRange[0])
      const end = normalizeTimeNumber(historyQuery.timeRange[1])
      return !!time && time >= start && time <= end
    })
    .map((item) => ({
      ...item,
      collectTime: formatDateTime(item.collectTime)
    }))
    .sort((a, b) => normalizeTimeNumber(a.collectTime) - normalizeTimeNumber(b.collectTime))
})

const normalizeMonitorSelection = async () => {
  const cards = currentCards.value
  if (!cards.length) {
    selectedMonitorType.value = ''
    trendRows.value = []
    return
  }
  if (!cards.some((item) => item.monitorType === selectedMonitorType.value)) {
    selectedMonitorType.value = cards[0].monitorType
  }
  await loadTrend(selectedMonitorType.value)
}

const loadOverview = async () => {
  loading.value = true
  try {
    overviewData.value = await SmartIotStatisticsApi.getOverview()
    await normalizeMonitorSelection()
  } finally {
    loading.value = false
  }
}

const loadTrend = async (monitorType?: string) => {
  if (!monitorType) {
    trendRows.value = []
    return
  }
  trendLoading.value = true
  try {
    trendRows.value = await SmartIotStatisticsApi.getTrend({ monitorType })
    selectedMonitorType.value = monitorType
    await loadHistoryData()
  } finally {
    trendLoading.value = false
  }
}

const handleMonitorChange = async (monitorType: string) => {
  if (!monitorType || monitorType === selectedMonitorType.value) return
  await loadTrend(monitorType)
}

const loadHistoryData = async () => {
  if (!selectedMonitorType.value) {
    historyRows.value = []
    return
  }
  historyLoading.value = true
  try {
    const data = await SmartIotDataCollectionApi.getDataCollectionPage({
      pageNo: 1,
      pageSize: 200,
      monitorType: selectedMonitorType.value
    })
    historyRows.value = data.list || []
  } finally {
    historyLoading.value = false
  }
}

const resetHistoryQuery = async () => {
  historyQuery.timeRange = []
  historyQuery.chartType = 'line'
  await loadHistoryData()
}

const trendChartOptions = computed<EChartsOption>(() => {
  const rows = trendRows.value || []
  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const point = params?.[0]
        if (!point) return ''
        return `${point.axisValue}<br/>${selectedMonitorType.value}：${point.data}`
      }
    },
    grid: { left: 24, right: 24, top: 32, bottom: 24, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: rows.map((item) => {
        const parsed = dayjs(item.time)
        return parsed.isValid() ? parsed.format('HH:mm') : item.time
      })
    },
    yAxis: {
      type: 'value',
      name: selectedMonitorType.value
    },
    series: [
      {
        name: selectedMonitorType.value,
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        itemStyle: { color: '#1d4ed8' },
        areaStyle: {
          color: 'rgba(29, 78, 216, 0.12)'
        },
        lineStyle: { width: 3 },
        data: rows.map((item) => Number(item.value || 0))
      }
    ]
  }
})

const historyChartOptions = computed<EChartsOption>(() => {
  const rows = historyFilteredRows.value || []
  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const point = params?.[0]
        if (!point) return ''
        return `${point.axisValue}<br/>${selectedMonitorType.value}：${point.data}`
      }
    },
    grid: { left: 24, right: 24, top: 32, bottom: 24, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: historyQuery.chartType === 'bar',
      data: rows.map((item) => {
        const parsed = dayjs(item.collectTime)
        return parsed.isValid() ? parsed.format('MM-DD HH:mm') : item.collectTime
      })
    },
    yAxis: {
      type: 'value',
      name: selectedMonitorType.value
    },
    series: [
      {
        name: selectedMonitorType.value,
        type: historyQuery.chartType,
        smooth: historyQuery.chartType === 'line',
        symbol: historyQuery.chartType === 'line' ? 'circle' : 'none',
        symbolSize: 8,
        itemStyle: { color: '#1d4ed8' },
        areaStyle:
          historyQuery.chartType === 'line'
            ? {
                color: 'rgba(29, 78, 216, 0.12)'
              }
            : undefined,
        lineStyle: historyQuery.chartType === 'line' ? { width: 3 } : undefined,
        barMaxWidth: historyQuery.chartType === 'bar' ? 28 : undefined,
        data: rows.map((item) => Number(item.value || 0))
      }
    ]
  }
})

watch(activeGroup, async () => {
  await normalizeMonitorSelection()
})

onMounted(async () => {
  await loadOverview()
})
</script>

<style scoped lang="scss">
.iot-statistics-page__hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.iot-statistics-page__title {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
}

.iot-statistics-page__desc {
  margin-top: 8px;
  color: #64748b;
  line-height: 1.7;
}

.iot-statistics-kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.iot-statistics-kpi {
  padding: 18px;
  border-radius: 18px;
  background: linear-gradient(180deg, #f8fbff 0%, #eef5ff 100%);
  border: 1px solid #dbeafe;
  cursor: pointer;
  transition: all 0.2s ease;
}

.iot-statistics-kpi:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(37, 99, 235, 0.08);
}

.iot-statistics-kpi__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.iot-statistics-kpi__name {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}

.iot-statistics-kpi__value {
  margin-top: 18px;
  font-size: 30px;
  font-weight: 700;
  color: #1d4ed8;
}

.iot-statistics-kpi__unit {
  margin-left: 6px;
  font-size: 14px;
  color: #64748b;
}

.iot-statistics-kpi__time {
  margin-top: 12px;
  color: #64748b;
  font-size: 13px;
}

.iot-statistics-card {
  height: 100%;
}

.iot-statistics-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.iot-statistics-card__title {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
}

.iot-statistics-card__desc {
  margin-top: 6px;
  color: #64748b;
  font-size: 13px;
}

.iot-statistics-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.iot-statistics-list__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.iot-statistics-list__item:hover,
.iot-statistics-list__item.is-active {
  border-color: #60a5fa;
  background: #f8fbff;
}

.iot-statistics-list__main {
  min-width: 0;
}

.iot-statistics-list__name {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
}

.iot-statistics-list__time {
  margin-top: 4px;
  color: #94a3b8;
  font-size: 12px;
}

.iot-statistics-list__value {
  flex-shrink: 0;
  font-size: 20px;
  font-weight: 700;
  color: #1d4ed8;
}

@media (max-width: 768px) {
  .iot-statistics-card__header {
    flex-direction: column;
  }
}
</style>
