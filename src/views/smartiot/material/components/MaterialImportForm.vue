<template>
  <Dialog v-model="dialogVisible" :title="title" width="420">
    <el-upload
      ref="uploadRef"
      v-model:file-list="fileList"
      action="none"
      :auto-upload="false"
      :disabled="formLoading"
      :limit="1"
      :on-exceed="handleExceed"
      accept=".xlsx,.xls"
      drag
    >
      <Icon icon="ep:upload" />
      <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
      <template #tip>
        <div class="el-upload__tip text-center">
          <div class="el-upload__tip">
            <el-checkbox v-model="updateSupport" />
            是否更新已存在数据
          </div>
          <span>仅允许导入 xls、xlsx 格式文件。</span>
          <el-link :underline="false" type="primary" @click="handleDownloadTemplate">下载模板</el-link>
        </div>
      </template>
    </el-upload>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import download from '@/utils/download'

defineOptions({ name: 'MaterialImportForm' })

const props = defineProps<{
  title: string
  templateFileName: string
  templateApi: () => Promise<Blob>
  importApi: (data: FormData) => Promise<any>
}>()

const message = useMessage()
const dialogVisible = ref(false)
const formLoading = ref(false)
const fileList = ref<any[]>([])
const updateSupport = ref(false)
const uploadRef = ref()

const emits = defineEmits(['success'])

const open = () => {
  dialogVisible.value = true
  updateSupport.value = false
  fileList.value = []
}

defineExpose({ open })

const submitForm = async () => {
  if (!fileList.value.length) {
    message.error('请上传文件')
    return
  }
  const rawFile = fileList.value[0].raw
  if (!rawFile) {
    message.error('上传文件无效')
    return
  }
  const formData = new FormData()
  formData.append('file', rawFile)
  formData.append('updateSupport', String(updateSupport.value))
  formLoading.value = true
  try {
    const res = await props.importApi(formData)
    if (res.code !== 0) {
      message.error(res.msg || '导入失败')
      return
    }
    const data = res.data || {}
    const createCount = data.createNames?.length || 0
    const updateCount = data.updateNames?.length || 0
    const failureCount = Object.keys(data.failureMessages || {}).length
    const lines = [`新增成功：${createCount}；更新成功：${updateCount}；失败：${failureCount}`]
    if (failureCount > 0) {
      Object.keys(data.failureMessages).forEach((key) => {
        lines.push(`${key}：${data.failureMessages[key]}`)
      })
    }
    await message.alert(lines.join('\n'))
    dialogVisible.value = false
    emits('success')
  } finally {
    formLoading.value = false
    await nextTick()
    uploadRef.value?.clearFiles()
  }
}

const handleDownloadTemplate = async () => {
  download.excel(await props.templateApi(), props.templateFileName)
}

const handleExceed = () => {
  message.error('最多只能上传一个文件')
}
</script>
