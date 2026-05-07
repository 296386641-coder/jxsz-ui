<template>
  <section class="screen-panel" :class="{ 'is-clickable': clickable }" @click="handleClick">
    <header class="screen-panel__header">
      <div class="screen-panel__title">{{ title }}</div>
      <div class="screen-panel__meta">
        <div v-if="subtitle" class="screen-panel__subtitle">{{ subtitle }}</div>
        <div v-if="clickable" class="screen-panel__action">进入模块</div>
      </div>
    </header>
    <div class="screen-panel__body">
      <slot></slot>
    </div>
  </section>
</template>

<script lang="ts" setup>
defineOptions({ name: 'ScreenPanel' })

const props = defineProps<{
  title: string
  subtitle?: string
  clickable?: boolean
}>()

const emit = defineEmits<{
  (e: 'click'): void
}>()

const handleClick = () => {
  if (!props.clickable) return
  emit('click')
}
</script>

<style lang="scss" scoped>
.screen-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
  border: 1px solid rgba(73, 146, 255, 0.35);
  border-radius: 18px;
  background:
    linear-gradient(180deg, rgba(8, 29, 68, 0.92), rgba(4, 18, 42, 0.88)),
    linear-gradient(135deg, rgba(60, 135, 255, 0.08), transparent 45%);
  box-shadow:
    inset 0 1px 0 rgba(165, 209, 255, 0.18),
    0 18px 40px rgba(0, 11, 36, 0.38);

  &::before {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(
      90deg,
      rgba(69, 168, 255, 0.08),
      transparent 22%,
      transparent 78%,
      rgba(69, 168, 255, 0.08)
    );
    content: '';
  }

  &.is-clickable {
    cursor: pointer;
    transition:
      transform 0.2s ease,
      border-color 0.2s ease,
      box-shadow 0.2s ease;

    &:hover {
      transform: translateY(-2px);
      border-color: rgba(100, 196, 255, 0.55);
      box-shadow:
        inset 0 1px 0 rgba(165, 209, 255, 0.2),
        0 20px 44px rgba(0, 11, 36, 0.44);
    }
  }
}

.screen-panel__header {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 16px 0;
}

.screen-panel__meta {
  display: flex;
  align-items: flex-end;
  gap: 10px;
}

.screen-panel__title {
  position: relative;
  padding-left: 10px;
  color: #dff0ff;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 1px;

  &::before {
    position: absolute;
    top: 50%;
    left: 0;
    width: 6px;
    height: 22px;
    border-radius: 999px;
    background: linear-gradient(180deg, #39c2ff, #2f67ff);
    transform: translateY(-50%);
    content: '';
  }
}

.screen-panel__subtitle {
  color: rgba(173, 211, 255, 0.72);
  font-size: 18px;
}

.screen-panel__action {
  border: 1px solid rgba(72, 194, 255, 0.28);
  border-radius: 999px;
  background: rgba(24, 87, 179, 0.22);
  padding: 5px 12px;
  color: #78d5ff;
  font-size: 14px;
  white-space: nowrap;
}

.screen-panel__body {
  position: relative;
  flex: 1;
  min-height: 0;
  padding: 18px 22px 22px;
}
</style>
