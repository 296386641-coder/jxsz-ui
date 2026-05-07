<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="90px">
      <el-form-item label="供应商" prop="supplierName"><el-input v-model="queryParams.supplierName" class="!w-240px" clearable @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="采购单号" prop="purchaseNo"><el-input v-model="queryParams.purchaseNo" class="!w-240px" clearable @keyup.enter="handleQuery" /></el-form-item>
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
      <el-table-column label="供应商名称" prop="supplierName" min-width="160" />
      <el-table-column label="采购单号" prop="purchaseNo" min-width="140" />
      <el-table-column label="采购日期" prop="purchaseDate" :formatter="dateFormatter2" width="120" />
      <el-table-column label="采购金额" prop="purchaseAmount" min-width="120" />
      <el-table-column label="订单状态" prop="orderStatus" min-width="110" />
      <el-table-column label="操作" fixed="right" width="210">
        <template #default="scope">
          <el-button link type="primary" @click="openDetail(scope.row.id)">订单详情</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
  </ContentWrap>
  <PurchaseForm ref="formRef" @success="getList" />
  <PurchaseDetailDialog ref="detailRef" />
  <MaterialImportForm
    ref="importRef"
    title="农资采购订单导入"
    template-file-name="农资采购订单导入模板.xls"
    :template-api="SmartIotMaterialPurchaseApi.importTemplate"
    :import-api="SmartIotMaterialPurchaseApi.importExcel"
    @success="getList"
  />
</template>

<script setup lang="ts">
import download from '@/utils/download'
import { dateFormatter2 } from '@/utils/formatTime'
import { SmartIotMaterialPurchaseApi, SmartIotMaterialPurchaseVO } from '@/api/smartiot/material/purchase'
import MaterialImportForm from '../components/MaterialImportForm.vue'
import PurchaseDetailDialog from './PurchaseDetailDialog.vue'
import PurchaseForm from './PurchaseForm.vue'

defineOptions({ name: 'SmartIotMaterialPurchase' })

const { t } = useI18n()
const message = useMessage()
const loading = ref(false)
const list = ref<SmartIotMaterialPurchaseVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const formRef = ref()
const detailRef = ref()
const importRef = ref()
const queryParams = reactive({ pageNo: 1, pageSize: 10, supplierName: '', purchaseNo: '' })

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotMaterialPurchaseApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const openForm = (type: string, id?: number) => formRef.value.open(type, id)
const openDetail = (id: number) => detailRef.value.open(id)
const openImport = () => importRef.value.open()
const handleExport = async () => download.excel(await SmartIotMaterialPurchaseApi.exportExcel(queryParams), '农资采购订单.xls')
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotMaterialPurchaseApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(getList)
</script>
