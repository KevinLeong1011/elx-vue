<!-- 网格子项：声明占几列几行，必须放在 elx-grid 内使用 -->
<template>
  <div
    class="elx-grid-item"
    :class="{ 'is-cols-responsive': colsResponsive }"
    :style="itemStyle"
  >
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { GRID_KEY, type GridContextRef } from './types'

/** 允许在样式对象上书写 --* 自定义属性 */
type ItemStyle = Record<string, string>

defineOptions({
  name: 'ElxGridItem',
})

const props = defineProps({
  // 占几列
  colSpan: { type: Number, default: 1 },
  // 占几行
  rowSpan: { type: Number, default: 1 },
  // 起始列/行（1 基），不设置则按自动布局流放置
  colStart: { type: Number },
  rowStart: { type: Number },
  // 响应式跨列：视口宽度达标后覆盖低一级的 colSpan，阈值同 ElxGrid / Element Plus 栅格
  sm: { type: Number },
  md: { type: Number },
  lg: { type: Number },
})

const grid = inject(GRID_KEY, undefined) as GridContextRef | undefined

const clampSpan = (span: number, total: number | undefined) => {
  const n = Math.max(1, Math.floor(span))
  // 母网格列数为数字时夹取上限；占满时直接用 1 / -1，避免模板写法下越界
  if (total && Number.isFinite(total) && n >= total) return 0
  return n
}

// 把跨列数换算成 CSS 可直接消费的 grid-column 值片段
const spanToValue = (span: number): string => {
  const n = clampSpan(span, grid?.value?.cols)
  return n > 0 ? `span ${n}` : '1 / -1'
}

// 只要声明了任一数字断点即启用「行内变量 + 样式表媒体查询」路径，
// 未声明或显式指定 colStart 时保留原行内 gridColumn 逻辑，兼容既有行为
const colsResponsive = computed(
  () => props.colStart == null && (props.sm != null || props.md != null || props.lg != null),
)

const itemStyle = computed<ItemStyle>(() => {
  const style: ItemStyle = {}
  const ctx = grid?.value

  if (colsResponsive.value) {
    // 基线与非媒体查询下的回落
    style['--elx-grid-item-col'] = spanToValue(props.colSpan)
    if (props.sm != null) style['--elx-grid-item-col-sm'] = spanToValue(props.sm)
    if (props.md != null) style['--elx-grid-item-col-md'] = spanToValue(props.md)
    if (props.lg != null) style['--elx-grid-item-col-lg'] = spanToValue(props.lg)
  } else {
    const colSpan = clampSpan(props.colSpan, ctx?.cols)
    style.gridColumn =
      colSpan > 0
        ? props.colStart != null
          ? `${props.colStart} / span ${colSpan}`
          : `span ${colSpan}`
        : props.colStart != null
          ? `${props.colStart} / -1`
          : '1 / -1'
  }

  const rowSpan = clampSpan(props.rowSpan, ctx?.rows)
  const gridRow =
    rowSpan > 0
      ? props.rowStart != null
        ? `${props.rowStart} / span ${rowSpan}`
        : `span ${rowSpan}`
      : props.rowStart != null
        ? `${props.rowStart} / -1`
        : undefined
  if (gridRow) style.gridRow = gridRow

  return style
})
</script>
