<!-- 弹性布局子项：控制自身伸缩、基准与排序，必须放在 elx-flex 内使用 -->
<template>
  <div class="elx-flex-item" :style="itemStyle">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { CSSProperties } from 'vue'

defineOptions({
  name: 'ElxFlexItem',
})

const props = defineProps({
  // 弹性增长比例，等价 flex-grow（默认 0，保持原生行为）；写作 grow 等价 grow=1
  grow: { type: [Number, Boolean], default: undefined },
  // 弹性收缩比例，等价 flex-shrink（默认 1）；写作 shrink 等价 shrink=1
  shrink: { type: [Number, Boolean], default: undefined },
  // 伸缩基准，数字按 px，也可 'auto' / '50%'
  basis: { type: [Number, String] },
  // 语法糖：flex: 1 1 0，占满剩余空间
  fill: Boolean,
  // 视觉排序，不必改动 DOM 顺序
  order: { type: Number },
  // 单独的交叉轴对齐，覆盖容器的 align
  self: { type: String },
})

const normalizeSize = (v: number | string): string =>
  typeof v === 'number' ? `${v}px` : String(v)

// 布尔简写折算为比例数值，未传时保留原生默认
const toRatio = (v: number | boolean | undefined, fallback: number): number =>
  typeof v === 'boolean' ? (v ? 1 : 0) : (v ?? fallback)

const itemStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {}

  if (props.fill) style.flex = '1 1 0'
  else if (props.grow != null || props.shrink != null || props.basis != null)
    style.flex = `${toRatio(props.grow, 0)} ${toRatio(props.shrink, 1)} ${props.basis != null ? normalizeSize(props.basis) : 'auto'}`

  if (props.order != null) style.order = String(props.order)
  if (props.self) style.alignSelf = props.self

  return style
})
</script>
