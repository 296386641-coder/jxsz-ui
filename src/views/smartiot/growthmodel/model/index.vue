<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="90px">
      <el-form-item label="模型名称" prop="modelName">
        <el-input v-model="queryParams.modelName" class="!w-240px" clearable placeholder="请输入模型名称" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="模型类型" prop="modelType">
        <el-select v-model="queryParams.modelType" class="!w-240px" clearable placeholder="请选择模型类型">
          <el-option v-for="item in GROWTH_MODEL_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" class="!w-240px" clearable placeholder="请选择状态">
          <el-option v-for="item in GROWTH_STATUS_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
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
    <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true">
      <el-table-column label="模型名称" prop="modelName" min-width="160" />
      <el-table-column label="版本" width="90">
        <template #default="scope">V{{ scope.row.versionNo || 1 }}</template>
      </el-table-column>
      <el-table-column label="模型类型" prop="modelType" min-width="120" />
      <el-table-column label="关联品种" prop="varietyName" min-width="120" />
      <el-table-column label="关联品类" prop="categoryName" min-width="120" />
      <el-table-column label="历史来源" min-width="140">
        <template #default="scope">
          <span>{{ scope.row.sourceModelId ? `复制自 #${scope.row.sourceModelId}` : '初始版本' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="120">
        <template #default="scope">
          <el-switch
            v-model="scope.row.status"
            :active-value="1"
            :inactive-value="0"
            @change="handleStatusChange(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="监测参数" prop="modelField" min-width="220" />
      <el-table-column label="创建时间" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="primary" @click="handleCopy(scope.row.id)">复制</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNo" :total="total" @pagination="getList" />
  </ContentWrap>
  <GrowthStandardModelForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import {
  SmartIotGrowthStandardModelApi,
  SmartIotGrowthStandardModelVO
} from '@/api/smartiot/growthmodel/model'
import { GROWTH_MODEL_TYPE_OPTIONS, GROWTH_STATUS_OPTIONS } from '@/api/smartiot/growthmodel/common'
import GrowthStandardModelForm from './GrowthStandardModelForm.vue'

defineOptions({ name: 'SmartIotGrowthStandardModel' })

const { t } = useI18n()
const message = useMessage()
const loading = ref(false)
const list = ref<SmartIotGrowthStandardModelVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const formRef = ref()
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  modelName: '',
  modelType: '',
  status: undefined as number | undefined
})

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotGrowthStandardModelApi.getPage(queryParams)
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

const handleCopy = async (id: number) => {
  await SmartIotGrowthStandardModelApi.copy(id)
  message.success('复制成功，已生成新版本草稿')
  await getList()
}

const handleStatusChange = async (row: SmartIotGrowthStandardModelVO) => {
  const status = row.status === 1 ? 1 : 0
  try {
    await SmartIotGrowthStandardModelApi.updateStatus(row.id!, status)
    message.success('状态更新成功')
  } catch {
    row.status = status === 1 ? 0 : 1
  }
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotGrowthStandardModelApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => {
  getList()
})
</script>
