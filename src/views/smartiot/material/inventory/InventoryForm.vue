<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="720">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="农资档案" prop="materialArchiveId">
            <el-select v-model="formData.materialArchiveId" class="!w-1/1" filterable clearable @change="handleMaterialChange">
              <el-option v-for="item in archiveList" :key="item.id" :label="`${item.materialCode} / ${item.name} / ${item.specification}`" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12"><el-form-item label="农资编码" prop="materialCode"><el-input v-model="formData.materialCode" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="农资名称" prop="materialName"><el-input v-model="formData.materialName" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="规格" prop="specification"><el-input v-model="formData.specification" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="库存数量" prop="stockQuantity"><el-input-number v-model="formData.stockQuantity" :min="0" class="!w-1/1" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="生产日期" prop="productionDate"><el-date-picker v-model="formData.productionDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="有效日期" prop="expiryDate"><el-date-picker v-model="formData.expiryDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" /></el-form-item></el-col>
        <el-col :span="24"><el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="3" /></el-form-item></el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SmartIotMaterialArchiveApi } from '@/api/smartiot/material/archive'
import { SmartIotMaterialInventoryApi, SmartIotMaterialInventoryVO } from '@/api/smartiot/material/inventory'

defineOptions({ name: 'InventoryForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const archiveList = ref<any[]>([])
const formData = ref<SmartIotMaterialInventoryVO>({
  materialArchiveId: undefined,
  materialCode: '',
  materialName: '',
  specification: '',
  stockQuantity: 0,
  productionDate: '',
  expiryDate: ''
})
const formRules = reactive({
  materialName: [{ required: true, message: '请输入农资名称', trigger: 'blur' }],
  specification: [{ required: true, message: '请输入规格', trigger: 'blur' }],
  stockQuantity: [{ required: true, message: '请输入库存数量', trigger: 'blur' }],
  productionDate: [{ required: true, message: '请选择生产日期', trigger: 'change' }],
  expiryDate: [{ required: true, message: '请选择有效日期', trigger: 'change' }]
})

const resetForm = () => {
  formData.value = {
    materialArchiveId: undefined,
    materialCode: '',
    materialName: '',
    specification: '',
    stockQuantity: 0,
    productionDate: '',
    expiryDate: ''
  }
  formRef.value?.resetFields()
}

const handleMaterialChange = (id?: number) => {
  const material = archiveList.value.find((item) => item.id === id)
  if (!material) {
    return
  }
  formData.value.materialCode = material.materialCode
  formData.value.materialName = material.name
  formData.value.specification = material.specification
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增农资库存' : '编辑农资库存'
  formType.value = type
  resetForm()
  archiveList.value = await SmartIotMaterialArchiveApi.getSimpleList()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SmartIotMaterialInventoryApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}

defineExpose({ open })

const emits = defineEmits(['success'])

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await SmartIotMaterialInventoryApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotMaterialInventoryApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emits('success')
  } finally {
    formLoading.value = false
  }
}
</script>
