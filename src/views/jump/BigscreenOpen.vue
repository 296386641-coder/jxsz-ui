<template>
  <div class="jump-bigscreen">
    <p class="jump-bigscreen__text">正在进入产业驾驶舱…</p>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'JumpBigscreenOpen' })

const router = useRouter()

onMounted(() => {
  const go = () => {
    if (router.hasRoute('MesScreenBigscreen')) {
      router.replace({ name: 'MesScreenBigscreen' })
      return
    }
    router.replace('/bigscreen/index').catch(() => {
      router.replace({ path: '/index' })
    })
  }
  nextTick(go)
})
</script>

<style scoped lang="scss">
.jump-bigscreen {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0b1220;
}

.jump-bigscreen__text {
  margin: 0;
  color: rgba(230, 247, 255, 0.88);
  font-size: 15px;
  letter-spacing: 0.06em;
}
</style>
