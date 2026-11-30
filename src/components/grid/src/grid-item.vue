<!-- 网格子项：声明占几列几行，必须放在 elx-grid 内使用 -->
<template>
  <div class="elx-grid-item" :style="itemStyle">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { GRID_KEY, type GridContextRef } from './types'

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
})

const grid = inject(GRID_KEY, undefined) as GridContextRef | undefined

const clampSpan = (span: number, total: number | undefined) => {
  const n = Math.max(1, Math.floor(span))
  // 母网格列数为数字时夹取上限；占满时直接用 1 / -1，避免模板写法下越界
  if (total && Number.isFinite(total) && n >= total) return 0
  return n
}

const itemStyle = computed(() => {
  const ctx = grid?.value
  const colSpan = clampSpan(props.colSpan, ctx?.cols)
  const rowSpan = clampSpan(props.rowSpan, ctx?.rows)

  const gridColumn =
    colSpan > 0
      ? props.colStart != null
        ? `${props.colStart} / span ${colSpan}`
        : `span ${colSpan}`
      : props.colStart != null
        ? `${props.colStart} / -1`
        : '1 / -1'

  const gridRow =
    rowSpan > 0
      ? props.rowStart != null
        ? `${props.rowStart} / span ${rowSpan}`
        : `span ${rowSpan}`
      : props.rowStart != null
        ? `${props.rowStart} / -1`
        : undefined

  return { gridColumn, ...(gridRow ? { gridRow } : {}) }
})
</script>
