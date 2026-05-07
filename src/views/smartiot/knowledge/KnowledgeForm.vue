<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="760px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="文件名" prop="fileName">
            <el-input v-model="formData.fileName" placeholder="请输入文件名" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="知识类别" prop="knowledgeCategory">
            <el-input v-model="formData.knowledgeCategory" placeholder="请输入知识类别" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="作物品类" prop="cropCategory">
            <el-select v-model="formData.cropCategory" class="!w-1/1" clearable filterable placeholder="请选择作物品类">
              <el-option v-for="item in cropCategoryOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="关键词" prop="keywords">
            <el-input v-model="formData.keywords" placeholder="请输入关键词，多个可用逗号分隔" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="知识文档" prop="fileUrl">
            <UploadFile
              v-model="formData.fileUrl"
              :file-type="['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'pdf']"
              :limit="1"
              :is-show-tip="false"
            />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="文件描述" prop="fileDescription">
            <el-input v-model="formData.fileDescription" type="textarea" :rows="4" placeholder="请输入文件描述" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button type="primary" :loading="loading" @click="submitForm">确定</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SmartIotCropApi, SmartIotCropVO } from '@/api/smartiot/crop'
import { SmartIotKnowledgeApi, SmartIotKnowledgeVO } from '@/api/smartiot/knowledge'

defineOptions({ name: 'SmartIotKnowledgeForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const loading = ref(false)
const formType = ref('')
const formRef = ref()
const cropCategoryOptions = ref<string[]>([])
const formData = ref<SmartIotKnowledgeVO>({
  fileName: '',
  knowledgeCategory: '',
  cropCategory: '',
  fileDescription: '',
  keywords: '',
  fileUrl: ''
})
const formRules = reactive({
  fileName: [{ required: true, message: '请输入文件名', trigger: 'blur' }],
  knowledgeCategory: [{ required: true, message: '请输入知识类别', trigger: 'blur' }],
  cropCategory: [{ required: true, message: '请输入作物品类', trigger: 'blur' }],
  fileUrl: [{ required: true, message: '请上传知识文档', trigger: 'change' }]
})
const emit = defineEmits(['success'])

const buildCropCategoryOptions = (list: SmartIotCropVO[]) => {
  const categorySet = new Set<string>()
  const walk = (items: SmartIotCropVO[]) => {
    items.forEach((item) => {
      if (item.categoryName) {
        categorySet.add(item.categoryName)
      }
      if (item.children?.length) {
        walk(item.children)
      }
    })
  }
  walk(list || [])
  cropCategoryOptions.value = Array.from(categorySet)
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增农事知识库' : '编辑农事知识库'
  formType.value = type
  resetForm()
  buildCropCategoryOptions(await SmartIotCropApi.getList())
  if (id) {
    loading.value = true
    try {
      formData.value = await SmartIotKnowledgeApi.get(id)
    } finally {
      loading.value = false
    }
  }
}
defineExpose({ open })

const submitForm = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    if (formType.value === 'create') {
      await SmartIotKnowledgeApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotKnowledgeApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  formData.value = {
    fileName: '',
    knowledgeCategory: '',
    cropCategory: '',
    fileDescription: '',
    keywords: '',
    fileUrl: ''
  }
  formRef.value?.resetFields()
}
</script>
