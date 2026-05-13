<template>
  <div class="home-page">
    <div class="hero-panel">
      <div class="hero-panel__bg"></div>
      <div class="hero-panel__grid"></div>
      <div class="hero-panel__particles">
        <span v-for="n in 16" :key="n" class="hero-panel__particle"></span>
      </div>
      <div class="hero-head">
        <div>
          <div class="hero-head__eyebrow">JIANGXIAN HAWTHORN DIGITAL PLATFORM</div>
          <h1 class="hero-head__title">绛县山楂产业数字化管理平台</h1>
          <p class="hero-head__desc">
            围绕山楂种植、设备监测、预警管理、知识沉淀与数据分析，构建农业数字大屏式统一管理入口。
          </p>
        </div>
        <div class="hero-summary">
          <div class="hero-summary__item">
            <span>模块入口</span>
            <strong>{{ moduleTotal }}</strong>
          </div>
          <div class="hero-summary__item">
            <span>系统方向</span>
            <strong>山楂产业</strong>
          </div>
          <div class="hero-summary__item">
            <span>当前用户</span>
            <strong>{{ username }}</strong>
          </div>
        </div>
      </div>

      <div class="hero-layout">
        <div class="module-column module-column--left">
          <div class="module-column__header">
            <span class="module-column__line"></span>
            <span class="module-column__text">种植与现场业务</span>
          </div>
          <button
            v-for="item in leftModules"
            :key="item.title"
            class="module-card"
            type="button"
            @click="goModule(item.path)"
          >
            <div class="module-card__icon" :style="{ background: item.iconBg }">
              <Icon :icon="item.icon" :size="26" color="#fff" />
            </div>
            <div class="module-card__content">
              <div class="module-card__title">{{ item.title }}</div>
              <div class="module-card__desc">{{ item.desc }}</div>
            </div>
            <div class="module-card__tag">进入模块</div>
            <Icon icon="ep:arrow-right-bold" class="module-card__arrow" />
          </button>
        </div>

        <div class="hero-center">
          <div class="hero-center__map-bg"></div>
          <div class="hero-center__ring hero-center__ring--outer"></div>
          <div class="hero-center__ring hero-center__ring--inner"></div>
          <div class="hero-center__glow"></div>
          <div class="hero-center__halo"></div>
          <div class="hero-center__image" @click="enterCockpit">
            <div class="hero-center__screen-shell">
              <div class="hero-center__screen-topbar">
                <span>产业驾驶舱页面预览</span>
                <span class="hero-center__screen-status">READY</span>
              </div>
              <img
                class="hero-center__screen-image"
                :src="cockpitPreviewImage"
                alt="产业驾驶舱页面预览"
              />
            </div>
          </div>
          <div class="hero-center__caption">
            <div class="hero-center__label">山楂产业一张图</div>
          </div>
          <div class="hero-center__badges">
            <button
              type="button"
              class="hero-center__entry-card"
              @click.stop.prevent="enterCockpit"
            >
              <strong>驾驶舱</strong>
              <span>统一入口</span>
            </button>
          </div>
        </div>

        <div class="module-column module-column--right">
          <div class="module-column__header module-column__header--right">
            <span class="module-column__text">设备与数据业务</span>
            <span class="module-column__line"></span>
          </div>
          <button
            v-for="item in rightModules"
            :key="item.title"
            class="module-card"
            type="button"
            @click="goModule(item.path)"
          >
            <div class="module-card__icon" :style="{ background: item.iconBg }">
              <Icon :icon="item.icon" :size="26" color="#fff" />
            </div>
            <div class="module-card__content">
              <div class="module-card__title">{{ item.title }}</div>
              <div class="module-card__desc">{{ item.desc }}</div>
            </div>
            <div class="module-card__tag">进入模块</div>
            <Icon icon="ep:arrow-right-bold" class="module-card__arrow" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useUserStore } from '@/store/modules/user'

defineOptions({ name: 'Index' })

const router = useRouter()
const message = useMessage()

useUserStore()

const username = computed(() => '绛县山楂产业')
const cockpitPreviewImage = '/smartiot-demo/cockpit-preview.jpg'

type ModuleItem = {
  title: string
  desc: string
  path: string
  icon: string
  iconBg: string
}

const leftModules: ModuleItem[] = [
  {
    title: '园区信息管理',
    desc: '基地数智精准化管理中的园区信息维护入口。',
    path: '/smartfarm/base/park',
    icon: 'mdi:map-marker-radius-outline',
    iconBg: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)'
  },
  {
    title: '作物管理',
    desc: '基地数智精准化管理中的作物维护入口。',
    path: '/smartfarm/base/crop',
    icon: 'mdi:sprout-outline',
    iconBg: 'linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)'
  },
  {
    title: '种植计划',
    desc: '种植数智精准化管理中的计划编排入口。',
    path: '/smartfarm/plant/plan',
    icon: 'ep:calendar',
    iconBg: 'linear-gradient(135deg, #36cfc9 0%, #08979c 100%)'
  },
  {
    title: '农事任务管理',
    desc: '种植数智精准化管理中的农事任务入口。',
    path: '/smartfarm/plant/task',
    icon: 'mdi:sprout',
    iconBg: 'linear-gradient(135deg, #3ebd68 0%, #0f9f54 100%)'
  },
  {
    title: '农事记录',
    desc: '种植数智精准化管理中的农事记录入口。',
    path: '/smartfarm/plant/record',
    icon: 'ep:document',
    iconBg: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)'
  },
  {
    title: '农事定义',
    desc: '种植数智精准化管理中的农事定义入口。',
    path: '/smartfarm/plant/definition',
    icon: 'ep:set-up',
    iconBg: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)'
  }
]

const rightModules: ModuleItem[] = [
  {
    title: '农事知识库',
    desc: '种植数智精准化管理中的知识库入口。',
    path: '/smartfarm/plant/knowledge',
    icon: 'ep:reading',
    iconBg: 'linear-gradient(135deg, #5b8ff9 0%, #1d39c4 100%)'
  },
  {
    title: '农资基础信息',
    desc: '农资数智精准化管理中的基础档案入口。',
    path: '/smartfarm/material/archive',
    icon: 'ep:files',
    iconBg: 'linear-gradient(135deg, #69b1ff 0%, #165dff 100%)'
  },
  {
    title: '农资采购管理',
    desc: '农资数智精准化管理中的采购业务入口。',
    path: '/smartfarm/material/purchase',
    icon: 'ep:shopping-cart',
    iconBg: 'linear-gradient(135deg, #22c1c3 0%, #0ea5a4 100%)'
  },
  {
    title: '农资库存管理',
    desc: '农资数智精准化管理中的库存业务入口。',
    path: '/smartfarm/material/inventory',
    icon: 'ep:box',
    iconBg: 'linear-gradient(135deg, #fa8c16 0%, #d46b08 100%)'
  },
  {
    title: '设备总览',
    desc: '物联网管理中的设备总览入口。',
    path: '/smartiot/device/device',
    icon: 'ep:cpu',
    iconBg: 'linear-gradient(135deg, #64748b 0%, #334155 100%)'
  },
  {
    title: '预警信息',
    desc: '物联网管理中的预警信息入口。',
    path: '/smartiot/warning/message',
    icon: 'ep:message-box',
    iconBg: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)'
  },
  {
    title: '在线监测',
    desc: '物联网管理中的在线监测入口。',
    path: '/smartiot/device/monitor',
    icon: 'ep:connection',
    iconBg: 'linear-gradient(135deg, #0ea5e9 0%, #1d4ed8 100%)'
  }
]

const moduleTotal = computed(() => leftModules.length + rightModules.length)

const goModule = async (path: string) => {
  try {
    await router.push(path)
  } catch (error) {
    message.warning('该模块入口暂未配置完成')
  }
}

/** 侧栏「驾驶舱首页」= MesScreenBigscreen（产业可视化大屏），非综合监测统计页 */
const enterCockpit = async () => {
  try {
    if (router.hasRoute('MesScreenBigscreen')) {
      await router.push({ name: 'MesScreenBigscreen' })
    } else {
      await router.push({ path: '/bigscreen/index' })
    }
  } catch {
    message.warning('驾驶舱入口暂时无法打开')
  }
}
</script>

<style lang="scss" scoped>
.home-page {
  min-height: calc(100vh - 150px);
  height: calc(100vh - 150px);
  padding: 10px 12px;
  overflow: hidden;
  background:
    radial-gradient(circle at top left, rgb(15 57 146 / 34%) 0%, rgb(8 19 52 / 96%) 42%, #030b1c 100%);
}

.hero-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: calc(100vh - 170px);
  height: 100%;
  padding: 18px 20px 18px;
  border: 1px solid rgb(77 132 255 / 26%);
  border-radius: 24px;
  background:
    linear-gradient(135deg, rgb(5 16 46 / 94%) 0%, rgb(8 27 74 / 96%) 52%, rgb(4 14 35 / 98%) 100%);
  box-shadow:
    0 28px 72px rgb(0 5 18 / 42%),
    inset 0 1px 0 rgb(255 255 255 / 8%);
}

.hero-panel__bg {
  position: absolute;
  inset: 0 0 auto;
  height: 180px;
  background:
    linear-gradient(90deg, rgb(2 12 34 / 78%) 0%, rgb(22 93 255 / 28%) 50%, rgb(2 12 34 / 78%) 100%),
    url('/beijing.png') center/cover no-repeat;
  opacity: 0.72;
  pointer-events: none;
}

.hero-panel__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgb(255 255 255 / 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgb(255 255 255 / 0.04) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: linear-gradient(180deg, rgb(0 0 0 / 0.9), rgb(0 0 0 / 0.3));
  pointer-events: none;
}

.hero-panel__particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.hero-panel__particle {
  position: absolute;
  top: calc(8% + (var(--i, 1) * 5%));
  left: calc(4% + (var(--j, 1) * 6%));
  width: 4px;
  height: 4px;
  border-radius: 999px;
  background: #69b1ff;
  box-shadow: 0 0 12px rgb(105 177 255 / 90%);
  opacity: 0.65;
  animation: floatParticle 5s ease-in-out infinite;
}

.hero-panel__particle:nth-child(2n) {
  background: #ff4d4f;
  box-shadow: 0 0 14px rgb(255 77 79 / 88%);
}

.hero-panel__particle:nth-child(3n) {
  background: #52c41a;
  box-shadow: 0 0 14px rgb(82 196 26 / 88%);
}

.hero-panel__particle:nth-child(1) { top: 18%; left: 12%; animation-delay: 0s; }
.hero-panel__particle:nth-child(2) { top: 12%; left: 24%; animation-delay: 0.3s; }
.hero-panel__particle:nth-child(3) { top: 20%; left: 37%; animation-delay: 0.8s; }
.hero-panel__particle:nth-child(4) { top: 15%; left: 52%; animation-delay: 1.2s; }
.hero-panel__particle:nth-child(5) { top: 10%; left: 68%; animation-delay: 0.5s; }
.hero-panel__particle:nth-child(6) { top: 22%; left: 81%; animation-delay: 1.6s; }
.hero-panel__particle:nth-child(7) { top: 28%; left: 18%; animation-delay: 0.9s; }
.hero-panel__particle:nth-child(8) { top: 30%; left: 31%; animation-delay: 1.9s; }
.hero-panel__particle:nth-child(9) { top: 26%; left: 46%; animation-delay: 0.4s; }
.hero-panel__particle:nth-child(10) { top: 32%; left: 59%; animation-delay: 1.4s; }
.hero-panel__particle:nth-child(11) { top: 28%; left: 72%; animation-delay: 0.7s; }
.hero-panel__particle:nth-child(12) { top: 35%; left: 86%; animation-delay: 1.1s; }
.hero-panel__particle:nth-child(13) { top: 40%; left: 14%; animation-delay: 1.7s; }
.hero-panel__particle:nth-child(14) { top: 42%; left: 40%; animation-delay: 0.2s; }
.hero-panel__particle:nth-child(15) { top: 38%; left: 63%; animation-delay: 1.3s; }
.hero-panel__particle:nth-child(16) { top: 44%; left: 78%; animation-delay: 0.6s; }

@keyframes floatParticle {
  0%,
  100% {
    transform: translateY(0) scale(1);
    opacity: 0.5;
  }
  50% {
    transform: translateY(-8px) scale(1.25);
    opacity: 1;
  }
}

.hero-head,
.hero-layout {
  position: relative;
  z-index: 1;
}

.hero-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 16px;
}

.hero-head__eyebrow {
  margin-bottom: 6px;
  font-size: 12px;
  letter-spacing: 2.5px;
  text-transform: uppercase;
  color: rgb(105 177 255 / 88%);
}

.hero-head__title {
  margin: 0;
  font-size: 32px;
  line-height: 1.15;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 0 24px rgb(22 93 255 / 34%);
}

.hero-head__desc {
  max-width: 700px;
  margin: 10px 0 0;
  font-size: 14px;
  line-height: 1.6;
  color: rgb(214 228 255 / 82%);
}

.hero-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(120px, 1fr));
  gap: 10px;
  min-width: 330px;
}

.hero-summary__item {
  padding: 12px 14px;
  border: 1px solid rgb(77 132 255 / 28%);
  border-radius: 18px;
  background: linear-gradient(180deg, rgb(7 24 64 / 72%) 0%, rgb(6 18 46 / 82%) 100%);
  text-align: center;
  backdrop-filter: blur(10px);
  box-shadow:
    inset 0 0 0 1px rgb(105 177 255 / 8%),
    0 0 18px rgb(22 93 255 / 14%);
}

.hero-summary__item span {
  display: block;
  margin-bottom: 6px;
  font-size: 12px;
  color: rgb(154 192 255 / 76%);
}

.hero-summary__item strong {
  font-size: 18px;
  color: #fff;
}

.hero-layout {
  display: grid;
  flex: 1;
  min-height: 0;
  grid-template-columns: minmax(300px, 1.03fr) minmax(350px, 0.9fr) minmax(300px, 1.03fr);
  gap: 14px;
  align-items: stretch;
}

.module-column {
  display: grid;
  grid-auto-rows: minmax(0, auto);
  gap: 10px;
  align-content: start;
  min-height: 0;
  padding: 14px;
  border: 1px solid rgb(77 132 255 / 18%);
  border-radius: 24px;
  background:
    linear-gradient(180deg, rgb(6 21 54 / 72%) 0%, rgb(4 16 40 / 84%) 100%);
  box-shadow:
    inset 0 0 0 1px rgb(105 177 255 / 7%),
    0 0 22px rgb(22 93 255 / 10%);
}

.module-column__header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 4px 2px;
}

.module-column__header--right {
  justify-content: flex-end;
}

.module-column__line {
  width: 54px;
  height: 1px;
  background: linear-gradient(90deg, rgb(22 93 255 / 0%) 0%, rgb(22 93 255 / 80%) 100%);
}

.module-column__header--right .module-column__line {
  background: linear-gradient(90deg, rgb(22 93 255 / 80%) 0%, rgb(22 93 255 / 0%) 100%);
}

.module-column__text {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1px;
  color: rgb(145 185 255 / 82%);
}

.module-card {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 78px;
  padding: 12px 14px;
  border: 1px solid rgb(77 132 255 / 18%);
  border-radius: 20px;
  background: linear-gradient(135deg, rgb(7 23 58 / 78%) 0%, rgb(4 18 46 / 84%) 100%);
  box-shadow:
    inset 0 0 0 1px rgb(105 177 255 / 8%),
    0 0 16px rgb(22 93 255 / 10%);
  text-align: left;
  cursor: pointer;
  transition:
    transform 0.22s ease,
    box-shadow 0.22s ease,
    border-color 0.22s ease,
    background 0.22s ease;
  backdrop-filter: blur(12px);
}

.module-card:hover {
  transform: translateY(-6px) scale(1.01);
  border-color: rgb(22 93 255 / 45%);
  background: linear-gradient(135deg, rgb(8 32 82 / 86%) 0%, rgb(5 22 55 / 90%) 100%);
  box-shadow:
    inset 0 0 0 1px rgb(105 177 255 / 12%),
    0 0 22px rgb(22 93 255 / 22%);
}

.module-card__icon {
  display: flex;
  width: 44px;
  min-width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  box-shadow: 0 10px 20px rgb(0 0 0 / 10%);
}

.module-card__content {
  flex: 1;
  min-width: 0;
}

.module-card__title {
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  line-height: 1.25;
}

.module-card__desc {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.45;
  color: rgb(203 224 255 / 74%);
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
}

.module-card__tag {
  padding: 6px 10px;
  border: 1px solid rgb(22 93 255 / 26%);
  border-radius: 999px;
  background: rgb(22 93 255 / 12%);
  font-size: 11px;
  color: #91b9ff;
  white-space: nowrap;
}

.module-card__arrow {
  font-size: 16px;
  color: #69b1ff;
}

.hero-center {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  min-height: 100%;
  padding: 16px 12px 18px;
  border: 1px solid rgb(77 132 255 / 22%);
  border-radius: 28px;
  background:
    linear-gradient(180deg, rgb(7 26 66 / 80%) 0%, rgb(5 18 42 / 88%) 100%);
  box-shadow:
    0 0 28px rgb(22 93 255 / 18%),
    inset 0 0 0 1px rgb(105 177 255 / 10%);
  text-align: center;
}

.hero-center__map-bg {
  position: absolute;
  inset: 14px;
  border-radius: 22px;
  background:
    linear-gradient(180deg, rgb(0 0 0 / 0%) 0%, rgb(0 0 0 / 18%) 100%),
    url('/portal-base.png') center/cover no-repeat;
  opacity: 0.16;
  filter: saturate(0) brightness(1.35);
}

.hero-center__ring {
  position: absolute;
  top: 50%;
  left: 50%;
  border-radius: 999px;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.hero-center__ring--outer {
  width: 94%;
  height: 62%;
  border: 1px solid rgb(22 93 255 / 18%);
}

.hero-center__ring--inner {
  width: 78%;
  height: 46%;
  border: 1px dashed rgb(82 196 26 / 22%);
}

.hero-center__glow {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 280px;
  height: 280px;
  border-radius: 999px;
  background: radial-gradient(circle, rgb(22 93 255 / 24%) 0%, rgb(22 93 255 / 0%) 72%);
  transform: translate(-50%, -50%);
  filter: blur(10px);
}

.hero-center__halo {
  position: absolute;
  top: 20px;
  right: 24px;
  width: 62px;
  height: 62px;
  border-radius: 999px;
  background: radial-gradient(circle, rgb(255 77 79 / 28%) 0%, rgb(255 77 79 / 0%) 74%);
}

.hero-center__image {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: stretch;
  cursor: pointer;
  margin-top: 4px;
}

.hero-center__screen-shell {
  position: relative;
  width: 100%;
  overflow: hidden;
  border: 1px solid rgb(105 177 255 / 26%);
  border-radius: 20px;
  background: linear-gradient(180deg, rgb(8 25 66 / 96%) 0%, rgb(4 14 35 / 98%) 100%);
  box-shadow:
    0 18px 38px rgb(0 8 28 / 40%),
    0 0 26px rgb(22 93 255 / 18%),
    inset 0 0 0 1px rgb(255 255 255 / 5%);
  transition:
    transform 0.24s ease,
    box-shadow 0.24s ease,
    border-color 0.24s ease;
}

.hero-center__screen-shell::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, rgb(255 255 255 / 0%) 20%, rgb(255 255 255 / 10%) 50%, rgb(255 255 255 / 0%) 80%);
  opacity: 0;
  transform: translateX(-28%);
  transition:
    opacity 0.24s ease,
    transform 0.24s ease;
  pointer-events: none;
}

.hero-center__image:hover .hero-center__screen-shell {
  transform: translateY(-4px);
  border-color: rgb(105 177 255 / 42%);
  box-shadow:
    0 24px 46px rgb(0 8 28 / 46%),
    0 0 32px rgb(22 93 255 / 24%),
    0 0 18px rgb(82 196 26 / 14%),
    inset 0 0 0 1px rgb(255 255 255 / 8%);
}

.hero-center__image:hover .hero-center__screen-shell::after {
  opacity: 1;
  transform: translateX(0);
}

.hero-center__screen-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid rgb(105 177 255 / 14%);
  font-size: 11px;
  letter-spacing: 1px;
  color: rgb(188 217 255 / 80%);
  background: linear-gradient(90deg, rgb(10 32 80 / 96%) 0%, rgb(8 28 71 / 82%) 100%);
}

.hero-center__screen-status {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgb(82 196 26 / 16%);
  color: #b7eb8f;
}

.hero-center__screen-image {
  display: block;
  width: 100%;
  height: 212px;
  object-fit: cover;
  background: #081a46;
}

.hero-center__caption {
  position: relative;
  z-index: 1;
  margin-top: 36px;
}

.hero-center__label {
  font-size: 22px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 0 18px rgb(22 93 255 / 28%);
}

.hero-center__badges {
  position: relative;
  z-index: 3;
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-top: 40px;
}

.hero-center__badges button {
  min-width: 188px;
  padding: 14px 22px 13px;
  border: 1px solid rgb(140 196 255 / 55%);
  border-radius: 22px;
  background:
    radial-gradient(circle at 30% 28%, rgb(122 183 255 / 24%) 0%, rgb(122 183 255 / 0%) 34%),
    linear-gradient(180deg, rgb(75 124 255 / 82%) 0%, rgb(47 88 232 / 78%) 56%, rgb(24 56 183 / 76%) 100%);
  cursor: pointer;
  text-align: center;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease;
  box-shadow:
    0 12px 26px rgb(27 76 255 / 20%),
    0 0 22px rgb(72 127 255 / 24%),
    inset 0 1px 0 rgb(255 255 255 / 18%);
}

.hero-center__badges button:hover {
  transform: translateY(-3px) scale(1.01);
  border-color: rgb(188 223 255 / 90%);
  background:
    radial-gradient(circle at 30% 28%, rgb(160 208 255 / 28%) 0%, rgb(160 208 255 / 0%) 36%),
    linear-gradient(180deg, rgb(93 139 255 / 88%) 0%, rgb(56 99 242 / 84%) 56%, rgb(33 67 207 / 82%) 100%);
  box-shadow:
    0 16px 30px rgb(27 76 255 / 24%),
    0 0 28px rgb(97 154 255 / 28%),
    inset 0 1px 0 rgb(255 255 255 / 24%);
}

.hero-center__entry-card strong {
  display: block;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 1px;
  text-shadow: 0 2px 10px rgb(145 38 18 / 26%);
}

.hero-center__entry-card span {
  display: block;
  margin-top: 8px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 2px;
  color: rgb(233 244 255 / 94%);
}

@media (max-width: 1400px) {
  .hero-layout {
    grid-template-columns: 1fr;
  }

  .module-column {
    padding: 16px;
  }

  .hero-center {
    order: -1;
  }

  .hero-center__screen-shell {
    width: min(100%, 560px);
  }
}

@media (max-width: 960px) {
  .hero-head {
    order: 2;
    flex-direction: column;
    margin-bottom: 20px;
  }

  .hero-layout {
    order: 1;
  }

  .hero-summary {
    width: 100%;
    min-width: 0;
  }

  .hero-head__title {
    font-size: 30px;
  }

  .hero-head__desc {
    margin-top: 10px;
    font-size: 15px;
    line-height: 1.75;
  }

  .module-card {
    padding: 16px;
  }
}

@media (max-width: 640px) {
  .home-page {
    padding: 8px;
  }

  .hero-panel {
    padding: 18px 14px 16px;
    border-radius: 20px;
  }

  .hero-center {
    padding: 16px 12px 18px;
    border-radius: 28px;
  }

  .hero-summary {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .module-column__header {
    justify-content: center;
  }

  .module-card {
    padding: 16px;
    gap: 12px;
    flex-wrap: wrap;
  }

  .module-card__title {
    font-size: 17px;
  }

  .module-card__tag {
    order: 3;
  }

  .hero-head__title {
    font-size: 24px;
  }

  .hero-head__desc {
    margin-top: 8px;
    font-size: 14px;
    line-height: 1.6;
  }

  .hero-summary__item {
    padding: 12px 10px;
    border-radius: 16px;
  }

  .hero-summary__item span {
    margin-bottom: 4px;
    font-size: 12px;
  }

  .hero-summary__item strong {
    font-size: 18px;
  }

  .hero-center__label {
    font-size: 22px;
  }

  .hero-center__screen-topbar {
    padding: 8px 10px;
    font-size: 11px;
  }

  .hero-center__screen-image {
    height: 172px;
  }

  .hero-center__badges button {
    min-width: 172px;
    padding: 13px 18px 12px;
  }

  .hero-center__badges {
    margin-top: 28px;
  }

}
</style>
