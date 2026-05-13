<template>
  <div class="portal-page">
    <div class="portal-stage">
      <!-- 底图：public/portal/门户底图.png（由 picture/ 同步至仓库） -->
      <div class="portal-stage__bg-tile" aria-hidden="true"></div>
      <div class="portal-stage__veil"></div>
      <div class="portal-stage__floor"></div>
      <div class="portal-stage__mesh" aria-hidden="true"></div>
      <div class="portal-stage__vignette" aria-hidden="true"></div>

      <div class="portal-canvas">
        <header class="portal-header">
          <span class="portal-header__deco portal-header__deco--l" aria-hidden="true"></span>
          <div class="portal-header__title-wrap">
            <div class="portal-header__title">绛县山楂产业数字化管理平台</div>
          </div>
          <span class="portal-header__deco portal-header__deco--r" aria-hidden="true"></span>
        </header>

        <main class="portal-main">
          <button
            v-for="entry in entries"
            :key="entry.key"
            class="portal-card"
            :class="`portal-card--${entry.key}`"
            type="button"
            @click="onEntryClick(entry)"
          >
            <span class="portal-card__shell"></span>
            <span class="portal-card__bezel"></span>
            <span class="portal-card__corner portal-card__corner--lt"></span>
            <span class="portal-card__corner portal-card__corner--rt"></span>
            <span class="portal-card__corner portal-card__corner--lb"></span>
            <span class="portal-card__corner portal-card__corner--rb"></span>
            <span class="portal-card__glow"></span>
            <span class="portal-card__shine"></span>

            <span class="portal-card__preview" :class="`portal-card__preview--${entry.key}`"></span>
            <span class="portal-card__hud-grid" aria-hidden="true"></span>
            <span class="portal-card__scanline" aria-hidden="true"></span>

            <span class="portal-card__orbital">
              <span class="portal-card__orbital-ring"></span>
              <span class="portal-card__orbital-core"></span>
            </span>

            <span class="portal-card__icon-box">
              <span class="portal-card__icon-frame"></span>
              <svg
                v-if="entry.key === 'cockpit'"
                class="portal-card__icon-svg"
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect x="10" y="12" width="44" height="42" rx="6" />
                <rect x="20" y="6" width="24" height="10" rx="3" />
                <path d="M18 24H28" />
                <path d="M18 31H24" />
                <path d="M18 44V39" />
                <path d="M26 44V35" />
                <path d="M34 44V29" />
                <path d="M42 44V23" />
                <path d="M50 44V18" />
                <path d="M18 44H50" />
                <path d="M24 35L33 27L39 32L48 21" />
                <path d="M42 21H48V27" />
              </svg>
              <svg
                v-else-if="entry.key === 'iot'"
                class="portal-card__icon-svg"
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="32" cy="30" r="6" />
                <circle cx="18" cy="44" r="6" />
                <circle cx="46" cy="44" r="6" />
                <path d="M27 34L21 40" />
                <path d="M37 34L43 40" />
                <path d="M32 24V14" />
                <path d="M12 28C16 18 24 12 32 12C40 12 48 18 52 28" />
                <path d="M18 31C21 24 26 20 32 20C38 20 43 24 46 31" />
                <path d="M6 23C11 11 21 4 32 4C43 4 53 11 58 23" />
              </svg>
              <svg
                v-else-if="entry.key === 'farm'"
                class="portal-card__icon-svg"
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M32 8L54 20V46L32 56L10 46V20L32 8Z" />
                <path d="M18 38C24 34 30 32 46 31" />
                <path d="M16 46C25 39 34 35 50 34" />
                <path d="M18 30H28V22H38V30H46" />
                <path d="M20 52V38" />
                <path d="M28 52V35" />
                <path d="M36 52V33" />
                <path d="M44 50V33" />
              </svg>
              <svg
                v-else
                class="portal-card__icon-svg"
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M32 8C45 8 56 18 56 31C56 45 46 55 32 56C18 55 8 45 8 31C8 18 19 8 32 8Z" />
                <path d="M18 38C24 34 30 32 46 31" />
                <path d="M16 46C24 41 32 38 48 37" />
                <path d="M24 36C24 29 29 24 36 24C42 24 46 27 50 31" />
                <path d="M42 14H52V24" />
                <path d="M52 14L43 23" />
              </svg>
            </span>

            <span class="portal-card__label">{{ entry.title }}</span>
          </button>
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'PortalPage' })

const router = useRouter()

const entries = [
  { key: 'cockpit', title: '产业驾驶舱', path: '/bigscreen/index' },
  { key: 'iot', title: '物联网管理', path: '/portal-target/iot-overview' },
  { key: 'farm', title: '智慧农事', path: '/portal-target/park-manage' },
  { key: 'growth', title: '生长监测', path: '/portal-target/growth-cycle' }
] as const

/** 产业驾驶舱 → 驾驶舱首页（与 JumpBigscreen、基地/设备页回跳逻辑一致） */
const onEntryClick = (entry: (typeof entries)[number]) => {
  if (entry.key === 'cockpit') {
    if (router.hasRoute('MesScreenBigscreen')) {
      void router.push({ name: 'MesScreenBigscreen' })
    } else {
      window.location.assign(`${window.location.origin}/bigscreen/index`)
    }
    return
  }
  void router.push(entry.path)
}
</script>

<style scoped lang="scss">
.portal-page {
  min-height: 100vh;
  overflow: hidden;
  background: #030814;
}

.portal-stage {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #030814;
}

.portal-stage__bg-tile,
.portal-stage__veil,
.portal-stage__floor,
.portal-stage__mesh,
.portal-stage__vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

/* 门户底图：cover + 适度提亮/对比，减轻「发灰发糊」感（源文件分辨率仍是清晰上限） */
.portal-stage__bg-tile {
  z-index: 0;
  background-color: #0c1a2e;
  background-image: url('/portal/门户底图.png');
  background-repeat: no-repeat;
  background-position: center center;
  background-size: cover;
  /* 略提亮、提对比与饱和度，肉眼更清晰 */
  filter: brightness(1.14) contrast(1.08) saturate(1.1);
  transform: translateZ(0);
  backface-visibility: hidden;
}

.portal-canvas {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 4;
  width: min(100vw, calc(100vh * 1.7777778));
  aspect-ratio: 16 / 9;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

/* 罩层再减轻：少盖底图，整体会更亮、细节更可见 */
.portal-stage__veil {
  z-index: 1;
  background:
    radial-gradient(ellipse 92% 62% at 50% 42%, rgba(30, 100, 200, 0.04), transparent 58%),
    linear-gradient(180deg, rgba(2, 12, 24, 0.05) 0%, transparent 36%, transparent 62%, rgba(2, 10, 22, 0.1) 100%);
}

.portal-stage__floor {
  z-index: 2;
  inset: auto 0 0;
  height: 26%;
  background: linear-gradient(180deg, transparent 0%, rgba(4, 18, 40, 0.08) 72%, rgba(3, 12, 28, 0.2) 100%);
}

.portal-stage__floor::before {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 3%;
  width: min(62vw, 640px);
  height: 36%;
  transform: translateX(-50%) perspective(480px) rotateX(72deg);
  border-radius: 50%;
  border: 1px solid rgba(56, 189, 248, 0.1);
  box-shadow:
    0 0 24px rgba(56, 189, 248, 0.04),
    inset 0 0 16px rgba(56, 189, 248, 0.03);
  opacity: 0.22;
}

.portal-stage__mesh {
  z-index: 2;
  inset: auto 0 0;
  height: 20%;
  background-image:
    repeating-linear-gradient(
      -80deg,
      transparent,
      transparent 10px,
      rgba(56, 189, 248, 0.022) 10px,
      rgba(56, 189, 248, 0.022) 11px
    ),
    repeating-linear-gradient(
      80deg,
      transparent,
      transparent 12px,
      rgba(96, 165, 250, 0.018) 12px,
      rgba(96, 165, 250, 0.018) 13px
    );
  opacity: 0.16;
  mask-image: linear-gradient(180deg, transparent 0%, #000 40%);
}

.portal-stage__vignette {
  z-index: 3;
  background:
    radial-gradient(ellipse 78% 58% at 50% 50%, transparent 50%, rgba(2, 8, 18, 0.14) 100%),
    radial-gradient(circle at 8% 38%, rgba(56, 189, 248, 0.02), transparent 32%),
    radial-gradient(circle at 94% 42%, rgba(248, 113, 113, 0.015), transparent 28%);
}

.portal-header {
  position: absolute;
  pointer-events: auto;
  z-index: 5;
  left: 50%;
  top: 4%;
  width: min(94%, 1120px);
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(10px, 2.4vw, 28px);
}

.portal-header__deco {
  flex: 1 1 0;
  max-width: min(200px, 18vw);
  height: 3px;
  border-radius: 3px;
}

.portal-header__deco--l {
  background: linear-gradient(90deg, transparent 0%, rgba(56, 189, 248, 0.15) 12%, rgba(56, 189, 248, 0.95) 88%, rgba(59, 130, 246, 0.65) 100%);
  box-shadow: 0 0 14px rgba(56, 189, 248, 0.35);
}

.portal-header__deco--r {
  background: linear-gradient(270deg, transparent 0%, rgba(248, 113, 113, 0.12) 14%, rgba(251, 146, 60, 0.78) 88%, rgba(248, 113, 113, 0.55) 100%);
  box-shadow: 0 0 12px rgba(248, 113, 113, 0.22);
}

.portal-header__title-wrap {
  flex: 0 1 auto;
  padding: 0;
  min-width: 0;
}

.portal-header__title {
  color: #f0f9ff;
  font-size: clamp(20px, 2vw, 38px);
  font-weight: 800;
  text-align: center;
  letter-spacing: 0.06em;
  white-space: nowrap;
  text-shadow:
    0 0 24px rgba(56, 189, 248, 0.45),
    0 2px 12px rgba(0, 0, 0, 0.55),
    0 0 1px rgba(255, 255, 255, 0.35);
}

.portal-main {
  position: absolute;
  pointer-events: none;
  z-index: 5;
  inset: 0 0 8% 0;
  perspective: 1600px;
  transform-style: preserve-3d;
}

.portal-card {
  position: absolute;
  pointer-events: auto;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  transform-style: preserve-3d;
  /* 裁剪 hover 扫光、模糊光晕，避免盖住相邻门户卡片 */
  overflow: hidden;
  border-radius: 16px;
  /* 外缘发亮描边（画在按钮自身上，避免被子层裁切）；约 3× 线宽与光强 */
  box-shadow:
    0 0 0 3px rgba(125, 211, 252, 0.95),
    0 0 36px rgba(34, 211, 238, 0.95),
    0 0 84px rgba(56, 189, 248, 0.66);
  transition:
    transform 0.28s ease,
    filter 0.28s ease,
    box-shadow 0.28s ease;
}

.portal-card:hover {
  filter: brightness(1.08) saturate(1.05);
  box-shadow:
    0 0 0 3px rgba(219, 234, 254, 1),
    0 0 54px rgba(34, 211, 238, 0.95),
    0 0 108px rgba(56, 189, 248, 0.96);
}

.portal-card--cockpit {
  left: 9.95%;
  top: 32.65%;
  width: 15.04%;
  height: 51.84%;
  transform: rotateY(11deg) translateZ(0);
}

.portal-card--cockpit:hover {
  transform: rotateY(11deg) translateY(-10px) translateZ(12px);
}

.portal-card--iot {
  left: 31.75%;
  top: 32.55%;
  width: 15.04%;
  height: 51.84%;
  transform: rotateY(5deg) translateZ(0);
}

.portal-card--iot:hover {
  transform: rotateY(5deg) translateY(-10px) translateZ(12px);
}

.portal-card--farm {
  left: 53.05%;
  top: 32.55%;
  width: 15.04%;
  height: 51.84%;
  transform: rotateY(-5deg) translateZ(0);
}

.portal-card--farm:hover {
  transform: rotateY(-5deg) translateY(-10px) translateZ(12px);
}

.portal-card--growth {
  left: 74.65%;
  top: 32.65%;
  width: 15.04%;
  height: 51.84%;
  transform: rotateY(-11deg) translateZ(0);
}

.portal-card--growth:hover {
  transform: rotateY(-11deg) translateY(-10px) translateZ(12px);
}

.portal-card__shell,
.portal-card__bezel,
.portal-card__glow,
.portal-card__shine,
.portal-card__hud-grid,
.portal-card__scanline,
.portal-card__corner,
.portal-card__preview,
.portal-card__orbital,
.portal-card__orbital-ring,
.portal-card__orbital-core,
.portal-card__icon-box,
.portal-card__icon-frame,
.portal-card__label {
  position: absolute;
  pointer-events: none;
}

@keyframes portal-card-border-pulse {
  0%,
  100% {
    box-shadow:
      0 0 0 1px rgba(56, 189, 248, 0.35),
      0 0 12px rgba(34, 211, 238, 0.1),
      0 10px 32px rgba(0, 30, 70, 0.45),
      inset 0 1px 0 rgba(255, 255, 255, 0.1),
      inset 0 -1px 0 rgba(56, 189, 248, 0.06);
  }
  50% {
    box-shadow:
      0 0 0 1px rgba(103, 232, 249, 0.55),
      0 0 16px rgba(34, 211, 238, 0.18),
      0 10px 36px rgba(0, 40, 90, 0.5),
      inset 0 1px 0 rgba(255, 255, 255, 0.14),
      inset 0 -1px 0 rgba(56, 189, 248, 0.1);
  }
}

@keyframes portal-card-scan {
  0% {
    transform: translateY(-120%);
    opacity: 0;
  }
  6% {
    opacity: 0.85;
  }
  94% {
    opacity: 0.85;
  }
  100% {
    transform: translateY(520%);
    opacity: 0;
  }
}

.portal-card__shell {
  inset: 0;
  border-radius: 16px;
  background:
    linear-gradient(145deg, rgba(16, 52, 98, 0.42) 0%, rgba(6, 22, 52, 0.78) 45%, rgba(4, 14, 38, 0.9) 100%),
    repeating-linear-gradient(
      0deg,
      transparent,
      transparent 2px,
      rgba(56, 189, 248, 0.03) 2px,
      rgba(56, 189, 248, 0.03) 3px
    );
  animation: portal-card-border-pulse 3.2s ease-in-out infinite;
  box-shadow:
    0 0 0 1px rgba(56, 189, 248, 0.35),
    0 0 12px rgba(34, 211, 238, 0.1),
    0 10px 32px rgba(0, 30, 70, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    inset 0 -1px 0 rgba(56, 189, 248, 0.06);
  backdrop-filter: blur(14px) saturate(1.18);
  -webkit-backdrop-filter: blur(14px) saturate(1.18);
  z-index: 0;
}

.portal-card:hover .portal-card__shell {
  animation-play-state: paused;
}

.portal-card__bezel {
  inset: 2.2%;
  border-radius: 12px;
  border: 1px solid rgba(56, 189, 248, 0.5);
  box-shadow:
    inset 0 0 32px rgba(56, 189, 248, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.06),
    0 0 24px rgba(56, 189, 248, 0.12);
  z-index: 1;
}

.portal-card__bezel::before,
.portal-card__bezel::after {
  content: '';
  position: absolute;
  left: 10%;
  right: 10%;
  height: 1px;
  border-radius: 2px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(56, 189, 248, 0.2) 8%,
    rgba(165, 243, 252, 0.85) 50%,
    rgba(56, 189, 248, 0.2) 92%,
    transparent
  );
  opacity: 0.75;
}

.portal-card__bezel::before {
  top: 1.8%;
}

.portal-card__bezel::after {
  bottom: 1.8%;
  opacity: 0.4;
}

.portal-card__corner {
  z-index: 8;
  width: 11%;
  height: 7.5%;
  border-color: #a5f3fc;
  filter: drop-shadow(0 0 8px rgba(34, 211, 238, 0.55));
}

.portal-card__corner--lt {
  left: 1.6%;
  top: 1.2%;
  border-top: 2px solid;
  border-left: 2px solid;
  border-top-left-radius: 2px;
  box-shadow: -1px -1px 0 rgba(129, 140, 248, 0.4);
}

.portal-card__corner--rt {
  right: 1.6%;
  top: 1.2%;
  border-top: 2px solid;
  border-right: 2px solid;
  border-top-right-radius: 2px;
  box-shadow: 1px -1px 0 rgba(129, 140, 248, 0.4);
}

.portal-card__corner--lb {
  left: 1.6%;
  bottom: 1.2%;
  border-left: 2px solid;
  border-bottom: 2px solid;
  border-bottom-left-radius: 2px;
  box-shadow: -1px 1px 0 rgba(129, 140, 248, 0.35);
}

.portal-card__corner--rb {
  right: 1.6%;
  bottom: 1.2%;
  border-right: 2px solid;
  border-bottom: 2px solid;
  border-bottom-right-radius: 2px;
  box-shadow: 1px 1px 0 rgba(129, 140, 248, 0.35);
}

/* HUD 细网格（叠在 preview 之上） */
.portal-card__hud-grid {
  inset: 5% 5% 22%;
  border-radius: 10px;
  z-index: 4;
  opacity: 0.22;
  background-image:
    linear-gradient(rgba(56, 189, 248, 0.35) 1px, transparent 1px),
    linear-gradient(90deg, rgba(56, 189, 248, 0.35) 1px, transparent 1px);
  background-size: 14px 14px;
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0.2) 55%, transparent 100%);
}

/* 扫描线 */
.portal-card__scanline {
  left: 6%;
  right: 6%;
  top: 6%;
  height: 48%;
  z-index: 5;
  overflow: hidden;
  border-radius: 8px;
  mask-image: linear-gradient(180deg, #000 0%, #000 70%, transparent 100%);
}

.portal-card__scanline::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 3px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(56, 189, 248, 0.15) 20%,
    rgba(165, 243, 252, 0.75) 50%,
    rgba(56, 189, 248, 0.15) 80%,
    transparent
  );
  box-shadow: 0 0 12px rgba(34, 211, 238, 0.45);
  animation: portal-card-scan 4.2s ease-in-out infinite;
}

.portal-card:hover .portal-card__scanline::after {
  animation-duration: 2.6s;
}

.portal-card__glow {
  z-index: 2;
  inset: 10%;
  border-radius: 16px;
  background:
    radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.22), transparent 38%),
    radial-gradient(circle at 50% 82%, rgba(59, 130, 246, 0.12), transparent 36%);
  opacity: 0;
  filter: blur(12px);
  transition: opacity 0.26s ease;
}

.portal-card:hover .portal-card__glow {
  opacity: 1;
}

.portal-card__shine {
  z-index: 3;
  top: -6%;
  left: -12%;
  width: 38%;
  height: 112%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.26), rgba(255, 255, 255, 0.08), transparent);
  transform: rotate(12deg);
  opacity: 0.14;
  transition: transform 0.4s ease, opacity 0.4s ease;
}

.portal-card:hover .portal-card__shine {
  transform: translateX(72%) rotate(12deg);
  opacity: 0.38;
}

.portal-card__preview {
  z-index: 0;
  inset: 5.5% 5.5% 5.5%;
  border-radius: 12px;
  background:
    radial-gradient(ellipse 90% 70% at 50% 0%, rgba(56, 189, 248, 0.12), transparent 55%),
    linear-gradient(180deg, rgba(8, 32, 64, 0.5), rgba(3, 12, 30, 0.15));
  filter: saturate(1.05);
  opacity: 0.75;
}

.portal-card__preview::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.04) 0%,
    transparent 40%,
    rgba(0, 0, 0, 0.12) 100%
  );
  border-radius: 12px;
}

.portal-card__preview--cockpit {
  background-position: left center;
}

.portal-card__preview--iot {
  background-position: center center;
}

.portal-card__preview--farm {
  background-position: 58% center;
}

.portal-card__preview--growth {
  background-position: right center;
}

.portal-card__orbital {
  z-index: 6;
  left: 50%;
  bottom: 10%;
  width: 76%;
  height: 24%;
  transform: translateX(-50%);
}

.portal-card__orbital-ring {
  inset: auto 0 18% 0;
  height: 52%;
  border-radius: 50%;
  border: 1px solid rgba(56, 189, 248, 0.65);
  box-shadow:
    0 0 24px rgba(56, 189, 248, 0.28),
    inset 0 0 28px rgba(56, 189, 248, 0.1);
}

.portal-card__orbital-core {
  left: 18%;
  right: 18%;
  bottom: 32%;
  height: 14%;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(14, 116, 200, 0.45), rgba(186, 230, 253, 0.98), rgba(129, 140, 248, 0.55), rgba(14, 116, 200, 0.45));
  background-size: 200% 100%;
  animation: portal-card-core-sheen 4s ease-in-out infinite;
  box-shadow:
    0 0 26px rgba(56, 189, 248, 0.55),
    0 0 12px rgba(129, 140, 248, 0.25);
}

@keyframes portal-card-core-sheen {
  0%,
  100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

.portal-card__icon-box {
  z-index: 7;
  left: 50%;
  top: 36%;
  width: 48%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
}

.portal-card__icon-frame {
  inset: 0;
  border-radius: 12px;
  border: 1px solid rgba(165, 243, 252, 0.75);
  box-shadow:
    inset 0 0 18px rgba(56, 189, 248, 0.18),
    0 0 20px rgba(56, 189, 248, 0.25),
    0 0 1px rgba(255, 255, 255, 0.35);
}

.portal-card__icon-svg {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 88%;
  height: 88%;
  overflow: visible;
  stroke: #7dd3fc;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: drop-shadow(0 0 10px rgba(56, 189, 248, 0.35));
  transition: transform 0.26s ease, filter 0.26s ease, stroke 0.26s ease;
}

.portal-card:hover .portal-card__icon-svg {
  stroke: #e0f2fe;
  transform: scale(1.06);
  filter: drop-shadow(0 0 16px rgba(56, 189, 248, 0.45));
}

.portal-card__label {
  z-index: 9;
  left: 6%;
  right: 6%;
  top: 64%;
  color: #f8fafc;
  font-size: clamp(13px, 1.08vw, 19px);
  font-weight: 800;
  line-height: 1.2;
  text-align: center;
  white-space: nowrap;
  letter-spacing: 0.12em;
  text-shadow:
    0 0 6px rgba(255, 255, 255, 0.55),
    0 0 14px rgba(165, 243, 252, 0.95),
    0 0 28px rgba(56, 189, 248, 0.65),
    0 0 42px rgba(34, 211, 238, 0.4),
    0 2px 12px rgba(0, 0, 0, 0.55);
}

@media (max-width: 900px) {
  .portal-card--cockpit {
    left: 9.95%;
    top: 32.65%;
    width: 15.04%;
    height: 51.84%;
  }

  .portal-card--iot {
    left: 31.75%;
    top: 32.55%;
    width: 15.04%;
    height: 51.84%;
  }

  .portal-card--farm {
    left: 53.05%;
    top: 32.55%;
    width: 15.04%;
    height: 51.84%;
  }

  .portal-card--growth {
    left: 74.65%;
    top: 32.65%;
    width: 15.04%;
    height: 51.84%;
  }

  .portal-card__label {
    top: 67%;
    font-size: clamp(10px, 0.95vw, 14px);
  }
}
</style>
