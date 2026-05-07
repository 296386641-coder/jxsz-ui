<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="900px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="上级作物" prop="parentId">
            <el-tree-select v-model="formData.parentId" :data="treeOptions" :props="{ label: 'label', value: 'id' }" class="!w-1/1" check-strictly default-expand-all node-key="id" />
          </el-form-item>
        </el-col>
        <el-col :span="12"><el-form-item label="品类名称" prop="categoryName"><el-input v-model="formData.categoryName" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="品种名称" prop="varietyName"><el-input v-model="formData.varietyName" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="排序" prop="sort"><el-input-number v-model="formData.sort" :min="1" class="!w-1/1" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="图片"><UploadImg v-model="formData.imageUrl" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="分布地区"><el-input v-model="formData.distributionArea" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="优势"><el-input v-model="formData.advantage" /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="种植园区"><el-input v-model="formData.plantingPark" disabled /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="种植地块"><el-input v-model="formData.plantingPlot" disabled /></el-form-item></el-col>
        <el-col :span="12"><el-form-item label="种植面积"><el-input-number v-model="formData.plantingArea" :precision="2" class="!w-1/1" disabled /><span class="crop-form__unit">亩</span></el-form-item></el-col>
        <el-col :span="24"><el-form-item label="品种介绍"><el-input v-model="formData.introduction" type="textarea" :rows="2" /></el-form-item></el-col>
        <el-col :span="24"><el-form-item label="品种特征"><el-input v-model="formData.feature" type="textarea" :rows="2" /></el-form-item></el-col>
        <el-col :span="24"><el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="2" /></el-form-item></el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button type="primary" :loading="formLoading" @click="submitForm">确定</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { UploadImg } from '@/components/UploadFile'
import { SmartIotCropApi, SmartIotCropVO } from '@/api/smartiot/crop'

defineOptions({ name: 'SmartIotCropForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()
const treeOptions = ref<any[]>([{ id: 0, label: '根节点', children: [] }])
const formData = ref<SmartIotCropVO>({ parentId: 0, categoryName: '', varietyName: '', imageUrl: '', introduction: '', feature: '', distributionArea: '', advantage: '', plantingPark: '', plantingPlot: '', plantingArea: 0, sort: 1, remark: '' })
const formRules = reactive({
  parentId: [{ required: true, message: '请选择上级作物', trigger: 'change' }],
  categoryName: [{ required: true, message: '请输入品类名称', trigger: 'blur' }],
  varietyName: [{ required: true, message: '请输入品种名称', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }]
})
const emit = defineEmits(['success'])

const buildTree = (list: any[]) => {
  const convert = (items: any[]): any[] => items.map((item) => ({
    id: item.id,
    label: `${item.categoryName} / ${item.varietyName}`,
    children: convert(item.children || [])
  }))
  treeOptions.value = [{ id: 0, label: '根节点', children: convert(list) }]
}

const open = async (type: string, id?: number, parentId?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  buildTree(await SmartIotCropApi.getList())
  resetForm()
  if (parentId !== undefined) {
    formData.value.parentId = parentId
  }
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SmartIotCropApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await SmartIotCropApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotCropApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const resetForm = () => {
  formData.value = { parentId: 0, categoryName: '', varietyName: '', imageUrl: '', introduction: '', feature: '', distributionArea: '', advantage: '', plantingPark: '', plantingPlot: '', plantingArea: 0, sort: 1, remark: '' }
  formRef.value?.resetFields()
}
</script>

<style scoped>
.crop-form__unit {
  margin-left: 8px;
  color: #64748b;
  font-size: 13px;
}
</style>
