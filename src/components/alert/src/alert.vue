<script setup lang="ts">
import { ElAlert } from 'element-plus'
import type { ElxAlertEffect, ElxAlertType } from './types'

defineOptions({
  name: 'ElxAlert',
  inheritAttrs: false,
})

withDefaults(
  defineProps<{
    /** 警告标题，也可用 title 插槽自定义 */
    title?: string
    /** 描述正文，也可用默认插槽自定义 */
    description?: string
    /** 警告类型，映射左侧边框语义色 */
    type?: ElxAlertType
    /** 主题样式 */
    effect?: ElxAlertEffect
    /** 是否可关闭 */
    closable?: boolean
    /** 关闭按钮文案，设置后替代关闭图标 */
    closeText?: string
    /** 是否显示类型图标 */
    showIcon?: boolean
    /** 内容是否居中 */
    center?: boolean
  }>(),
  {
    title: '',
    description: '',
    type: 'info',
    effect: 'light',
    closable: false,
    closeText: '',
    showIcon: false,
    center: false,
  },
)

const emit = defineEmits<{
  (e: 'close'): void
}>()

defineSlots<{
  /** 描述正文，优先于 description 属性 */
  default?(): any
  /** 自定义标题，优先于 title 属性 */
  title?(): any
  /** 自定义图标，配合 show-icon 使用 */
  icon?(): any
}>()
</script>

<template>
  <ElAlert
    class="elx-alert"
    :class="[`is-${type}`]"
    :title="title"
    :description="description"
    :type="type"
    :effect="effect"
    :closable="closable"
    :close-text="closeText"
    :show-icon="showIcon"
    :center="center"
    v-bind="$attrs"
    @close="emit('close')"
  >
    <template v-if="$slots.title" #title>
      <slot name="title" />
    </template>
    <template v-if="$slots.icon" #icon>
      <slot name="icon" />
    </template>
    <slot />
  </ElAlert>
</template>
