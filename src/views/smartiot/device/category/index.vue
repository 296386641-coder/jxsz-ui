<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="80px"
    >
      <el-form-item label="分类名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入分类名称"
          @keyup.enter="getList"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="getList"><Icon class="mr-5px" icon="ep:search" />搜索</el-button>
        <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" />重置</el-button>
        <el-button plain type="primary" @click="openForm('create')">
          <Icon class="mr-5px" icon="ep:plus" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      row-key="id"
      :tree-props="{ children: 'children' }"
    >
      <el-table-column label="分类名称" min-width="220" prop="name" />
      <el-table-column label="分类编码" align="center" prop="code" min-width="180" />
      <el-table-column label="分类标签" align="center" prop="label" min-width="140" />
      <el-table-column label="是否显示" align="center" width="110">
        <template #default="scope">
          <el-tag :type="scope.row.visible ? 'success' : 'info'">
            {{ scope.row.visible ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180"
      />
      <el-table-column label="分类排序" align="center" prop="sort" width="100" />
      <el-table-column label="监测属性" align="center" prop="monitorProperty" min-width="140" />
      <el-table-column label="描述" min-width="220" prop="description" />
      <el-table-column label="操作" align="center" width="180">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <DeviceCategoryForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import {
  SmartIotDeviceCategoryApi,
  SmartIotDeviceCategoryVO
} from '@/api/smartiot/device-category'
import DeviceCategoryForm from './DeviceCategoryForm.vue'

defineOptions({ name: 'SmartIotDeviceCategory' })

const { t } = useI18n()
const message = useMessage()
const loading = ref(false)
const list = ref<SmartIotDeviceCategoryVO[]>([])
const queryFormRef = ref()
const formRef = ref()
const queryParams = reactive({ name: '' })

const getList = async () => {
  loading.value = true
  try {
    list.value = await SmartIotDeviceCategoryApi.getDeviceCategoryList(queryParams)
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  getList()
}

const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotDeviceCategoryApi.deleteDeviceCategory(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => {
  getList()
})
</script>
