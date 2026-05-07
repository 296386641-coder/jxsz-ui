<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="90px">
      <el-form-item label="基地名称" prop="baseName">
        <el-input v-model="queryParams.baseName" class="!w-220px" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="地块名称" prop="plotName">
        <el-input v-model="queryParams.plotName" class="!w-220px" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="作物名称" prop="cropName">
        <el-input v-model="queryParams.cropName" class="!w-220px" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="作物品种" prop="varietyName">
        <el-input v-model="queryParams.varietyName" class="!w-220px" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="农事类型" prop="farmTypeName">
        <el-input v-model="queryParams.farmTypeName" class="!w-220px" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="时间范围" prop="recordTimeRange">
        <el-date-picker
          v-model="queryParams.recordTimeRange"
          type="datetimerange"
          value-format="YYYY-MM-DD HH:mm:ss"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          class="!w-360px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
      </el-form-item>
      <el-form-item class="ml-auto">
        <el-radio-group v-model="viewMode" size="default">
          <el-radio-button label="card">卡片</el-radio-button>
          <el-radio-button label="table">列表</el-radio-button>
        </el-radio-group>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap v-if="viewMode === 'table'">
    <el-table v-loading="loading" :data="list" stripe row-key="id">
      <el-table-column label="任务名称" prop="taskName" min-width="180" />
      <el-table-column label="基地名称" prop="baseName" min-width="140" />
      <el-table-column label="地块名称" prop="plotName" min-width="140" />
      <el-table-column label="作物名称" prop="cropName" min-width="120" />
      <el-table-column label="作物品种" prop="varietyName" min-width="120" />
      <el-table-column label="农事类型" prop="farmTypeName" min-width="120" />
      <el-table-column label="执行人" prop="responsibleUserName" min-width="110" />
      <el-table-column label="作业开始" prop="actualStartTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="作业完成" prop="actualEndTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="执行结果" prop="executionResult" min-width="180" show-overflow-tooltip />
      <el-table-column label="完成说明" prop="completionRemark" min-width="220" show-overflow-tooltip />
      <el-table-column label="任务要求" prop="taskRequirement" min-width="220" show-overflow-tooltip />
      <el-table-column label="验收标准" prop="acceptanceStandard" min-width="220" show-overflow-tooltip />
      <el-table-column label="计划时间" min-width="220">
        <template #default="scope">
          {{ dateFormatter(undefined, undefined, scope.row.taskStartTime) || '-' }} 至
          {{ dateFormatter(undefined, undefined, scope.row.taskEndTime) || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="附件" min-width="180" show-overflow-tooltip>
        <template #default="scope">{{ formatAttachmentSummary(scope.row.attachmentUrls) }}</template>
      </el-table-column>
    </el-table>
    <Pagination
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      :total="total"
      @pagination="getTableList"
    />
  </ContentWrap>

  <ContentWrap v-else class="record-calendar-page">
    <div class="record-calendar">
      <aside class="record-calendar__sidebar">
        <div class="record-calendar__panel">
          <div class="record-calendar__panel-title">月份选择</div>
          <el-date-picker
            v-model="selectedMonth"
            type="month"
            value-format="YYYY-MM"
            class="!w-1/1"
            @change="handleMonthChange"
          />
          <div class="record-calendar__month-range">
            {{ currentMonthLabel }}
          </div>
        </div>
        <div class="record-calendar__panel">
          <div class="record-calendar__panel-title">农事类型图例</div>
          <div v-if="legendItems.length" class="record-calendar__legend">
            <div v-for="item in legendItems" :key="item.name" class="record-calendar__legend-item">
              <span class="record-calendar__legend-dot" :style="{ backgroundColor: item.color }"></span>
              <span>{{ item.name }}</span>
            </div>
          </div>
          <div v-else class="record-calendar__empty">当前月份暂无完成任务</div>
        </div>
      </aside>

      <section class="record-calendar__content" v-loading="calendarLoading">
        <div class="record-calendar__week">
          <div v-for="weekday in weekdays" :key="weekday" class="record-calendar__week-item">
            {{ weekday }}
          </div>
        </div>
        <div class="record-calendar__grid">
          <div
            v-for="cell in calendarCells"
            :key="cell.date"
            class="record-calendar__cell"
            :class="{ 'is-other-month': !cell.isCurrentMonth }"
          >
            <div class="record-calendar__cell-day">{{ cell.day }}</div>
            <div v-if="cell.records.length" class="record-calendar__tasks">
              <div
                v-for="record in cell.records"
                :key="`${cell.date}-${record.id}`"
                class="record-calendar__task"
                :style="{ borderLeftColor: getFarmTypeColor(record.farmTypeName) }"
              >
                <div class="record-calendar__task-title">
                  <span class="record-calendar__task-dot" :style="{ backgroundColor: getFarmTypeColor(record.farmTypeName) }"></span>
                  <el-tooltip placement="top" :content="buildTaskTooltip(record)">
                    <span class="record-calendar__task-name">{{ record.taskName }}</span>
                  </el-tooltip>
                </div>
                <div class="record-calendar__task-meta">
                  {{ record.baseName }} / {{ record.plotName }}
                </div>
                <div class="record-calendar__task-meta">
                  {{ record.cropName }} / {{ record.varietyName }}
                </div>
              </div>
            </div>
            <div v-else class="record-calendar__empty-day">暂无完成任务</div>
          </div>
        </div>
      </section>
    </div>
  </ContentWrap>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { computed } from 'vue'
import { dateFormatter } from '@/utils/formatTime'
import {
  SmartIotFarmRecordApi,
  SmartIotFarmRecordQuery,
  SmartIotFarmRecordVO
} from '@/api/smartiot/record'

defineOptions({ name: 'SmartIotRecord' })

const loading = ref(false)
const calendarLoading = ref(false)
const list = ref<SmartIotFarmRecordVO[]>([])
const calendarList = ref<SmartIotFarmRecordVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const viewMode = ref<'table' | 'card'>('card')
const selectedMonth = ref(dayjs().format('YYYY-MM'))
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  baseName: '',
  plotName: '',
  cropName: '',
  varietyName: '',
  farmTypeName: '',
  recordTimeRange: [] as string[]
})

const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const farmTypePalette = ['#0f766e', '#2563eb', '#ea580c', '#7c3aed', '#16a34a', '#dc2626', '#0891b2', '#ca8a04']

const buildQueryParams = (range?: [string, string]): SmartIotFarmRecordQuery => ({
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize,
  baseName: queryParams.baseName || undefined,
  plotName: queryParams.plotName || undefined,
  cropName: queryParams.cropName || undefined,
  varietyName: queryParams.varietyName || undefined,
  farmTypeName: queryParams.farmTypeName || undefined,
  recordTimeStart: range?.[0] || queryParams.recordTimeRange?.[0] || undefined,
  recordTimeEnd: range?.[1] || queryParams.recordTimeRange?.[1] || undefined
})

const currentMonthLabel = computed(() => dayjs(`${selectedMonth.value}-01`).format('YYYY年MM月'))

const farmTypeColorMap = computed(() => {
  const names = Array.from(new Set(calendarList.value.map((item) => item.farmTypeName).filter(Boolean)))
  return names.reduce<Record<string, string>>((acc, name, index) => {
    acc[name] = farmTypePalette[index % farmTypePalette.length]
    return acc
  }, {})
})

const legendItems = computed(() =>
  Object.entries(farmTypeColorMap.value).map(([name, color]) => ({ name, color }))
)

const calendarCells = computed(() => {
  const current = dayjs(`${selectedMonth.value}-01`)
  const start = current.startOf('month')
  const end = current.endOf('month')
  const startWeekday = (start.day() + 6) % 7
  const gridStart = start.subtract(startWeekday, 'day')
  const endWeekday = (end.day() + 6) % 7
  const gridEnd = end.add(6 - endWeekday, 'day')
  const recordsByDate = calendarList.value.reduce<Record<string, SmartIotFarmRecordVO[]>>((acc, item) => {
    if (!item.recordTime) {
      return acc
    }
    const key = dayjs(item.recordTime).format('YYYY-MM-DD')
    if (!acc[key]) {
      acc[key] = []
    }
    acc[key].push(item)
    return acc
  }, {})
  const cells: Array<{ date: string; day: number; isCurrentMonth: boolean; records: SmartIotFarmRecordVO[] }> = []
  let cursor = gridStart
  while (cursor.isBefore(gridEnd) || cursor.isSame(gridEnd, 'day')) {
    const key = cursor.format('YYYY-MM-DD')
    cells.push({
      date: key,
      day: cursor.date(),
      isCurrentMonth: cursor.isSame(current, 'month'),
      records: (recordsByDate[key] || []).sort((a, b) => (a.recordTime || '').localeCompare(b.recordTime || ''))
    })
    cursor = cursor.add(1, 'day')
  }
  return cells
})

const getFarmTypeColor = (farmTypeName?: string) => {
  if (farmTypeName && farmTypeColorMap.value[farmTypeName]) {
    return farmTypeColorMap.value[farmTypeName]
  }
  const fallbackIndex = Math.abs((farmTypeName || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0))
  return farmTypePalette[fallbackIndex % farmTypePalette.length]
}

const buildTaskTooltip = (record: SmartIotFarmRecordVO) =>
  [
    `任务名称：${record.taskName || '-'}`,
    `农事类型：${record.farmTypeName || '-'}`,
    `执行人：${record.responsibleUserName || '-'}`,
    `完成时间：${record.actualEndTime || '-'}`,
    `执行结果：${record.executionResult || '-'}`,
    `完成说明：${record.completionRemark || '-'}`
  ].join('\n')

const formatAttachmentSummary = (attachmentUrls?: string) => {
  if (!attachmentUrls) {
    return '-'
  }
  return attachmentUrls
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean).length + ' 个附件'
}

const getMonthRange = (): [string, string] => {
  const start = dayjs(`${selectedMonth.value}-01`).startOf('month').format('YYYY-MM-DD HH:mm:ss')
  const end = dayjs(`${selectedMonth.value}-01`).endOf('month').format('YYYY-MM-DD HH:mm:ss')
  return [start, end]
}

const getTableList = async () => {
  loading.value = true
  try {
    const data = await SmartIotFarmRecordApi.getPage(buildQueryParams())
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const getCalendarList = async () => {
  calendarLoading.value = true
  try {
    calendarList.value = await SmartIotFarmRecordApi.getList(buildQueryParams(getMonthRange()))
  } finally {
    calendarLoading.value = false
  }
}

const handleQuery = async () => {
  queryParams.pageNo = 1
  if (viewMode.value === 'table') {
    await getTableList()
    return
  }
  await getCalendarList()
}

const resetQuery = async () => {
  queryFormRef.value?.resetFields()
  queryParams.recordTimeRange = []
  queryParams.pageNo = 1
  if (viewMode.value === 'table') {
    await getTableList()
    return
  }
  await getCalendarList()
}

const handleMonthChange = async () => {
  if (viewMode.value === 'card') {
    await getCalendarList()
  }
}

watch(viewMode, async (value) => {
  if (value === 'table') {
    await getTableList()
    return
  }
  await getCalendarList()
})

onMounted(async () => {
  await getCalendarList()
})
</script>

<style scoped>
.record-calendar-page {
  padding: 0;
}

.record-calendar {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 16px;
  min-height: 760px;
}

.record-calendar__sidebar {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.record-calendar__panel {
  border: 1px solid #d7e3f4;
  border-radius: 18px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
  padding: 18px;
  box-shadow: 0 14px 28px rgba(15, 23, 42, 0.05);
}

.record-calendar__panel-title {
  margin-bottom: 14px;
  color: #0f172a;
  font-size: 16px;
  font-weight: 600;
}

.record-calendar__month-range {
  margin-top: 14px;
  color: #475569;
  font-size: 13px;
}

.record-calendar__legend {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.record-calendar__legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #334155;
  font-size: 14px;
}

.record-calendar__legend-dot,
.record-calendar__task-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  flex: 0 0 auto;
}

.record-calendar__content {
  border: 1px solid #d7e3f4;
  border-radius: 18px;
  background: #fff;
  overflow: hidden;
}

.record-calendar__week {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.record-calendar__week-item {
  padding: 16px 8px;
  text-align: center;
  color: #0f172a;
  font-size: 16px;
  font-weight: 600;
}

.record-calendar__grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.record-calendar__cell {
  min-height: 168px;
  border-right: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
  padding: 12px;
  background: #fff;
}

.record-calendar__cell:nth-child(7n) {
  border-right: none;
}

.record-calendar__cell.is-other-month {
  background: #f8fafc;
}

.record-calendar__cell-day {
  margin-bottom: 10px;
  color: #0f172a;
  font-size: 18px;
  font-weight: 700;
}

.record-calendar__cell.is-other-month .record-calendar__cell-day {
  color: #94a3b8;
}

.record-calendar__tasks {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.record-calendar__task {
  border-left: 4px solid #0f766e;
  border-radius: 12px;
  background: #f8fbff;
  padding: 10px;
}

.record-calendar__task-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.record-calendar__task-name {
  color: #0f172a;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  word-break: break-word;
}

.record-calendar__task-meta {
  color: #64748b;
  font-size: 12px;
  line-height: 1.5;
  word-break: break-word;
}

.record-calendar__empty-day,
.record-calendar__empty {
  color: #94a3b8;
  font-size: 13px;
}

@media (max-width: 1280px) {
  .record-calendar {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .record-calendar__week-item {
    font-size: 14px;
  }

  .record-calendar__cell {
    min-height: 140px;
    padding: 10px;
  }

  .record-calendar__cell-day {
    font-size: 16px;
  }
}
</style>
