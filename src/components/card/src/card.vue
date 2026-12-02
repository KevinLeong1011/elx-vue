<script setup lang="ts">
import { ElCard } from 'element-plus'
import type { ElxCardSize, ElxCardVariant } from './types'

defineOptions({
  name: 'ElxCard',
  inheritAttrs: false,
})

withDefaults(
  defineProps<{
    /** 尺寸，控制头部与底部的高度（上下内边距） */
    size?: ElxCardSize
    /** 是否显示外边框，关闭后仅保留圆角与阴影 */
    border?: boolean
    /** 视觉层次，sunken 为凹进页面效果（内阴影 + 略深底色，忽略 shadow） */
    variant?: ElxCardVariant
  }>(),
  {
    size: 'default',
    border: true,
    variant: 'elevated',
  },
)

defineSlots<{
  /** 卡片正文内容 */
  default?(): any
  /** 自定义头部，优先于 header 属性 */
  header?(): any
  /** 自定义底部，优先于 footer 属性 */
  footer?(): any
}>()
</script>

<template>
  <ElCard
    class="elx-card"
    :class="[`is-${size}`, `is-${variant}`, { 'is-borderless': !border }]"
    v-bind="$attrs"
  >
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>
    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
    <slot />
  </ElCard>
</template>
