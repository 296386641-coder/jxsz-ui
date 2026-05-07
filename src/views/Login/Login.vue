<template>
  <div
    :class="prefixCls"
    :style="backgroundStyle"
    class="relative min-h-screen overflow-hidden"
  >
    <div class="login-page-mask absolute inset-0"></div>
    <div class="relative z-1 flex min-h-screen flex-col px-24px py-20px lt-sm:px-12px">
      <div class="flex items-center justify-between text-white">
        <div class="login-brand">
          <div class="login-brand__title">{{ systemTitle }}</div>
          <div class="login-brand__subtitle">山楂全产业链数字化协同管理入口</div>
        </div>
        <div class="flex items-center justify-end space-x-10px h-48px">
          <ThemeSwitch />
          <LocaleDropdown />
        </div>
      </div>
      <div class="flex flex-1 items-center justify-between gap-40px pb-20px pt-10px lt-xl:justify-center">
        <Transition appear enter-active-class="animate__animated animate__fadeInLeft">
          <div class="login-intro lt-xl:hidden">
            <div class="login-intro__eyebrow">Welcome</div>
            <h1 class="login-intro__title">{{ systemTitle }}</h1>
            <p class="login-intro__desc">
              以山楂产业为核心，整合生产种植数据监管能力，打造统一、稳定、易用的数字化管理入口。
            </p>
          </div>
        </Transition>
        <Transition appear enter-active-class="animate__animated animate__bounceInRight">
          <div class="login-panel-wrap">
            <!-- 账号登录 -->
            <LoginForm class="login-panel" />
            <!-- 手机登录 -->
            <MobileForm class="login-panel" />
            <!-- 二维码登录 -->
            <QrCodeForm class="login-panel" />
            <!-- 注册 -->
            <RegisterForm class="login-panel" />
            <!-- 三方登录 -->
            <SSOLoginVue class="login-panel" />
            <!-- 忘记密码 -->
            <ForgetPasswordForm class="login-panel" />
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { useDesign } from '@/hooks/web/useDesign'
import { ThemeSwitch } from '@/layout/components/ThemeSwitch'
import { LocaleDropdown } from '@/layout/components/LocaleDropdown'

import { LoginForm, MobileForm, QrCodeForm, RegisterForm, SSOLoginVue, ForgetPasswordForm } from './components'

defineOptions({ name: 'Login' })

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('login')
const systemTitle = '绛县山楂产业数字化管理平台'
const backgroundStyle = {
  backgroundImage: "url('/beijing.png')",
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat',
  backgroundSize: 'cover'
}
</script>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-login;

.#{$prefix-cls} {
  position: relative;
}

.login-page-mask {
  background:
    linear-gradient(110deg, rgb(7 36 24 / 70%) 0%, rgb(7 36 24 / 42%) 38%, rgb(255 255 255 / 16%) 100%);
  backdrop-filter: blur(1px);
}

.login-brand__title {
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 1px;
  white-space: nowrap;
  text-shadow: 0 2px 12px rgb(0 0 0 / 22%);
}

.login-brand__subtitle {
  margin-top: 6px;
  font-size: 14px;
  color: rgb(255 255 255 / 82%);
}

.login-intro {
  max-width: 640px;
  padding: 40px 10px 40px 20px;
  color: #fff;
}

.login-intro__eyebrow {
  margin-bottom: 18px;
  font-size: 18px;
  letter-spacing: 6px;
  text-transform: uppercase;
  color: rgb(255 255 255 / 78%);
}

.login-intro__title {
  margin: 0;
  font-size: 52px;
  line-height: 1.2;
  font-weight: 700;
  white-space: nowrap;
  text-shadow: 0 4px 20px rgb(0 0 0 / 18%);
}

.login-intro__desc {
  margin-top: 22px;
  max-width: 560px;
  font-size: 18px;
  line-height: 1.9;
  color: rgb(255 255 255 / 88%);
}

.login-panel-wrap {
  display: flex;
  width: 100%;
  max-width: 480px;
  margin-left: auto;
  justify-content: flex-end;
}

:deep(.login-panel) {
  width: 100%;
  padding: 42px 34px 34px;
  border: 1px solid rgb(255 255 255 / 38%);
  border-radius: 24px;
  background: rgb(255 255 255 / 92%);
  box-shadow: 0 24px 80px rgb(12 36 24 / 20%);
  backdrop-filter: blur(18px);
}

@media (max-width: 1280px) {
  .login-brand__title {
    font-size: 24px;
  }

  .login-brand__subtitle {
    display: none;
  }

  .login-panel-wrap {
    margin: 20px auto 0;
  }
}

@media (max-width: 640px) {
  :deep(.login-panel) {
    padding: 28px 18px 22px;
    border-radius: 18px;
  }
}
</style>

<style lang="scss">
.dark .login-form {
  .el-divider__text {
    background-color: var(--login-bg-color);
  }

  .el-card {
    background-color: var(--login-bg-color);
  }
}
</style>
