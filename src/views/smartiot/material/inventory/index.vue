<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="90px">
      <el-form-item label="农资名称" prop="materialName"><el-input v-model="queryParams.materialName" class="!w-240px" clearable @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="规格" prop="specification"><el-input v-model="queryParams.specification" class="!w-240px" clearable @keyup.enter="handleQuery" /></el-form-item>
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
      <el-table-column label="农资名称" prop="materialName" min-width="140" />
      <el-table-column label="农资编码" prop="materialCode" min-width="120" />
      <el-table-column label="规格" prop="specification" min-width="140" />
      <el-table-column label="库存数量" prop="stockQuantity" min-width="120" />
      <el-table-column label="生产日期" prop="productionDate" :formatter="dateFormatter2" width="120" />
      <el-table-column label="有效日期" prop="expiryDate" :formatter="dateFormatter2" width="120" />
      <el-table-column label="出库详情" min-width="260">
        <template #default="scope">
          <div v-if="getOutboundDetailLines(scope.row).length" class="outbound-detail-list">
            <div
              v-for="(detail, index) in getOutboundDetailLines(scope.row)"
              :key="`${scope.row.id || scope.row.materialCode}-${index}`"
              class="outbound-detail-item"
            >
              {{ detail }}
            </div>
          </div>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="210">
        <template #default="scope">
          <el-button link type="primary" @click="openOutbound(scope.row)">出库</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
  </ContentWrap>
  <InventoryForm ref="formRef" @success="getList" />
  <InventoryOutboundForm ref="outboundRef" @success="getList" />
  <MaterialImportForm
    ref="importRef"
    title="农资库存导入"
    template-file-name="农资库存导入模板.xls"
    :template-api="SmartIotMaterialInventoryApi.importTemplate"
    :import-api="SmartIotMaterialInventoryApi.importExcel"
    @success="getList"
  />
</template>

<script setup lang="ts">
import download from '@/utils/download'
import { dateFormatter2 } from '@/utils/formatTime'
import { SmartIotMaterialInventoryApi, SmartIotMaterialInventoryVO } from '@/api/smartiot/material/inventory'
import MaterialImportForm from '../components/MaterialImportForm.vue'
import InventoryOutboundForm from './InventoryOutboundForm.vue'
import InventoryForm from './InventoryForm.vue'

defineOptions({ name: 'SmartIotMaterialInventory' })

const { t } = useI18n()
const message = useMessage()
const loading = ref(false)
const list = ref<SmartIotMaterialInventoryVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const formRef = ref()
const outboundRef = ref()
const importRef = ref()
const queryParams = reactive({ pageNo: 1, pageSize: 10, materialName: '', specification: '' })

const getList = async () => {
  loading.value = true
  try {
    const data = await SmartIotMaterialInventoryApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const openForm = (type: string, id?: number) => formRef.value.open(type, id)
const openOutbound = (row: SmartIotMaterialInventoryVO) => outboundRef.value.open(row)
const openImport = () => importRef.value.open()
const handleExport = async () => download.excel(await SmartIotMaterialInventoryApi.exportExcel(queryParams), '农资库存.xls')
const getOutboundDetailLines = (row: SmartIotMaterialInventoryVO) => {
  if (row.outboundDetailList?.length) {
    return row.outboundDetailList
      .slice()
      .sort((a, b) => String(a.outboundDate || '').localeCompare(String(b.outboundDate || '')))
      .map((item) => `${item.outboundDate} 出库 ${item.outboundQuantity} 至 ${item.parkName || '-'}`)
  }
  return String(row.outboundDetail || '')
    .split(/\r?\n|；|;/)
    .map((item) => item.trim())
    .filter(Boolean)
}
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotMaterialInventoryApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(getList)
</script>

<style scoped>
.outbound-detail-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px 0;
}

.outbound-detail-item {
  line-height: 1.5;
  white-space: normal;
  word-break: break-all;
}
</style>
