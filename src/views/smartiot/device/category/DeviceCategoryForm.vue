<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="760px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="90px"
      class="category-form"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="父结点" prop="parentId">
            <el-tree-select
              v-model="formData.parentId"
              :data="categoryTree"
              :props="{ label: 'name', value: 'id' }"
              check-strictly
              clearable
              default-expand-all
              node-key="id"
              placeholder="请选择父结点"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="分类名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入分类名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="分类编码" prop="code">
            <el-input v-model="formData.code" placeholder="请输入分类编码" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="分类标签" prop="label">
            <el-input v-model="formData.label" placeholder="请输入分类标签" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否显示" prop="visible">
            <el-radio-group v-model="formData.visible">
              <el-radio :value="false">否</el-radio>
              <el-radio :value="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="分类排序" prop="sort">
            <el-input-number v-model="formData.sort" :min="0" class="!w-140px" controls-position="right" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="图片" prop="imageUrl">
        <UploadImg
          v-model="formData.imageUrl"
          :height="'150px'"
          :width="'150px'"
          :show-btn-text="false"
          :show-delete="true"
        />
      </el-form-item>

      <el-form-item label="描述" prop="description">
        <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入描述" />
      </el-form-item>

      <div class="monitor-section">
        <div class="monitor-section__title">监测类型</div>
        <el-table :data="formData.monitorTypeList || []" border class="monitor-table">
          <el-table-column label="编号" prop="no" width="90">
            <template #default="scope">
              <el-input v-model="scope.row.no" placeholder="编号" />
            </template>
          </el-table-column>
          <el-table-column label="监测类型" min-width="180">
            <template #default="scope">
              <el-select
                v-model="scope.row.monitorType"
                filterable
                clearable
                placeholder="请选择监测类型"
              >
                <el-option
                  v-for="item in monitorTypeOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="单位" min-width="120">
            <template #default="scope">
              <el-input v-model="scope.row.unit" placeholder="请输入单位" />
            </template>
          </el-table-column>
          <el-table-column label="备注" min-width="180">
            <template #default="scope">
              <el-input v-model="scope.row.remark" placeholder="请输入备注" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="90" align="center">
            <template #default="scope">
              <el-button link type="danger" @click="removeMonitorType(scope.$index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="monitor-section__actions">
          <el-button round @click="addMonitorType">+ 添加监测类型</el-button>
        </div>
      </div>
    </el-form>
    <template #footer>
      <el-button type="primary" :disabled="formLoading" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { UploadImg } from '@/components/UploadFile'
import {
  SmartIotDeviceCategoryApi,
  SmartIotDeviceCategoryMonitorItemVO,
  SmartIotDeviceCategoryVO
} from '@/api/smartiot/device-category'
import { SMART_IOT_MONITOR_TYPE_OPTIONS } from '@/api/smartiot/device'

defineOptions({ name: 'SmartIotDeviceCategoryForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const categoryTree = ref<SmartIotDeviceCategoryVO[]>([])
const formRef = ref()
const monitorTypeOptions = SMART_IOT_MONITOR_TYPE_OPTIONS

const createDefaultMonitorItem = (): SmartIotDeviceCategoryMonitorItemVO => ({
  no: String((formData.value.monitorTypeList?.length || 0) + 1),
  monitorType: '',
  unit: '',
  remark: ''
})

const formData = ref<SmartIotDeviceCategoryVO>({
  parentId: 0,
  name: '',
  code: '',
  label: '',
  visible: true,
  sort: 1,
  imageUrl: '',
  monitorProperty: '',
  monitorTypeList: [],
  description: '',
  remark: ''
})

const formRules = reactive({
  parentId: [{ required: true, message: '父结点不能为空', trigger: 'change' }],
  name: [{ required: true, message: '分类名称不能为空', trigger: 'blur' }],
  code: [{ required: true, message: '分类编码不能为空', trigger: 'blur' }],
  label: [{ required: true, message: '分类标签不能为空', trigger: 'blur' }]
})

const buildCategoryTree = (list: SmartIotDeviceCategoryVO[]) => [
  {
    id: 0,
    name: '顶级设备分类',
    code: 'root',
    label: '顶级设备分类',
    visible: true,
    sort: 0,
    children: list
  } as SmartIotDeviceCategoryVO
]

const resetForm = () => {
  formData.value = {
    parentId: 0,
    name: '',
    code: '',
    label: '',
    visible: true,
    sort: 1,
    imageUrl: '',
    monitorProperty: '',
    monitorTypeList: [],
    description: '',
    remark: ''
  }
  formRef.value?.resetFields()
}

const normalizeMonitorList = () => {
  formData.value.monitorTypeList = (formData.value.monitorTypeList || []).map((item, index) => ({
    no: item.no || String(index + 1),
    monitorType: item.monitorType || '',
    unit: item.unit || '',
    remark: item.remark || ''
  }))
}

const addMonitorType = () => {
  if (!formData.value.monitorTypeList) {
    formData.value.monitorTypeList = []
  }
  formData.value.monitorTypeList.push(createDefaultMonitorItem())
}

const removeMonitorType = (index: number) => {
  formData.value.monitorTypeList?.splice(index, 1)
  normalizeMonitorList()
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'update' ? '编辑' : t('action.' + type)
  formType.value = type
  resetForm()
  categoryTree.value = buildCategoryTree(await SmartIotDeviceCategoryApi.getSimpleDeviceCategoryList())
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SmartIotDeviceCategoryApi.getDeviceCategory(id)
      normalizeMonitorList()
    } finally {
      formLoading.value = false
    }
  }
}

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  normalizeMonitorList()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await SmartIotDeviceCategoryApi.createDeviceCategory(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await SmartIotDeviceCategoryApi.updateDeviceCategory(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

defineExpose({ open })
</script>

<style scoped lang="scss">
.category-form {
  :deep(.el-form-item) {
    margin-bottom: 18px;
  }
}

.monitor-section {
  margin-top: 8px;
}

.monitor-section__title {
  margin-bottom: 12px;
  padding-bottom: 10px;
  font-size: 16px;
  font-weight: 600;
  color: #18a689;
  border-bottom: 2px solid #18a689;
  width: fit-content;
}

.monitor-table {
  :deep(.el-input),
  :deep(.el-select) {
    width: 100%;
  }
}

.monitor-section__actions {
  display: flex;
  justify-content: center;
  margin-top: 14px;
}
</style>
