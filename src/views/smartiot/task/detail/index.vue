<template>
  <ContentWrap>
    <el-descriptions :column="2" border>
      <el-descriptions-item label="任务名称">{{ detailData.taskName }}</el-descriptions-item>
      <el-descriptions-item label="审批状态"><el-tag :type="getTag(detailData.status)">{{ getLabel(detailData.status) }}</el-tag></el-descriptions-item>
      <el-descriptions-item label="种植计划">{{ detailData.planName }}</el-descriptions-item>
      <el-descriptions-item label="农事类型">{{ detailData.farmTypeName }}</el-descriptions-item>
      <el-descriptions-item label="基地/地块">{{ detailData.baseName }} / {{ detailData.plotName }}</el-descriptions-item>
      <el-descriptions-item label="作物">{{ detailData.cropName }} / {{ detailData.varietyName }}</el-descriptions-item>
      <el-descriptions-item label="执行人">{{ detailData.executorName }}</el-descriptions-item>
      <el-descriptions-item label="计划时间">{{ formatDate(detailData.startTime) }} 至 {{ formatDate(detailData.endTime) }}</el-descriptions-item>
      <el-descriptions-item label="验收标准" :span="2">{{ detailData.acceptanceStandard }}</el-descriptions-item>
      <el-descriptions-item label="任务要求" :span="2">{{ detailData.taskRequirement || '-' }}</el-descriptions-item>
    </el-descriptions>
  </ContentWrap>
  <ContentWrap>
    <el-tabs model-value="execution">
      <el-tab-pane label="执行信息" name="execution">
        <el-table :data="detailData.executionList || []" stripe>
          <el-table-column label="执行人" prop="executorName" min-width="120" />
          <el-table-column label="开始时间" prop="actualStartTime" :formatter="dateFormatter" width="180" />
          <el-table-column label="完成时间" prop="actualEndTime" :formatter="dateFormatter" width="180" />
          <el-table-column label="执行结果" prop="executionResult" min-width="220" />
          <el-table-column label="完成说明" prop="completionRemark" min-width="180" />
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </ContentWrap>
  <ContentWrap class="text-right">
    <el-button @click="router.back()">返回</el-button>
    <el-button v-if="detailData.processInstanceId" type="primary" plain @click="handleProcessDetail">查看审批</el-button>
  </ContentWrap>
</template>

<script setup lang="ts">
import { dateFormatter, formatDate } from '@/utils/formatTime'
import { SmartIotFarmTaskApi, TASK_STATUS_OPTIONS } from '@/api/smartiot/task'
import { propTypes } from '@/utils/propTypes'

defineOptions({ name: 'SmartIotTaskDetail' })

const router = useRouter()
const route = useRoute()
const props = defineProps({ id: propTypes.number.def(undefined) })
const detailData = ref<any>({})
const currentId = computed(() => Number(props.id || route.params.id || route.query.id || 0))

const getLabel = (value: number) => TASK_STATUS_OPTIONS.find((item) => item.value === value)?.label || '-'
const getTag = (value: number) => TASK_STATUS_OPTIONS.find((item) => item.value === value)?.type || 'info'

const getInfo = async () => { detailData.value = await SmartIotFarmTaskApi.get(currentId.value) }
const handleProcessDetail = () => router.push({ name: 'BpmProcessInstanceDetail', query: { id: detailData.value.processInstanceId } })

onMounted(getInfo)
</script>
