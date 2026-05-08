<template>
  <div class="portal-page">
    <div class="portal-stage">
      <img class="portal-stage__bg" src="/BJ.jpg" alt="portal background" />
      <img class="portal-stage__bg-fill" src="/BJ.jpg" alt="" />
      <div class="portal-stage__veil"></div>
      <div class="portal-stage__floor"></div>
      <div class="portal-stage__halo"></div>

      <div class="portal-canvas">
        <header class="portal-header">
          <div class="portal-header__title-wrap">
            <div class="portal-header__title">绛县山楂产业数字化管理平台</div>
          </div>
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
  { key: 'farm', title: '基地农事生产管理', path: '/portal-target/park-manage' },
  { key: 'growth', title: '生长监测模型', path: '/portal-target/growth-cycle' }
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
  background: #e9efec;
}

.portal-stage {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #edf2ef;
}

.portal-stage__bg,
.portal-stage__bg-fill,
.portal-stage__veil,
.portal-stage__floor,
.portal-stage__halo {
  position: absolute;
  inset: 0;
}

.portal-stage__bg {
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center center;
  filter: saturate(1.02) brightness(1.01);
  transform: scale(1);
  user-select: none;
  pointer-events: none;
}

.portal-stage__bg-fill {
  z-index: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center center;
  filter: blur(18px) saturate(0.94) brightness(0.98);
  transform: scale(1.08);
  opacity: 0.82;
  user-select: none;
  pointer-events: none;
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

.portal-stage__veil {
  z-index: 2;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.14), rgba(245, 249, 247, 0.04) 34%, rgba(237, 243, 240, 0.18) 100%),
    radial-gradient(circle at center, rgba(255, 255, 255, 0.04), rgba(236, 242, 239, 0.16) 74%, rgba(231, 236, 234, 0.28) 100%);
}

.portal-stage__floor {
  z-index: 3;
  inset: auto 0 0;
  height: 28%;
  background:
    radial-gradient(circle at 50% 8%, rgba(106, 255, 240, 0.16), transparent 44%),
    linear-gradient(180deg, rgba(255, 255, 255, 0), rgba(220, 244, 241, 0.3));
}

.portal-stage__floor::before {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 2.5%;
  width: 52%;
  height: 70%;
  transform: translateX(-50%);
  border-radius: 50%;
  border: 2px solid rgba(101, 245, 229, 0.42);
  box-shadow:
    0 0 18px rgba(86, 244, 226, 0.28),
    inset 0 0 20px rgba(86, 244, 226, 0.12);
}

.portal-stage__floor::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 7%;
  width: 42%;
  height: 46%;
  transform: translateX(-50%);
  border-radius: 50%;
  border: 2px solid rgba(121, 255, 244, 0.54);
  box-shadow: 0 0 24px rgba(101, 245, 229, 0.32);
}

.portal-stage__halo {
  z-index: 3;
  background:
    radial-gradient(circle at 50% 18%, rgba(118, 255, 243, 0.3), transparent 14%),
    radial-gradient(circle at 50% 72%, rgba(106, 255, 240, 0.2), transparent 16%);
  pointer-events: none;
}

.portal-header {
  position: absolute;
  pointer-events: auto;
  z-index: 5;
  left: 50%;
  top: 4.2%;
  width: min(88%, 980px);
  transform: translateX(-50%);
  display: flex;
  justify-content: center;
}

.portal-header__title-wrap {
  padding: 0;
}

.portal-header__title {
  color: #ffffff;
  font-size: clamp(22px, 2.1vw, 42px);
  font-weight: 800;
  text-align: center;
  text-shadow:
    0 2px 8px rgba(24, 53, 50, 0.16),
    0 1px 0 rgba(255, 255, 255, 0.55);
}

.portal-main {
  position: absolute;
  pointer-events: none;
  z-index: 5;
  inset: 0 0 8% 0;
}

.portal-card {
  position: absolute;
  pointer-events: auto;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  transition: transform 0.26s ease;
}

.portal-card:hover {
  transform: translateY(-8px);
}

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

.portal-card__shell,
.portal-card__bezel,
.portal-card__glow,
.portal-card__shine,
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

.portal-card__shell {
  inset: 0;
  border-radius: 24px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(229, 255, 251, 0.03)),
    rgba(232, 247, 244, 0.03);
  box-shadow:
    inset 0 0 0 1px rgba(235, 255, 252, 0.62),
    inset 0 0 0 6px rgba(83, 255, 237, 0.02),
    0 8px 18px rgba(123, 255, 244, 0.06);
  backdrop-filter: blur(10px) saturate(1.04);
  -webkit-backdrop-filter: blur(10px) saturate(1.04);
}

.portal-card__bezel {
  inset: 3%;
  border-radius: 20px;
  border: 2px solid rgba(119, 255, 244, 0.9);
  box-shadow:
    inset 0 0 0 2px rgba(234, 255, 253, 0.44),
    0 0 14px rgba(91, 255, 239, 0.2);
}

.portal-card__bezel::before,
.portal-card__bezel::after {
  content: '';
  position: absolute;
  left: 20%;
  right: 20%;
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, rgba(137, 255, 246, 0.92), transparent);
}

.portal-card__bezel::before {
  top: 1.3%;
}

.portal-card__bezel::after {
  bottom: 1.3%;
  opacity: 0.18;
}

.portal-card__corner {
  width: 7%;
  height: 5.6%;
  border-color: rgba(225, 255, 252, 0.95);
}

.portal-card__corner--lt {
  left: 2.8%;
  top: 2.2%;
  border-top: 3px solid;
  border-left: 3px solid;
}

.portal-card__corner--rt {
  right: 2.8%;
  top: 2.2%;
  border-top: 3px solid;
  border-right: 3px solid;
}

.portal-card__corner--lb {
  left: 2.8%;
  bottom: 2.2%;
  border-left: 3px solid;
  border-bottom: 3px solid;
}

.portal-card__corner--rb {
  right: 2.8%;
  bottom: 2.2%;
  border-right: 3px solid;
  border-bottom: 3px solid;
}

.portal-card__glow {
  inset: 8%;
  border-radius: 22px;
  background:
    radial-gradient(circle at 50% 55%, rgba(112, 255, 241, 0.18), transparent 34%),
    radial-gradient(circle at 50% 80%, rgba(112, 255, 241, 0.1), transparent 30%);
  opacity: 0;
  filter: blur(18px);
  transition: opacity 0.26s ease;
}

.portal-card:hover .portal-card__glow {
  opacity: 1;
}

.portal-card__shine {
  top: -8%;
  left: -22%;
  width: 45%;
  height: 120%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0.08), transparent);
  transform: rotate(12deg);
  opacity: 0.16;
  transition: transform 0.4s ease, opacity 0.4s ease;
}

.portal-card:hover .portal-card__shine {
  transform: translateX(150%) rotate(12deg);
  opacity: 0.42;
}

.portal-card__preview {
  inset: 6% 6% 6%;
  border-radius: 18px;
  background-image: url('/BJ.jpg');
  background-size: cover;
  background-position: center;
  filter: blur(5px) saturate(1.02);
  opacity: 0.24;
}

.portal-card__preview::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.06) 34%, rgba(111, 255, 241, 0.05) 100%),
    rgba(234, 246, 243, 0.08);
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
  border: 2px solid rgba(110, 255, 242, 0.72);
  box-shadow:
    0 0 16px rgba(110, 255, 242, 0.28),
    inset 0 0 18px rgba(110, 255, 242, 0.1);
}

.portal-card__orbital-core {
  left: 18%;
  right: 18%;
  bottom: 32%;
  height: 14%;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(101, 255, 243, 0.24), rgba(168, 255, 248, 0.98), rgba(101, 255, 243, 0.24));
  box-shadow: 0 0 20px rgba(101, 255, 243, 0.56);
}

.portal-card__icon-box {
  left: 50%;
  top: 46%;
  width: 48%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
}

.portal-card__icon-frame {
  inset: 0;
  border-radius: 20px;
  border: 2px solid rgba(224, 255, 252, 0.92);
  box-shadow:
    inset 0 0 10px rgba(111, 255, 241, 0.1),
    0 0 12px rgba(111, 255, 241, 0.22);
}

.portal-card__icon-svg {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 88%;
  height: 88%;
  overflow: visible;
  stroke: #19bdb4;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: drop-shadow(0 0 8px rgba(56, 230, 216, 0.18));
  transition: transform 0.26s ease, filter 0.26s ease, stroke 0.26s ease;
}

.portal-card:hover .portal-card__icon-svg {
  stroke: #11d3c8;
  transform: scale(1.08);
  filter: drop-shadow(0 0 12px rgba(56, 230, 216, 0.28));
}

.portal-card__label {
  left: 10%;
  right: 10%;
  top: 67%;
  color: #ffffff;
  font-size: clamp(12px, 1.02vw, 18px);
  font-weight: 900;
  line-height: 1.1;
  text-align: center;
  white-space: nowrap;
  letter-spacing: 0.1em;
  text-shadow:
    0 2px 8px rgba(23, 52, 50, 0.24),
    0 1px 0 rgba(255, 255, 255, 0.88);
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
    top: 69%;
    font-size: clamp(8px, 0.82vw, 11px);
  }
}
</style>
