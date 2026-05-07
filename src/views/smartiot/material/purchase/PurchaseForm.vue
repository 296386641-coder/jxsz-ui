<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="980">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="16">
        <el-col :span="12"><el-form-item label="供应商名称" prop="supplierName"><el-input v-model="formData.supplierName" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="采购单号" prop="purchaseNo"><el-input v-model="formData.purchaseNo" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="采购日期" prop="purchaseDate"><el-date-picker v-model="formData.purchaseDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="采购金额"><el-input-number :model-value="purchaseAmount" :min="0" class="!w-1/1" disabled /></el-form-item></el-col>
        <el-col :span="12">
          <el-form-item label="订单状态" prop="orderStatus">
            <el-select v-model="formData.orderStatus" class="!w-1/1">
              <el-option v-for="item in MATERIAL_ORDER_STATUS_OPTIONS" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="采购内容">
            <div class="w-full rounded-12px border border-[var(--el-border-color)] p-12px">
              <div class="mb-12px flex justify-end">
                <el-button type="primary" plain @click="addDetailRow">新增明细</el-button>
              </div>
              <el-table :data="formData.detailList" size="small" border>
                <el-table-column label="农资档案" min-width="190">
                  <template #default="scope">
                    <el-select
                      v-model="scope.row.materialCode"
                      class="!w-1/1"
                      filterable
                      clearable
                      @change="(code) => handleArchiveChange(scope.$index, code)"
                    >
                      <el-option
                        v-for="item in archiveList"
                        :key="item.id"
                        :label="`${item.materialCode} / ${item.name}`"
                        :value="item.materialCode"
                      />
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column label="农资编码" prop="materialCode" min-width="120" />
                <el-table-column label="农资名称" prop="materialName" min-width="120" />
                <el-table-column label="生产厂家" prop="manufacturer" min-width="150" />
                <el-table-column label="规格" prop="specification" min-width="120" />
                <el-table-column label="数量" min-width="110">
                  <template #default="scope"><el-input-number v-model="scope.row.quantity" :min="0" class="!w-1/1" /></template>
                </el-table-column>
                <el-table-column label="采购单价" min-width="120">
                  <template #default="scope"><el-input-number v-model="scope.row.purchasePrice" :min="0" class="!w-1/1" /></template>
                </el-table-column>
                <el-table-column label="操作" width="90" fixed="right">
                  <template #default="scope"><el-button link type="danger" @click="removeDetailRow(scope.$index)">删除</el-button></template>
                </el-table-column>
              </el-table>
            </div>
          </el-form-item>
        </el-col>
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
import {
  MATERIAL_ORDER_STATUS_OPTIONS,
  SmartIotMaterialPurchaseDetailVO,
  SmartIotMaterialPurchaseApi,
  SmartIotMaterialPurchaseVO
} from '@/api/smartiot/material/purchase'
import { SmartIotMaterialArchiveApi } from '@/api/smartiot/material/archive'

defineOptions({ name: 'PurchaseForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const archiveList = ref<any[]>([])
const formData = ref<SmartIotMaterialPurchaseVO>({
  supplierName: '',
  purchaseNo: '',
  purchaseDate: '',
  purchaseAmount: 0,
  orderStatus: MATERIAL_ORDER_STATUS_OPTIONS[0],
  detailList: []
})
const purchaseAmount = computed(() =>
  (formData.value.detailList || []).reduce(
    (total, item) => total + Number(item.quantity || 0) * Number(item.purchasePrice || 0),
    0
  )
)
const formRules = reactive({
  supplierName: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }],
  purchaseNo: [{ required: true, message: '请输入采购单号', trigger: 'blur' }],
  purchaseDate: [{ required: true, message: '请选择采购日期', trigger: 'change' }],
  orderStatus: [{ required: true, message: '请选择订单状态', trigger: 'change' }]
})

const resetForm = () => {
  formData.value = {
    supplierName: '',
    purchaseNo: '',
    purchaseDate: '',
    purchaseAmount: 0,
    orderStatus: MATERIAL_ORDER_STATUS_OPTIONS[0],
    detailList: []
  }
  formRef.value?.resetFields()
}

const createEmptyDetail = (): SmartIotMaterialPurchaseDetailVO => ({
  materialCode: '',
  materialName: '',
  manufacturer: '',
  specification: '',
  quantity: 0,
  purchasePrice: 0
})

const addDetailRow = () => {
  if (!formData.value.detailList) {
    formData.value.detailList = []
  }
  formData.value.detailList.push(createEmptyDetail())
}

const removeDetailRow = (index: number) => {
  formData.value.detailList?.splice(index, 1)
}

const handleArchiveChange = (index: number, code?: string) => {
  const archive = archiveList.value.find((item) => item.materialCode === code)
  if (!archive || !formData.value.detailList) {
    return
  }
  formData.value.detailList[index] = {
    ...formData.value.detailList[index],
    materialCode: archive.materialCode,
    materialName: archive.name,
    manufacturer: archive.manufacturer,
    specification: archive.specification
  }
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增农资采购订单' : '编辑农资采购订单'
  formType.value = type
  resetForm()
  archiveList.value = await SmartIotMaterialArchiveApi.getSimpleList()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SmartIotMaterialPurchaseApi.get(id)
      formData.value.detailList = formData.value.detailList || []
    } finally {
      formLoading.value = false
    }
  } else {
    addDetailRow()
  }
}

defineExpose({ open })

const emits = defineEmits(['success'])

const submitForm = async () => {
  await formRef.value.validate()
  formData.value.purchaseAmount = purchaseAmount.value
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await SmartIotMaterialPurchaseApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotMaterialPurchaseApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emits('success')
  } finally {
    formLoading.value = false
  }
}
</script>
