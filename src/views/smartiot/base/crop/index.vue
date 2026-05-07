<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="80px">
      <el-form-item label="关键字" prop="keyword"><el-input v-model="queryParams.keyword" class="!w-240px" clearable @keyup.enter="getList" /></el-form-item>
      <el-form-item>
        <el-button @click="getList"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')"><Icon icon="ep:plus" class="mr-5px" />新增</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" row-key="id" default-expand-all stripe>
      <el-table-column label="作物图片" width="110">
        <template #default="scope">
          <el-image
            v-if="scope.row.imageUrl"
            :src="scope.row.imageUrl"
            fit="cover"
            style="width: 56px; height: 56px; border-radius: 10px"
            preview-teleported
            :preview-src-list="[scope.row.imageUrl]"
          />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="品类名称" prop="categoryName" min-width="160" />
      <el-table-column label="品种名称" prop="varietyName" min-width="160" />
      <el-table-column label="种植园区" prop="plantingPark" min-width="180" />
      <el-table-column label="种植地块" prop="plantingPlot" min-width="180" />
      <el-table-column label="种植面积(亩)" prop="plantingArea" min-width="120" />
      <el-table-column label="分布地区" prop="distributionArea" min-width="160" />
      <el-table-column label="优势" prop="advantage" min-width="160" />
      <el-table-column label="排序" prop="sort" width="90" />
      <el-table-column label="创建时间" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" fixed="right" min-width="380">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('create', undefined, scope.row.id)">新增下级</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="primary" @click="handleLinkPlot(scope.row)">关联地块</el-button>
          <el-button
            link
            type="warning"
            :disabled="!scope.row.plantingPark && !scope.row.plantingPlot"
            @click="handleClearLinkedPlot(scope.row)"
          >
            清除关联地块
          </el-button>
          <el-button link type="primary" @click="handleGrowthCycle(scope.row)">生长周期</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>
  <CropForm ref="formRef" @success="getList" />
  <CropPlotLinkDialog ref="linkDialogRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { SmartIotCropApi, SmartIotCropVO } from '@/api/smartiot/crop'
import { SmartIotParkApi, SmartIotParkVO } from '@/api/smartiot/park'
import CropForm from './CropForm.vue'
import CropPlotLinkDialog from './CropPlotLinkDialog.vue'

defineOptions({ name: 'SmartIotCrop' })

const { t } = useI18n()
const message = useMessage()
const router = useRouter()
const loading = ref(false)
const list = ref<SmartIotCropVO[]>([])
const queryFormRef = ref()
const formRef = ref()
const linkDialogRef = ref()
const queryParams = reactive({ keyword: '' })

const getList = async () => {
  loading.value = true
  try {
    list.value = await SmartIotCropApi.getList(queryParams)
  } finally {
    loading.value = false
  }
}
const resetQuery = () => { queryFormRef.value?.resetFields(); getList() }
const openForm = async (type: string, id?: number, parentId?: number) => formRef.value.open(type, id, parentId)
const handleGrowthCycle = async (row: SmartIotCropVO) => {
  if (!row.varietyName) {
    message.warning('当前作物缺少品种名称，暂时无法跳转到生长周期页面')
    return
  }
  await router.push({
    path: '/growthmodel/model',
    query: {
      activeTab: 'cycle',
      varietyName: row.varietyName,
      categoryName: row.categoryName || ''
    }
  })
}
const resolveLinkedName = (text?: string) =>
  text
    ?.split('、')
    .map((item) => item.trim())
    .find(Boolean)

const resolveLinkedNames = (text?: string) =>
  (text || '')
    .split('、')
    .map((item) => item.trim())
    .filter(Boolean)

const normalizeSubmitPlots = (plotList?: SmartIotParkVO['plotList']) =>
  (plotList || []).map((item) => ({
    ...item,
    id: undefined,
    parkId: undefined
  }))

const handleLinkPlot = async (row: SmartIotCropVO) => {
  if (!row.id) {
    message.warning('当前作物数据缺少主键，暂时无法关联地块')
    return
  }
  const plantingPark = resolveLinkedName(row.plantingPark)
  const plantingPlot = resolveLinkedName(row.plantingPlot)
  if (plantingPark && plantingPlot) {
    await router.push({
      path: '/smartfarm/base/park',
      query: {
        viewMode: 'card',
        cardScene: 'plot',
        parkName: plantingPark,
        plotName: plantingPlot
      }
    })
    return
  }
  linkDialogRef.value.open(row.id)
}

const handleClearLinkedPlot = async (row: SmartIotCropVO) => {
  if (!row.id) {
    message.warning('当前作物数据缺少主键，暂时无法清除关联')
    return
  }
  if (!row.plantingPark && !row.plantingPlot) {
    message.warning('当前作物还没有关联地块')
    return
  }
  try {
    await message.delConfirm('确定清除当前作物已关联的地块关系吗？')
    const linkedParkNames = resolveLinkedNames(row.plantingPark)
    const linkedPlotNames = resolveLinkedNames(row.plantingPlot)
    const cropDetail = await SmartIotCropApi.get(row.id)
    for (const parkName of linkedParkNames) {
      const pageData = await SmartIotParkApi.getPage({
        pageNo: 1,
        pageSize: 50,
        parkName,
        plotName: '',
        contactName: ''
      })
      const targetPark = (pageData.list || []).find((item) => item.parkName === parkName)
      if (!targetPark?.id) {
        continue
      }
      const parkDetail = await SmartIotParkApi.get(targetPark.id)
      let hasChanged = false
      const nextPlotList = (parkDetail.plotList || []).map((plot) => {
        const matchedPlot = linkedPlotNames.includes((plot.plotName || '').trim())
        const matchedCrop =
          (plot.categoryName || '').trim() === (cropDetail.categoryName || '').trim() &&
          (plot.varietyName || '').trim() === (cropDetail.varietyName || '').trim()
        if (!matchedPlot || !matchedCrop) {
          return plot
        }
        hasChanged = true
        return {
          ...plot,
          categoryName: '',
          varietyName: ''
        }
      })
      if (hasChanged) {
        await SmartIotParkApi.update({
          ...parkDetail,
          plotList: normalizeSubmitPlots(nextPlotList)
        })
      }
    }
    await SmartIotCropApi.update({
      ...cropDetail,
      plantingPark: '',
      plantingPlot: '',
      plantingArea: 0
    })
    message.success('地块关联关系已清除')
    await getList()
  } catch {}
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SmartIotCropApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(getList)
</script>
