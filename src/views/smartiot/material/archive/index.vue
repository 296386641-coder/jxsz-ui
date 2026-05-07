<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="90px">
      <el-form-item label="类别" prop="category"><el-input v-model="queryParams.category" class="!w-240px" clearable @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="农资名称" prop="name"><el-input v-model="queryParams.name" class="!w-240px" clearable @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')"><Icon icon="ep:plus" class="mr-5px" />新增</el-button>
        <el-button plain @click="openImport"><Icon icon="ep:upload" class="mr-5px" />导入</el-button>
        <el-button plain @click="handleExport"><Icon icon="ep:download" class="mr-5px" />导出</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" stripe>
      <el-table-column label="图片" width="100">
        <template #default="scope">
          <el-image
            v-if="scope.row.imageUrl"
            :src="scope.row.imageUrl"
            fit="cover"
            style="width: 56px; height: 56px; border-radius: 10px"
            preview-teleported
            :preview-src-list="[scope.row.imageUrl]"
          />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="类别" prop="category" min-width="120" />
      <el-table-column label="农资编码" prop="materialCode" min-width="120" />
      <el-table-column label="农资名称" prop="name" min-width="140" />
      <el-table-column label="生产厂家" prop="manufacturer" min-width="160" />
      <el-table-column label="规格" prop="specification" min-width="140" />
      <el-table-column label="采购单位" prop="purchaseUnit" min-width="120" />
      <el-table-column label="采购单价" prop="purchasePrice" min-width="120" />
      <el-table-column label="认证状态" prop="certificationStatus" min-width="110" />
      <el-table-column label="操作" fixed="right" width="150">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
  </ContentWrap>
  <ArchiveForm ref="formRef" @success="getList" />
  <MaterialImportForm
    ref="importRef"
    title="农资基础信息导入"
    template-file-name="农资基础信息导入模板.xls"
    :template-api="SmartIotMaterialArchiveApi.importTemplate"
    :import-api="SmartIotMaterialArchiveApi.importExcel"
    @success="getList"
  />
</template>

<script setup lang="ts">
import download from '@/utils/download'
import { SmartIotMaterialArchiveApi, SmartIotMaterialArchiveVO } from '@/api/smartiot/material/archive'
import MaterialImportForm from '../components/MaterialImportForm.vue'
import ArchiveForm from './ArchiveForm.vue'

defineOptions({ name: 'SmartIotMaterialArchive' })

const { t } = useI18n()
const message = useMessage()
const loading = ref(false)
const list = ref<SmartIotMaterialArchiveVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const formRef = ref()
const importRef = ref()
const queryParams = reactive({ pageNo: 1, pageSize: 10, category: '', name: '' })

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotMaterialArchiveApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const openForm = (type: string, id?: number) => formRef.value.open(type, id)
const openImport = () => importRef.value.open()
const handleExport = async () => download.excel(await SmartIotMaterialArchiveApi.exportExcel(queryParams), '农资基础信息.xls')
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotMaterialArchiveApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(getList)
</script>
