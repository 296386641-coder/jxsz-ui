<template>
  <div class="growth-model-management">
    <ContentWrap class="hero-card">
      <div class="hero-content">
        <div>
          <div class="hero-eyebrow">Model Management</div>
          <h2 class="hero-title">模型管理</h2>
          <p class="hero-text">
            建立山楂种植标准生长模型，统一维护生长周期、监测指标阈值与农事指导规范，为长势监测和预警判断提供基准。
          </p>
        </div>
        <div class="hero-metrics">
          <div class="metric-card">
            <span class="metric-label">标准设定</span>
            <strong>生长周期</strong>
          </div>
          <div class="metric-card">
            <span class="metric-label">阈值定义</span>
            <strong>监测指标</strong>
          </div>
          <div class="metric-card">
            <span class="metric-label">数据来源</span>
            <strong>作物绑定</strong>
          </div>
        </div>
      </div>
    </ContentWrap>

    <ContentWrap>
      <el-tabs v-model="activeTab" class="model-tabs">
        <el-tab-pane label="生长周期管理" name="cycle" lazy>
          <GrowthCyclePage />
        </el-tab-pane>
        <el-tab-pane label="模型参数管理" name="model" lazy>
          <StandardModelPage />
        </el-tab-pane>
      </el-tabs>
    </ContentWrap>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import GrowthCyclePage from '../cycle/index.vue'
import StandardModelPage from '../model/index.vue'

defineOptions({ name: 'SmartIotGrowthModelManagement' })

const route = useRoute()
const router = useRouter()
const activeTab = ref('cycle')

const syncTabFromRoute = () => {
  const nextTab = String(route.query.activeTab || 'cycle')
  activeTab.value = nextTab === 'model' ? 'model' : 'cycle'
}

watch(
  () => route.query.activeTab,
  () => {
    syncTabFromRoute()
  },
  { immediate: true }
)

watch(activeTab, async (value) => {
  const nextQuery = {
    ...route.query,
    activeTab: value
  }
  if (String(route.query.activeTab || 'cycle') === value) {
    return
  }
  await router.replace({
    path: route.path,
    query: nextQuery
  })
})
</script>

<style scoped>
.growth-model-management {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hero-card :deep(.content-wrap) {
  overflow: hidden;
}

.hero-content {
  display: grid;
  align-items: center;
  grid-template-columns: minmax(0, 1.55fr) minmax(640px, 1.1fr);
  gap: 18px;
  padding: 2px 4px;
}

.hero-eyebrow {
  color: var(--el-color-primary);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  margin-bottom: 8px;
  text-transform: uppercase;
}

.hero-title {
  color: var(--el-text-color-primary);
  font-size: 28px;
  line-height: 1.2;
  margin: 0 0 10px;
}

.hero-text {
  color: var(--el-text-color-regular);
  font-size: 14px;
  line-height: 1.7;
  margin: 0;
  max-width: 680px;
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.metric-card {
  background: linear-gradient(135deg, #f5f9f4 0%, #eef6ec 100%);
  border: 1px solid #d8e8d2;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  justify-content: center;
  min-height: 92px;
  padding: 14px 18px;
}

.metric-label {
  color: #5b7d4f;
  font-size: 12px;
}

.metric-card strong {
  color: #244217;
  font-size: 18px;
  line-height: 1.25;
}

.model-tabs :deep(.el-tabs__header) {
  margin-bottom: 4px;
}

@media (max-width: 1360px) {
  .hero-content {
    grid-template-columns: 1fr;
  }

  .hero-text {
    max-width: none;
  }
}

@media (max-width: 960px) {
  .growth-model-management {
    gap: 12px;
  }

  .hero-content {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .hero-metrics {
    grid-template-columns: 1fr;
  }
}
</style>
