<script setup lang="ts">
import { ElIcon } from 'element-plus'
import type { Component } from 'vue'
import type {
  HistoryItemLine,
  HistoryItemPlacement,
  HistoryItemSize,
  HistoryItemType,
} from './types'

defineOptions({
  name: 'ElxHistoryItem',
  inheritAttrs: false,
})

withDefaults(
  defineProps<{
    /** 时间戳文本，也可用 timestamp 插槽自定义 */
    timestamp?: string
    /** 时间戳位置：top 在内容上方，bottom 在内容下方 */
    placement?: HistoryItemPlacement
    /** 是否隐藏时间戳 */
    hideTimestamp?: boolean
    /** 节点类型，映射语义色 */
    type?: HistoryItemType
    /** 自定义节点颜色（CSS 颜色值），优先于 type */
    color?: string
    /** 节点是否空心 */
    hollow?: boolean
    /** 节点尺寸 */
    size?: HistoryItemSize
    /** 节点图标组件，渲染在节点中心 */
    icon?: Component
    /** 连接线样式，none 隐藏连接线（最后一项自动隐藏） */
    line?: HistoryItemLine
  }>(),
  {
    timestamp: '',
    placement: 'bottom',
    hideTimestamp: false,
    type: 'primary',
    color: '',
    hollow: false,
    size: 'normal',
    icon: undefined,
    line: 'solid',
  },
)

defineSlots<{
  /** 记录主内容 */
  default?(): any
  /** 自定义节点，优先于 icon 属性（可放置 ElAvatar、ElIcon 等） */
  dot?(): any
  /** 自定义时间戳，优先于 timestamp 属性 */
  timestamp?(): any
}>()
</script>

<template>
  <div
    class="elx-history-item"
    :class="[`is-${type}`, `is-${size}`, `is-line-${line}`, { 'is-hollow': hollow }]"
    :style="color ? { '--elx-history-item-color': color } : undefined"
    v-bind="$attrs"
  >
    <div class="elx-history-item__tail" />
    <div
      class="elx-history-item__node"
      :class="{ 'is-icon': !!icon && !$slots.dot, 'is-custom': !!$slots.dot }"
    >
      <slot name="dot">
        <ElIcon v-if="icon" class="elx-history-item__icon">
          <component :is="icon" />
        </ElIcon>
      </slot>
    </div>
    <div class="elx-history-item__wrapper">
      <div
        v-if="!hideTimestamp && placement === 'top' && (timestamp || $slots.timestamp)"
        class="elx-history-item__timestamp is-top"
      >
        <slot name="timestamp">{{ timestamp }}</slot>
      </div>
      <div class="elx-history-item__content">
        <slot />
      </div>
      <div
        v-if="!hideTimestamp && placement === 'bottom' && (timestamp || $slots.timestamp)"
        class="elx-history-item__timestamp is-bottom"
      >
        <slot name="timestamp">{{ timestamp }}</slot>
      </div>
    </div>
  </div>
</template>
