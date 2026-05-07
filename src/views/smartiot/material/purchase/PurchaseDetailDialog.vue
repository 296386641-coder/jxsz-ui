<template>
  <Dialog v-model="dialogVisible" title="采购订单详情" width="900">
    <el-table v-loading="loading" :data="detailList" border>
      <el-table-column label="农资编码" prop="materialCode" min-width="120" />
      <el-table-column label="农资名称" prop="materialName" min-width="140" />
      <el-table-column label="生产厂家" prop="manufacturer" min-width="160" />
      <el-table-column label="规格" prop="specification" min-width="120" />
      <el-table-column label="数量" prop="quantity" min-width="100" />
      <el-table-column label="采购单价" prop="purchasePrice" min-width="120" />
    </el-table>
  </Dialog>
</template>

<script setup lang="ts">
import { SmartIotMaterialPurchaseApi, SmartIotMaterialPurchaseDetailVO } from '@/api/smartiot/material/purchase'

defineOptions({ name: 'PurchaseDetailDialog' })

const dialogVisible = ref(false)
const loading = ref(false)
const detailList = ref<SmartIotMaterialPurchaseDetailVO[]>([])

const open = async (purchaseId: number) => {
  dialogVisible.value = true
  loading.value = true
  try {
    detailList.value = await SmartIotMaterialPurchaseApi.getDetailList(purchaseId)
  } finally {
    loading.value = false
  }
}

defineExpose({ open })
</script>
