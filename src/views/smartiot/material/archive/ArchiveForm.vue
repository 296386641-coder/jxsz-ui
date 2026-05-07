<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="720">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="16">
        <el-col :span="12"><el-form-item label="类别" prop="category"><el-input v-model="formData.category" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="农资编码" prop="materialCode"><el-input v-model="formData.materialCode" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="农资名称" prop="name"><el-input v-model="formData.name" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="农资图片" prop="imageUrl"><UploadImg v-model="formData.imageUrl" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="生产厂家" prop="manufacturer"><el-input v-model="formData.manufacturer" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="规格" prop="specification"><el-input v-model="formData.specification" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="采购单位" prop="purchaseUnit"><el-input v-model="formData.purchaseUnit" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="采购单价" prop="purchasePrice"><el-input-number v-model="formData.purchasePrice" :min="0" class="!w-1/1" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="保质期天数" prop="shelfLifeDays"><el-input-number v-model="formData.shelfLifeDays" :min="0" class="!w-1/1" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="登记证号"><el-input v-model="formData.registrationNo" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="包装关系"><el-input v-model="formData.packageRelation" /></el-form-item></el-col>
        <el-col :span="12">
          <el-form-item label="认证状态">
            <el-select v-model="formData.certificationStatus" class="!w-1/1" clearable>
              <el-option v-for="item in MATERIAL_CERTIFICATION_STATUS_OPTIONS" :key="item" :label="item" :value="item" />
            </el-select>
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
import { UploadImg } from '@/components/UploadFile'
import {
  MATERIAL_CERTIFICATION_STATUS_OPTIONS,
  SmartIotMaterialArchiveApi,
  SmartIotMaterialArchiveVO
} from '@/api/smartiot/material/archive'

defineOptions({ name: 'ArchiveForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const formData = ref<SmartIotMaterialArchiveVO>({
  category: '',
  materialCode: '',
  name: '',
  imageUrl: '',
  manufacturer: '',
  specification: '',
  purchaseUnit: '',
  purchasePrice: 0,
  shelfLifeDays: 0,
  certificationStatus: ''
})
const formRules = reactive({
  category: [{ required: true, message: '请输入类别', trigger: 'blur' }],
  materialCode: [{ required: true, message: '请输入农资编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入农资名称', trigger: 'blur' }],
  specification: [{ required: true, message: '请输入规格', trigger: 'blur' }],
  purchaseUnit: [{ required: true, message: '请输入采购单位', trigger: 'blur' }],
  purchasePrice: [{ required: true, message: '请输入采购单价', trigger: 'blur' }],
  shelfLifeDays: [{ required: true, message: '请输入保质期天数', trigger: 'blur' }]
})

const resetForm = () => {
  formData.value = {
    category: '',
    materialCode: '',
    name: '',
    imageUrl: '',
    manufacturer: '',
    specification: '',
    purchaseUnit: '',
    purchasePrice: 0,
    shelfLifeDays: 0,
    certificationStatus: ''
  }
  formRef.value?.resetFields()
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增农资基础信息' : '编辑农资基础信息'
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SmartIotMaterialArchiveApi.get(id)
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
      await SmartIotMaterialArchiveApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotMaterialArchiveApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emits('success')
  } finally {
    formLoading.value = false
  }
}
</script>
