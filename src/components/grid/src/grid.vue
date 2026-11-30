<!-- 网格布局容器：指定列数/行数，子项用 elx-grid-item 声明跨行跨列 -->
<template>
  <div class="elx-grid" :style="gridStyle">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { computed, provide } from 'vue'
import type { CSSProperties } from 'vue'
import { GRID_KEY, type GridContext } from './types'

/** 允许在样式对象上书写 --* 自定义属性 */
type GridStyle = CSSProperties & { [key: `--${string}`]: string }

defineOptions({
  name: 'ElxGrid',
})

const props = defineProps({
  // 列数，生成 repeat(cols, 1fr)；也接受 '1fr 2fr auto' 等原样模板写法
  cols: { type: [Number, String], default: 12 },
  // 行数，不设置则行数随内容自动增长
  rows: { type: [Number, String] },
  // 间距；数字按 px 处理，如 8 或 '8px 16px'
  gap: { type: [Number, String], default: 8 },
  // 自动布局流：row / column / dense ...
  flow: { type: String as () => string },
  // 响应式列数：视口宽度达标后覆盖低一级的 cols，阈值同 Element Plus 栅格
  sm: { type: [Number, String] },
  md: { type: [Number, String] },
  lg: { type: [Number, String] },
})

const normalizeSize = (v: number | string): string =>
  typeof v === 'number' ? `repeat(${v}, minmax(0, 1fr))` : String(v)

const normalizeGap = (v: number | string): string =>
  typeof v === 'number' ? `${v}px` : String(v)

// 列轨以内联自定义属性下发，实际取值交给 grid.scss 中的媒体查询级联，
// 避免行内 grid-template-columns 盖过断点样式
const gridStyle = computed<GridStyle>(() => {
  const style: GridStyle = {
    '--elx-grid-cols-base': normalizeSize(props.cols),
    gap: normalizeGap(props.gap),
  }
  if (props.rows != null) style.gridTemplateRows = normalizeSize(props.rows)
  if (props.flow) style.gridAutoFlow = props.flow
  if (props.sm != null) style['--elx-grid-cols-sm'] = normalizeSize(props.sm)
  if (props.md != null) style['--elx-grid-cols-md'] = normalizeSize(props.md)
  if (props.lg != null) style['--elx-grid-cols-lg'] = normalizeSize(props.lg)
  return style
})

// 参与换算的列数：只取数字写法，模板字符串无法比较大小故不参与夹取
const numericCols = computed(() =>
  [props.cols, props.sm, props.md, props.lg].filter((v): v is number => typeof v === 'number'),
)

provide(
  GRID_KEY,
  computed<GridContext>(() => ({
    // 子项按最窄断点夹取跨列数，保证任意断点下都不会溢出网格
    cols: numericCols.value.length ? Math.min(...numericCols.value) : Number.NaN,
    rows: typeof props.rows === 'number' ? props.rows : undefined,
  })),
)
</script>
