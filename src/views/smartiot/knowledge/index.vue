<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="90px">
      <el-form-item label="快速检索" prop="keyword">
        <el-input
          v-model="queryParams.keyword"
          class="!w-320px"
          clearable
          placeholder="请输入文件名、知识类别、作物品类、描述或关键词"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')"><Icon icon="ep:plus" class="mr-5px" />新增</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" stripe>
      <el-table-column label="文件名" prop="fileName" min-width="220">
        <template #default="scope">
          <el-link :href="scope.row.fileUrl" :underline="false" download target="_blank" type="primary">
            {{ scope.row.fileName }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column label="知识类别" prop="knowledgeCategory" min-width="130" />
      <el-table-column label="作物品类" prop="cropCategory" min-width="130" />
      <el-table-column label="文件描述" prop="fileDescription" min-width="240" show-overflow-tooltip />
      <el-table-column label="关键词" prop="keywords" min-width="180" show-overflow-tooltip />
      <el-table-column label="创建时间" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" fixed="right" width="180">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="primary" @click="handleDownload(scope.row)">下载</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
  </ContentWrap>
  <KnowledgeForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { SmartIotKnowledgeApi, SmartIotKnowledgeVO } from '@/api/smartiot/knowledge'
import KnowledgeForm from './KnowledgeForm.vue'

defineOptions({ name: 'SmartIotKnowledge' })

const { t } = useI18n()
const message = useMessage()
const loading = ref(false)
const list = ref<SmartIotKnowledgeVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const formRef = ref()
const queryParams = reactive({ pageNo: 1, pageSize: 10, keyword: '' })

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotKnowledgeApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const openForm = (type: string, id?: number) => formRef.value.open(type, id)
const handleDownload = (row: SmartIotKnowledgeVO) => window.open(row.fileUrl, '_blank')
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotKnowledgeApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(getList)
</script>
