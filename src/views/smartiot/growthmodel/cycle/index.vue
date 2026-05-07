<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="90px">
      <el-form-item label="品种名称" prop="varietyName">
        <el-input v-model="queryParams.varietyName" class="!w-240px" clearable placeholder="请输入品种名称" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="生长期" prop="growthStage">
        <el-select v-model="queryParams.growthStage" class="!w-240px" clearable placeholder="请选择生长期">
          <el-option v-for="item in GROWTH_STAGE_OPTIONS" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon class="mr-5px" icon="ep:search" />搜索</el-button>
        <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" />重置</el-button>
        <el-button plain type="primary" @click="openForm('create')"><Icon class="mr-5px" icon="ep:plus" />新增</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table
      ref="tableRef"
      v-loading="loading"
      :data="treeList"
      :show-overflow-tooltip="true"
      :stripe="true"
      row-key="id"
      :expand-row-keys="expandRowKeys"
      :tree-props="{ children: 'children' }"
    >
      <el-table-column label="结构节点" prop="displayName" min-width="240" />
      <el-table-column label="节点类型" prop="nodeTypeLabel" width="120" />
      <el-table-column label="品类名称" prop="categoryName" min-width="120" />
      <el-table-column label="生长期" prop="growthStage" min-width="120" />
      <el-table-column label="周期(天)" prop="cycleDays" width="100" />
      <el-table-column label="时间范围" min-width="180">
        <template #default="scope">
          <span>{{ formatStageRange(scope.row) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="环境/事项说明" min-width="260">
        <template #default="scope">
          <span>{{ resolveDescription(scope.row) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="生长地点" prop="growthLocation" min-width="160" />
      <el-table-column label="技术指导" min-width="180">
        <template #default="scope">
          <el-link v-if="scope.row.technicalGuidance" :href="scope.row.technicalGuidance" target="_blank" type="primary">
            查看文件
          </el-link>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="scope">
          <template v-if="scope.row.nodeType === 'cycle'">
            <el-button link type="primary" @click="openForm('update', scope.row.rawId)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row.rawId)">删除</el-button>
          </template>
          <span v-else>-</span>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNo" :total="total" @pagination="getList" />
  </ContentWrap>
  <GrowthCycleForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter, formatDate } from '@/utils/formatTime'
import { useRoute } from 'vue-router'
import { SmartIotGrowthCycleApi, SmartIotGrowthCycleVO } from '@/api/smartiot/growthmodel/cycle'
import { GROWTH_STAGE_OPTIONS } from '@/api/smartiot/growthmodel/common'
import GrowthCycleForm from './GrowthCycleForm.vue'

defineOptions({ name: 'SmartIotGrowthCycle' })

const { t } = useI18n()
const message = useMessage()
const route = useRoute()
const loading = ref(false)
const list = ref<SmartIotGrowthCycleVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const formRef = ref()
const tableRef = ref()
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  varietyName: '',
  growthStage: ''
})

type GrowthCycleTreeNode = {
  id: string
  rawId?: number
  nodeType: 'variety' | 'cycle' | 'item'
  nodeTypeLabel: string
  displayName: string
  categoryName?: string
  growthStage?: string
  cycleDays?: number
  startTime?: string
  endTime?: string
  environmentCondition?: string
  farmingAdvice?: string
  itemContent?: string
  technicalGuidance?: string
  growthLocation?: string
  createTime?: string
  children?: GrowthCycleTreeNode[]
}

const targetVarietyName = computed(() => String(route.query.varietyName || '').trim())
const targetCategoryName = computed(() => String(route.query.categoryName || '').trim())

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotGrowthCycleApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotGrowthCycleApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

const treeList = computed<GrowthCycleTreeNode[]>(() => {
  const groupMap = new Map<string, GrowthCycleTreeNode>()
  list.value.forEach((cycle) => {
    const groupKey = `${cycle.categoryName || ''}-${cycle.varietyName}`
    if (!groupMap.has(groupKey)) {
      groupMap.set(groupKey, {
        id: `variety-${groupKey}`,
        nodeType: 'variety',
        nodeTypeLabel: '品种',
        displayName: cycle.varietyName,
        categoryName: cycle.categoryName,
        children: []
      })
    }
    const varietyNode = groupMap.get(groupKey)!
    const cycleNode: GrowthCycleTreeNode = {
      id: `cycle-${cycle.id}`,
      rawId: cycle.id,
      nodeType: 'cycle',
      nodeTypeLabel: '生长期',
      displayName: cycle.growthStage,
      categoryName: cycle.categoryName,
      growthStage: cycle.growthStage,
      cycleDays: cycle.cycleDays,
      startTime: cycle.startTime,
      endTime: cycle.endTime,
      environmentCondition: cycle.environmentCondition,
      farmingAdvice: cycle.farmingAdvice,
      growthLocation: cycle.growthLocation,
      createTime: cycle.createTime,
      children: (cycle.itemList || []).map((item, index) => ({
        id: `item-${item.id || cycle.id}-${index}`,
        rawId: item.id,
        nodeType: 'item',
        nodeTypeLabel: '周期事项',
        displayName: item.itemName,
        growthStage: item.growthStage,
        cycleDays: item.cycleDays,
        itemContent: item.itemContent,
        technicalGuidance: item.technicalGuidance
      }))
    }
    varietyNode.children = [...(varietyNode.children || []), cycleNode]
  })
  return Array.from(groupMap.values())
})

const expandRowKeys = computed<string[]>(() => {
  const matchedNode = treeList.value.find(
    (item) =>
      item.nodeType === 'variety' &&
      item.displayName === targetVarietyName.value &&
      (!targetCategoryName.value || (item.categoryName || '').trim() === targetCategoryName.value)
  )
  if (matchedNode) {
    return [matchedNode.id, ...(matchedNode.children || []).map((item) => item.id)]
  }
  return treeList.value.flatMap((item) => [item.id, ...((item.children || []).map((child) => child.id))])
})

const normalizeTime = (value?: string | number) => {
  if (value === undefined || value === null || value === '') return undefined
  if (typeof value === 'number' || /^\d+$/.test(String(value))) {
    const numeric = Number(value)
    const timestamp = String(Math.trunc(numeric)).length <= 10 ? numeric * 1000 : numeric
    return new Date(timestamp)
  }
  const parsed = new Date(String(value))
  return Number.isNaN(parsed.getTime()) ? undefined : parsed
}

const formatDisplayTime = (value?: string | number) => {
  const date = normalizeTime(value)
  if (!date) return '-'
  return formatDate(date)
}

const formatStageRange = (row: GrowthCycleTreeNode) => {
  if (!row.startTime && !row.endTime) {
    return '-'
  }
  return `${formatDisplayTime(row.startTime)} 至 ${formatDisplayTime(row.endTime)}`
}

const resolveDescription = (row: GrowthCycleTreeNode) => {
  if (row.nodeType === 'item') {
    return row.itemContent || '-'
  }
  if (row.nodeType === 'cycle') {
    return row.environmentCondition || row.farmingAdvice || '-'
  }
  return '-'
}

const applyRouteQuery = async () => {
  const nextVarietyName = targetVarietyName.value
  const varietyChanged = queryParams.varietyName !== nextVarietyName
  queryParams.varietyName = nextVarietyName
  queryParams.pageNo = 1
  queryParams.pageSize = nextVarietyName ? 200 : 10
  if (varietyChanged || !list.value.length) {
    await getList()
  }
}

watch(
  () => [route.query.varietyName, route.query.categoryName],
  async () => {
    await applyRouteQuery()
  },
  { immediate: true }
)
</script>
