<template>
  <div class="farm-statistics-root">
  <ContentWrap class="farm-statistics-page farm-statistics-page--compact">
    <div class="farm-statistics-page__hero">
      <div>
        <div class="farm-statistics-page__title">数智精准化智能统计</div>
        <div class="farm-statistics-page__desc">
          聚合园区、地块、作物、计划、任务、农事记录与农资数据，形成基地智慧农事生产管理的综合可视化统计界面，
          用于辅助生产排期、农资保障、任务执行与经营决策。
        </div>
      </div>
      <div class="farm-statistics-page__filters">
        <el-select
          v-model="queryParams.parkIds"
          multiple
          collapse-tags
          collapse-tags-tooltip
          clearable
          filterable
          class="!w-320px"
          placeholder="请选择基地"
        >
          <el-option
            v-for="item in parkOptions"
            :key="item.id"
            :label="item.parkName"
            :value="item.id"
          />
        </el-select>
        <el-date-picker
          v-model="queryParams.timeRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-320px"
        />
        <el-button class="business-blue-btn" :loading="loading" @click="reloadData">
          <Icon icon="ep:refresh" class="mr-5px" />刷新统计
        </el-button>
      </div>
    </div>
  </ContentWrap>

  <ContentWrap class="farm-statistics-section">
    <div class="farm-statistics-kpis">
      <div
        v-for="item in summaryCards"
        :key="item.key"
        class="farm-statistics-kpi farm-statistics-kpi--clickable"
        @click="handleSummaryCardClick(item.key)"
      >
        <div class="farm-statistics-kpi__label">{{ item.label }}</div>
        <div class="farm-statistics-kpi__value">
          {{ item.value }}
          <span v-if="item.unit" class="farm-statistics-kpi__unit">{{ item.unit }}</span>
        </div>
        <div class="farm-statistics-kpi__hint">{{ item.hint }}</div>
        <div class="farm-statistics-kpi__link">点击查看对应模块</div>
      </div>
    </div>
  </ContentWrap>

  <ContentWrap class="farm-statistics-section">
    <el-row :gutter="12">
      <el-col :xs="24" :xl="24">
        <el-card shadow="never" class="farm-statistics-card">
          <template #header>
            <div class="farm-statistics-card__header">
              <div>
                <div class="farm-statistics-card__title">园区种植面积分布</div>
                <div class="farm-statistics-card__desc">查看各基地承载面积与地块规模，辅助排产与资源分配。</div>
              </div>
              <el-button link type="primary" @click="goToModule('park')">查看园区信息管理</el-button>
            </div>
          </template>
          <Echart :height="chartH.primary" :options="parkAreaChartOptions" @chart-click="goToModule('park')" />
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="12" class="mt-12px">
      <el-col :xs="24" :xl="12">
        <el-card shadow="never" class="farm-statistics-card">
          <template #header>
            <div class="farm-statistics-card__header">
              <div>
                <div class="farm-statistics-card__title">作物品种占比</div>
                <div class="farm-statistics-card__desc">按种植计划中各品种种植面积（亩）汇总，口径与产业驾驶舱大屏一致。</div>
              </div>
              <el-button link type="primary" @click="goToModule('plan')">查看种植计划</el-button>
            </div>
          </template>
          <Echart :height="chartH.primary" :options="cropVarietyChartOptions" @chart-click="goToModule('plan')" />
        </el-card>
      </el-col>
      <el-col :xs="24" :xl="12">
        <el-card shadow="never" class="farm-statistics-card">
          <template #header>
            <div class="farm-statistics-card__header">
              <div>
                <div class="farm-statistics-card__title">农事任务状态分布</div>
                <div class="farm-statistics-card__desc">区分草稿、审批中、审批通过、驳回等状态，便于流程跟踪。</div>
              </div>
              <el-button link type="primary" @click="goToModule('task')">查看农事任务管理</el-button>
            </div>
          </template>
          <Echart :height="chartH.primary" :options="taskStatusChartOptions" @chart-click="goToModule('task')" />
        </el-card>
      </el-col>
    </el-row>
  </ContentWrap>

  <ContentWrap class="farm-statistics-section">
    <el-row :gutter="12">
      <el-col :xs="24" :xl="24">
        <el-card shadow="never" class="farm-statistics-card">
          <template #header>
            <div class="farm-statistics-card__header">
              <div>
                <div class="farm-statistics-card__title">近 6 个月农事执行趋势</div>
                <div class="farm-statistics-card__desc">对比任务创建量与完成记录量，观察执行闭环效率。</div>
              </div>
              <el-button link type="primary" @click="goToModule('task')">查看农事任务管理</el-button>
            </div>
          </template>
          <Echart :height="chartH.secondary" :options="taskTrendChartOptions" @chart-click="handleTaskTrendClick" />
        </el-card>
      </el-col>
    </el-row>
  </ContentWrap>

  <ContentWrap class="farm-statistics-section">
    <el-row :gutter="12">
      <el-col :xs="24" :xl="12">
        <el-card shadow="never" class="farm-statistics-card">
          <template #header>
            <div class="farm-statistics-card__header">
              <div>
                <div class="farm-statistics-card__title">高频农事类型排行</div>
                <div class="farm-statistics-card__desc">统计完成记录最多的农事类型，识别生产关键环节。</div>
              </div>
              <el-button link type="primary" @click="goToModule('record')">查看农事记录</el-button>
            </div>
          </template>
          <Echart :height="chartH.tertiary" :options="farmTypeRankChartOptions" @chart-click="goToModule('record')" />
        </el-card>
      </el-col>
      <el-col :xs="24" :xl="12">
        <el-card shadow="never" class="farm-statistics-card">
          <template #header>
            <div class="farm-statistics-card__header">
              <div>
                <div class="farm-statistics-card__title">农资库存与采购态势</div>
                <div class="farm-statistics-card__desc">评估库存保障能力与采购推进情况，支持补货决策。</div>
              </div>
              <el-button link type="primary" @click="goToModule('materialPurchase')">查看农资模块</el-button>
            </div>
          </template>
          <Echart :height="chartH.tertiary" :options="materialStatusChartOptions" @chart-click="handleMaterialChartClick" />
        </el-card>
      </el-col>
    </el-row>
  </ContentWrap>

  <ContentWrap class="farm-statistics-section">
    <el-row :gutter="12">
      <el-col :xs="24" :xl="9">
        <el-card shadow="never" class="farm-statistics-card">
          <template #header>
            <div class="farm-statistics-card__header">
              <div>
                <div class="farm-statistics-card__title">决策提示</div>
                <div class="farm-statistics-card__desc">基于当前统计结果自动提炼关键关注点。</div>
              </div>
              <el-button link type="primary" @click="goToModule('task')">查看任务与记录</el-button>
            </div>
          </template>
          <div class="farm-statistics-alerts">
            <div
              v-for="(item, index) in insights"
              :key="`${index}-${item}`"
              class="farm-statistics-alerts__item"
            >
              {{ item }}
            </div>
            <el-empty v-if="!insights.length" description="暂无可提示内容" />
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :xl="15">
        <el-card shadow="never" class="farm-statistics-card">
          <template #header>
            <div class="farm-statistics-card__header">
              <div>
                <div class="farm-statistics-card__title">近期农事动态</div>
                <div class="farm-statistics-card__desc">展示最近完成的农事记录，便于复盘与追踪执行结果。</div>
              </div>
              <el-button link type="primary" @click="goToModule('record')">查看农事记录</el-button>
            </div>
          </template>
          <el-table
            :data="recentRecordRows"
            stripe
            size="small"
            :max-height="240"
            @row-click="goToModule('record')"
          >
            <el-table-column label="基地名称" prop="baseName" min-width="130" />
            <el-table-column label="地块名称" prop="plotName" min-width="130" />
            <el-table-column label="农事类型" prop="farmTypeName" min-width="120" />
            <el-table-column label="作物名称" prop="cropName" min-width="120" />
            <el-table-column label="品种名称" prop="varietyName" min-width="120" />
            <el-table-column label="执行人" prop="executorName" min-width="110" />
            <el-table-column label="记录时间" min-width="170">
              <template #default="scope">
                {{ formatDateTime(scope.row.recordTime) || '-' }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </ContentWrap>
  </div>
</template>

<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import dayjs from 'dayjs'
import { useRouter } from 'vue-router'
import { SmartIotCropApi, SmartIotCropVO } from '@/api/smartiot/crop'
import { SmartIotFarmDefinitionApi, SmartIotFarmDefinitionVO } from '@/api/smartiot/definition'
import { SmartIotMaterialInventoryApi, SmartIotMaterialInventoryVO } from '@/api/smartiot/material/inventory'
import { MATERIAL_ORDER_STATUS_OPTIONS, SmartIotMaterialPurchaseApi, SmartIotMaterialPurchaseVO } from '@/api/smartiot/material/purchase'
import { SmartIotParkApi, SmartIotParkVO } from '@/api/smartiot/park'
import { SmartIotPlantPlanApi, SmartIotPlantPlanVO } from '@/api/smartiot/plan'
import { buildCropShareFromPlans } from '@/utils/smartiot/planVarietyShare'
import { SmartIotFarmRecordApi, SmartIotFarmRecordVO } from '@/api/smartiot/record'
import { SmartIotFarmTaskApi, SmartIotFarmTaskVO, TASK_STATUS_OPTIONS } from '@/api/smartiot/task'

defineOptions({ name: 'SmartIotFarmOverview' })

/** 紧凑布局下的图表高度（px） */
const chartH = { primary: 260, secondary: 230, tertiary: 210 } as const

type SummaryCard = {
  key: string
  label: string
  value: number | string
  unit?: string
  hint: string
}

type ModuleTargetKey =
  | 'park'
  | 'crop'
  | 'plan'
  | 'task'
  | 'record'
  | 'definition'
  | 'materialInventory'
  | 'materialPurchase'

const router = useRouter()
const loading = ref(false)

const queryParams = reactive({
  parkIds: [] as number[],
  timeRange: [] as string[]
})

const parkRows = ref<SmartIotParkVO[]>([])
const cropRows = ref<SmartIotCropVO[]>([])
const planRows = ref<SmartIotPlantPlanVO[]>([])
const taskRows = ref<SmartIotFarmTaskVO[]>([])
const recordRows = ref<SmartIotFarmRecordVO[]>([])
const inventoryRows = ref<SmartIotMaterialInventoryVO[]>([])
const purchaseRows = ref<SmartIotMaterialPurchaseVO[]>([])
const definitionRows = ref<SmartIotFarmDefinitionVO[]>([])

const parkOptions = computed(() => parkRows.value)
const rangeStart = computed(() => queryParams.timeRange?.[0] ? dayjs(queryParams.timeRange[0]).startOf('day') : null)
const rangeEnd = computed(() => queryParams.timeRange?.[1] ? dayjs(queryParams.timeRange[1]).endOf('day') : null)

const selectedParkNames = computed(() =>
  parkRows.value
    .filter((item) => !queryParams.parkIds.length || queryParams.parkIds.includes(item.id || 0))
    .map((item) => item.parkName)
)

const formatDateTime = (value?: string) => {
  if (!value) return ''
  const parsed = dayjs(value)
  return parsed.isValid() ? parsed.format('YYYY-MM-DD HH:mm:ss') : value
}

const inRange = (value?: string) => {
  if (!rangeStart.value || !rangeEnd.value || !value) return true
  const current = dayjs(value)
  return current.isValid() && current.isAfter(rangeStart.value.subtract(1, 'second')) && current.isBefore(rangeEnd.value.add(1, 'second'))
}

const filterByPark = <T extends { baseName?: string; plantingPark?: string }>(rows: T[]) =>
  rows.filter((item) => {
    if (!selectedParkNames.value.length) return true
    return selectedParkNames.value.includes(item.baseName || item.plantingPark || '')
  })

const filteredParks = computed(() =>
  parkRows.value.filter((item) => !queryParams.parkIds.length || queryParams.parkIds.includes(item.id || 0))
)
const filteredCrops = computed(() => filterByPark(cropRows.value).filter((item) => inRange(item.createTime)))
const filteredPlans = computed(() =>
  filterByPark(planRows.value as Array<SmartIotPlantPlanVO & { plantingPark?: string }>).filter(
    (item) => inRange(item.startTime) || inRange(item.endTime) || inRange(item.createTime)
  )
)
const filteredTasks = computed(() =>
  filterByPark(taskRows.value).filter((item) => inRange(String(item.startTime || '')) || inRange(String(item.endTime || '')) || inRange(String(item.createTime || '')))
)
const filteredRecords = computed(() =>
  filterByPark(recordRows.value).filter((item) => inRange(item.recordTime || item.createTime))
)
const filteredInventory = computed(() => inventoryRows.value)
const filteredPurchases = computed(() => purchaseRows.value.filter((item) => inRange(item.purchaseDate) || inRange(item.createTime)))

const totalPlotCount = computed(() => filteredParks.value.reduce((sum, item) => sum + (item.plotList?.length || 0), 0))
const totalArea = computed(() => filteredParks.value.reduce((sum, item) => sum + Number(item.area || 0), 0))
const totalPlantingArea = computed(() => filteredCrops.value.reduce((sum, item) => sum + Number(item.plantingArea || 0), 0))
const approvedTaskCount = computed(() => filteredTasks.value.filter((item) => item.status === 2).length)
const reviewingTaskCount = computed(() => filteredTasks.value.filter((item) => item.status === 1).length)
const lowStockCount = computed(() => filteredInventory.value.filter((item) => Number(item.stockQuantity || 0) <= 10).length)
const harvestedPlanCount = computed(() => filteredPlans.value.filter((item) => item.harvestStatus === 2).length)
const lastThirtyDayRecordCount = computed(() => {
  const start = dayjs().subtract(30, 'day').startOf('day')
  return filteredRecords.value.filter((item) => item.recordTime && dayjs(item.recordTime).isAfter(start)).length
})

const summaryCards = computed<SummaryCard[]>(() => [
  { key: 'park', label: '基地数量', value: filteredParks.value.length, hint: `地块总数 ${totalPlotCount.value} 个` },
  { key: 'area', label: '基地总面积', value: totalArea.value.toFixed(2), unit: '亩', hint: `平均每基地 ${(totalArea.value / Math.max(filteredParks.value.length, 1)).toFixed(2)} 亩` },
  { key: 'crop', label: '作物品种数', value: filteredCrops.value.length, hint: `种植总面积 ${totalPlantingArea.value.toFixed(2)} 亩` },
  { key: 'plan', label: '启用种植计划', value: filteredPlans.value.filter((item) => item.status === 1).length, hint: `已采收计划 ${harvestedPlanCount.value} 个` },
  { key: 'task', label: '审批通过任务', value: approvedTaskCount.value, hint: `审批中 ${reviewingTaskCount.value} 个` },
  { key: 'record', label: '农事记录数', value: filteredRecords.value.length, hint: `近 30 天完成 ${lastThirtyDayRecordCount.value} 条` },
  { key: 'inventory', label: '库存农资种类', value: filteredInventory.value.length, hint: `低库存预警 ${lowStockCount.value} 种` },
  { key: 'definition', label: '启用农事定义', value: definitionRows.value.filter((item) => item.status === 1).length, hint: `农事知识模板 ${definitionRows.value.length} 项` }
])

const modulePathMap: Record<ModuleTargetKey, string> = {
  park: '/smartfarm/base/park',
  crop: '/smartfarm/base/crop',
  plan: '/smartfarm/plant/plan',
  task: '/smartfarm/plant/task',
  record: '/smartfarm/plant/record',
  definition: '/smartfarm/plant/definition',
  materialInventory: '/smartfarm/material/inventory',
  materialPurchase: '/smartfarm/material/purchase'
}

const goToModule = (target: ModuleTargetKey) => {
  router.push(modulePathMap[target])
}

const handleSummaryCardClick = (key: string) => {
  const targetMap: Record<string, ModuleTargetKey> = {
    park: 'park',
    area: 'park',
    crop: 'crop',
    plan: 'plan',
    task: 'task',
    record: 'record',
    inventory: 'materialInventory',
    definition: 'definition'
  }
  const target = targetMap[key]
  if (target) {
    goToModule(target)
  }
}

const handleTaskTrendClick = (params?: any) => {
  if (params?.seriesName === '完成记录') {
    goToModule('record')
    return
  }
  goToModule('task')
}

const handleMaterialChartClick = (params?: any) => {
  if (params?.seriesName === '库存 Top5') {
    goToModule('materialInventory')
    return
  }
  goToModule('materialPurchase')
}

const lastSixMonths = computed(() => Array.from({ length: 6 }).map((_, index) => dayjs().subtract(5 - index, 'month').format('YYYY-MM')))

const parkAreaChartOptions = computed<EChartsOption>(() => {
  const rows = filteredParks.value
  return {
    tooltip: { trigger: 'axis' },
    legend: { top: 2, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 11 } },
    grid: { left: 20, right: 18, bottom: 18, top: 28, containLabel: true },
    xAxis: { type: 'category', data: rows.map((item) => item.parkName), axisLabel: { fontSize: 11 } },
    yAxis: [
      { type: 'value', name: '面积(亩)', nameTextStyle: { fontSize: 11 }, axisLabel: { fontSize: 11 } },
      { type: 'value', name: '地块数', nameTextStyle: { fontSize: 11 }, axisLabel: { fontSize: 11 }, splitLine: { show: false } }
    ],
    series: [
      { name: '基地面积', type: 'bar', barMaxWidth: 22, itemStyle: { color: '#5B8FF9', borderRadius: [6, 6, 0, 0] }, data: rows.map((item) => Number(item.area || 0)) },
      { name: '地块数量', type: 'line', smooth: true, yAxisIndex: 1, symbolSize: 5, itemStyle: { color: '#5AD8A6' }, data: rows.map((item) => item.plotList?.length || 0) }
    ]
  }
})

/** 与大屏「作物品种占比」相同：种植计划 × varietyName × 种植面积（亩） */
const cropVarietyChartOptions = computed<EChartsOption>(() => {
  const data = buildCropShareFromPlans(filteredPlans.value, parkRows.value)
  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} 亩 ({d}%)' },
    legend: { bottom: 2, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 11 } },
    series: [
      {
        type: 'pie',
        radius: ['36%', '58%'],
        center: ['50%', '46%'],
        label: { fontSize: 11, formatter: '{b}\n{d}%' },
        data: data.map((item) => ({ name: item.name, value: item.value }))
      }
    ]
  }
})

const taskTrendChartOptions = computed<EChartsOption>(() => {
  const taskMap = Object.fromEntries(lastSixMonths.value.map((item) => [item, 0]))
  const recordMap = Object.fromEntries(lastSixMonths.value.map((item) => [item, 0]))
  filteredTasks.value.forEach((item) => {
    const key = dayjs(String(item.createTime || item.startTime)).format('YYYY-MM')
    if (taskMap[key] !== undefined) taskMap[key] += 1
  })
  filteredRecords.value.forEach((item) => {
    const key = dayjs(String(item.recordTime || item.createTime)).format('YYYY-MM')
    if (recordMap[key] !== undefined) recordMap[key] += 1
  })
  return {
    tooltip: { trigger: 'axis' },
    legend: { top: 2, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 11 } },
    grid: { left: 20, right: 18, bottom: 18, top: 28, containLabel: true },
    xAxis: { type: 'category', data: lastSixMonths.value, axisLabel: { fontSize: 11 } },
    yAxis: { type: 'value', name: '数量', nameTextStyle: { fontSize: 11 }, axisLabel: { fontSize: 11 } },
    series: [
      { name: '农事任务', type: 'bar', barMaxWidth: 20, itemStyle: { color: '#6C5CE7', borderRadius: [6, 6, 0, 0] }, data: lastSixMonths.value.map((key) => taskMap[key]) },
      { name: '完成记录', type: 'line', smooth: true, symbolSize: 5, itemStyle: { color: '#FF9D4D' }, data: lastSixMonths.value.map((key) => recordMap[key]) }
    ]
  }
})

const taskStatusChartOptions = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: 2, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 11 } },
  series: [{
    type: 'pie',
    radius: ['34%', '56%'],
    center: ['50%', '46%'],
    label: { fontSize: 11, formatter: '{b}\n{c}' },
    data: TASK_STATUS_OPTIONS.map((item) => ({
      name: item.label,
      value: filteredTasks.value.filter((task) => task.status === item.value).length
    }))
  }]
}))

const farmTypeRankChartOptions = computed<EChartsOption>(() => {
  const rows = Object.entries(
    filteredRecords.value.reduce((acc, item) => {
      const key = item.farmTypeName || '未分类'
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {} as Record<string, number>)
  ).sort((a, b) => b[1] - a[1]).slice(0, 8)
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 72, right: 16, bottom: 16, top: 10, containLabel: true },
    xAxis: { type: 'value', axisLabel: { fontSize: 11 } },
    yAxis: { type: 'category', data: rows.map((item) => item[0]), axisLabel: { fontSize: 11 } },
    series: [{ type: 'bar', data: rows.map((item) => item[1]), barMaxWidth: 16, itemStyle: { color: '#36CFC9', borderRadius: [0, 6, 6, 0] } }]
  }
})

const materialStatusChartOptions = computed<EChartsOption>(() => {
  const purchaseStatusData = MATERIAL_ORDER_STATUS_OPTIONS.map((status) => filteredPurchases.value.filter((item) => item.orderStatus === status).length)
  const inventoryTopRows = [...filteredInventory.value].sort((a, b) => Number(b.stockQuantity || 0) - Number(a.stockQuantity || 0)).slice(0, 5)
  return {
    tooltip: { trigger: 'axis' },
    legend: { top: 2, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 11 } },
    grid: { left: 20, right: 18, bottom: 32, top: 28, containLabel: true },
    xAxis: [{ type: 'category', data: MATERIAL_ORDER_STATUS_OPTIONS, axisLabel: { fontSize: 10, interval: 0, rotate: 0 } }],
    yAxis: [
      { type: 'value', name: '采购单数', nameTextStyle: { fontSize: 11 }, axisLabel: { fontSize: 11 } },
      { type: 'value', name: '库存数量', nameTextStyle: { fontSize: 11 }, axisLabel: { fontSize: 11 }, splitLine: { show: false } }
    ],
    series: [
      { name: '采购状态分布', type: 'bar', barMaxWidth: 20, itemStyle: { color: '#F6BD16', borderRadius: [6, 6, 0, 0] }, data: purchaseStatusData },
      { name: '库存 Top5', type: 'line', smooth: true, yAxisIndex: 1, symbolSize: 5, itemStyle: { color: '#5B8FF9' }, data: MATERIAL_ORDER_STATUS_OPTIONS.map((_, index) => Number(inventoryTopRows[index]?.stockQuantity || 0)) }
    ]
  }
})

const recentRecordRows = computed(() =>
  [...filteredRecords.value]
    .sort((a, b) => dayjs(String(b.recordTime || b.createTime || '')).valueOf() - dayjs(String(a.recordTime || a.createTime || '')).valueOf())
    .slice(0, 8)
)

const insights = computed(() => {
  const result: string[] = []
  if (lowStockCount.value > 0) result.push(`当前共有 ${lowStockCount.value} 种农资库存低于 10，建议优先核查补货计划与采购推进状态。`)
  if (reviewingTaskCount.value > 0) result.push(`有 ${reviewingTaskCount.value} 个农事任务仍处于审批中，建议关注审批滞留对作业节奏的影响。`)
  if (filteredPlans.value.filter((item) => item.status === 1).length > approvedTaskCount.value) result.push('启用中的种植计划数量高于审批通过任务数量，建议补充计划对应的作业任务拆解。')
  if (!filteredRecords.value.length) result.push('当前筛选范围内暂无农事记录，建议核查执行填报闭环是否完整。')
  const largestPark = [...filteredParks.value].sort((a, b) => Number(b.area || 0) - Number(a.area || 0))[0]
  if (largestPark) result.push(`当前面积最大的基地为“${largestPark.parkName}”，面积 ${Number(largestPark.area || 0).toFixed(2)} 亩，可作为重点经营单元持续跟踪。`)
  const topFarmType = Object.entries(
    filteredRecords.value.reduce((acc, item) => {
      const key = item.farmTypeName || '未分类'
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {} as Record<string, number>)
  ).sort((a, b) => b[1] - a[1])[0]
  if (topFarmType) result.push(`近阶段高频农事类型为“${topFarmType[0]}”，累计 ${topFarmType[1]} 次，建议结合季节性规律优化标准作业模板。`)
  return result
})

const reloadData = async () => {
  loading.value = true
  try {
    const [parkPage, cropList, planPage, taskPage, recordList, inventoryPage, purchasePage, definitionList] = await Promise.all([
      SmartIotParkApi.getPage({ pageNo: 1, pageSize: 200 }),
      SmartIotCropApi.getList(),
      SmartIotPlantPlanApi.getPage({ pageNo: 1, pageSize: 200 }),
      SmartIotFarmTaskApi.getPage({ pageNo: 1, pageSize: 200 }),
      SmartIotFarmRecordApi.getList({}),
      SmartIotMaterialInventoryApi.getPage({ pageNo: 1, pageSize: 200 }),
      SmartIotMaterialPurchaseApi.getPage({ pageNo: 1, pageSize: 200 }),
      SmartIotFarmDefinitionApi.getSimpleList()
    ])
    parkRows.value = parkPage.list || []
    cropRows.value = cropList || []
    planRows.value = planPage.list || []
    taskRows.value = taskPage.list || []
    recordRows.value = recordList || []
    inventoryRows.value = inventoryPage.list || []
    purchaseRows.value = purchasePage.list || []
    definitionRows.value = definitionList || []
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await reloadData()
})
</script>

<style scoped>
.farm-statistics-root :deep(.el-card__header) {
  padding: 10px 14px;
  min-height: auto;
}

.farm-statistics-root :deep(.el-card__body) {
  padding: 10px 14px 12px;
}

/* ContentWrap 默认 mb-15px，整页略收紧垂直间距 */
.farm-statistics-root :deep(.mb-15px) {
  margin-bottom: 10px !important;
}

.farm-statistics-page__hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}
.farm-statistics-page__title {
  font-size: 18px;
  font-weight: 700;
  color: #1f2f3d;
  line-height: 1.25;
}
.farm-statistics-page__desc {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--el-text-color-secondary);
  max-width: 920px;
}
.farm-statistics-page__filters {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.farm-statistics-kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}
.farm-statistics-kpi {
  padding: 10px 12px;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(91, 143, 249, 0.12), rgba(54, 207, 201, 0.08)), #fff;
  border: 1px solid rgba(91, 143, 249, 0.12);
}
.farm-statistics-kpi--clickable {
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}
.farm-statistics-kpi--clickable:hover {
  transform: translateY(-1px);
  border-color: rgba(91, 143, 249, 0.38);
  box-shadow: 0 8px 16px rgba(91, 143, 249, 0.1);
}
.farm-statistics-kpi__label {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  line-height: 1.3;
}
.farm-statistics-kpi__value {
  margin-top: 6px;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.1;
  color: #1f2f3d;
}
.farm-statistics-kpi__unit {
  margin-left: 2px;
  font-size: 12px;
  font-weight: 500;
  color: #5b8ff9;
}
.farm-statistics-kpi__link {
  margin-top: 6px;
  font-size: 11px;
  color: #5b8ff9;
  line-height: 1.3;
}
.farm-statistics-kpi__hint {
  margin-top: 4px;
  font-size: 11px;
  line-height: 1.35;
  color: #5f6b7a;
}
.farm-statistics-card {
  border-radius: 12px;
}
.farm-statistics-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.farm-statistics-card__title {
  font-size: 14px;
  font-weight: 700;
  color: #1f2f3d;
  line-height: 1.3;
}
.farm-statistics-card__desc {
  margin-top: 2px;
  font-size: 11px;
  line-height: 1.4;
  color: var(--el-text-color-secondary);
}
.farm-statistics-alerts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.farm-statistics-alerts__item {
  padding: 8px 10px;
  border-radius: 8px;
  background: linear-gradient(135deg, rgba(255, 157, 77, 0.12), rgba(250, 173, 20, 0.08));
  border: 1px solid rgba(255, 157, 77, 0.18);
  line-height: 1.55;
  font-size: 12px;
  color: #5f4b32;
}
@media (max-width: 1440px) {
  .farm-statistics-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 768px) {
  .farm-statistics-kpis {
    grid-template-columns: 1fr;
  }
  .farm-statistics-page__filters {
    width: 100%;
  }
}
</style>
