<template>
  <Dialog title="绑定作物" v-model="dialogVisible" width="880px">
    <el-table v-loading="loading" :data="cropList" border height="420" highlight-current-row @current-change="handleCurrentChange">
      <el-table-column label="品类名称" prop="categoryName" min-width="160" />
      <el-table-column label="品种名称" prop="varietyName" min-width="180" />
      <el-table-column label="图片" min-width="120">
        <template #default="scope">
          <el-image v-if="scope.row.imageUrl" :src="scope.row.imageUrl" fit="cover" class="h-48px w-48px rounded-4px" />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="作物说明" prop="introduction" min-width="220" show-overflow-tooltip />
    </el-table>
    <template #footer>
      <el-button type="primary" :disabled="!currentCrop" @click="submit">绑定</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { loadAgriCropOptions } from '@/views/smartiot/base/agriRelation'

defineOptions({ name: 'GrowthModelCropBindDialog' })

interface CropBindVO {
  id?: number
  categoryName: string
  varietyName: string
  imageUrl?: string
  introduction?: string
}

const dialogVisible = ref(false)
const loading = ref(false)
const cropList = ref<CropBindVO[]>([])
const currentCrop = ref<CropBindVO>()
const emit = defineEmits(['success'])

const open = async () => {
  dialogVisible.value = true
  currentCrop.value = undefined
  loading.value = true
  try {
    const data = await loadAgriCropOptions()
    cropList.value = data.map((item) => ({
      id: item.id,
      categoryName: item.categoryName,
      varietyName: item.varietyName,
      imageUrl: item.imageUrl,
      introduction: item.introduction
    }))
  } finally {
    loading.value = false
  }
}

const handleCurrentChange = (row?: CropBindVO) => {
  currentCrop.value = row
}

const submit = () => {
  if (!currentCrop.value) return
  emit('success', currentCrop.value)
  dialogVisible.value = false
}

defineExpose({ open })
</script>
