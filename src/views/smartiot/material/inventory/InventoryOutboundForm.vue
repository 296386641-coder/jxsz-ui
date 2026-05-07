<template>
  <Dialog v-model="dialogVisible" title="农资出库" width="620">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="loading">
      <el-form-item label="农资编码"><el-input :model-value="currentRow?.materialCode" disabled /></el-form-item>
      <el-form-item label="农资名称"><el-input :model-value="currentRow?.materialName" disabled /></el-form-item>
      <el-form-item label="当前库存"><el-input :model-value="currentRow?.stockQuantity" disabled /></el-form-item>
      <el-form-item label="基地名称" prop="parkId">
        <el-select v-model="formData.parkId" class="!w-1/1" filterable clearable>
          <el-option v-for="item in parkList" :key="item.id" :label="item.parkName" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="出库日期" prop="outboundDate">
        <el-date-picker v-model="formData.outboundDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
      </el-form-item>
      <el-form-item label="出库数量" prop="outboundQuantity">
        <el-input-number v-model="formData.outboundQuantity" :min="0" class="!w-1/1" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="loading" type="primary" @click="submit">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SmartIotParkApi } from '@/api/smartiot/park'
import { SmartIotMaterialInventoryApi, SmartIotMaterialInventoryOutboundVO, SmartIotMaterialInventoryVO } from '@/api/smartiot/material/inventory'

defineOptions({ name: 'InventoryOutboundForm' })

const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const formRef = ref()
const currentRow = ref<SmartIotMaterialInventoryVO>()
const parkList = ref<any[]>([])
const formData = ref<SmartIotMaterialInventoryOutboundVO>({
  parkId: undefined as unknown as number,
  outboundDate: '',
  outboundQuantity: 0
})
const formRules = reactive({
  parkId: [{ required: true, message: '请选择基地名称', trigger: 'change' }],
  outboundDate: [{ required: true, message: '请选择出库日期', trigger: 'change' }],
  outboundQuantity: [{ required: true, message: '请输入出库数量', trigger: 'blur' }]
})

const resetForm = () => {
  formData.value = {
    parkId: undefined as unknown as number,
    outboundDate: '',
    outboundQuantity: 0
  }
  formRef.value?.resetFields()
}

const open = async (row: SmartIotMaterialInventoryVO) => {
  currentRow.value = row
  dialogVisible.value = true
  resetForm()
  parkList.value = await SmartIotParkApi.getSimpleList()
}

const emits = defineEmits(['success'])

const submit = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    await SmartIotMaterialInventoryApi.outbound({
      ...formData.value,
      inventoryId: currentRow.value?.id
    } as SmartIotMaterialInventoryOutboundVO)
    message.success('出库成功')
    dialogVisible.value = false
    emits('success')
  } finally {
    loading.value = false
  }
}

defineExpose({ open })
</script>
