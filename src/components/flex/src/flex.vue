<!-- 弹性布局容器：声明方向/对齐/间距，子项用 elx-flex-item 控制伸缩 -->
<template>
  <div class="elx-flex" :class="{ 'elx-flex--inline': inline }" :style="flexStyle">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { CSSProperties, PropType } from 'vue'
import type { FlexGap, FlexResponsive, FlexTrackKey } from './types'

/** 允许在样式对象上书写 --* 自定义属性 */
type FlexStyle = CSSProperties & { [key: `--${string}`]: string }

defineOptions({
  name: 'ElxFlex',
})

const props = defineProps({
  // 行内弹性布局（inline-flex）
  inline: Boolean,
  // 主轴方向：row / row-reverse / column / column-reverse
  direction: { type: String },
  // 换行：布尔值或 nowrap / wrap / wrap-reverse
  wrap: { type: [String, Boolean], default: undefined },
  // 主轴对齐（justify-content）
  justify: { type: String },
  // 交叉轴对齐（align-items）
  align: { type: String },
  // 多行整体对齐（align-content）
  content: { type: String },
  // 间距：数字按 px，字符串支持 '8px 16px' 与 small / middle / large
  gap: { type: [Number, String], default: 0 },
  // 响应式覆盖：命中断点后逐项替换低一级取值
  sm: { type: Object as PropType<FlexResponsive> },
  md: { type: Object as PropType<FlexResponsive> },
  lg: { type: Object as PropType<FlexResponsive> },
})

const trackKeys: FlexTrackKey[] = ['direction', 'wrap', 'justify', 'align', 'content', 'gap']

const gapPresets: Record<string, string> = {
  small: '8px',
  middle: '16px',
  large: '24px',
}

// 对齐简写归一化为合法 CSS 取值，也允许直接写 space-between 等完整写法
const alignAliases: Record<string, string> = {
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
}

const normalizeGap = (v: FlexGap): string =>
  typeof v === 'number' ? `${v}px` : (gapPresets[v] ?? String(v))

const normalizeWrap = (v: boolean | string): string | undefined =>
  typeof v === 'boolean' ? (v ? 'wrap' : 'nowrap') : v || undefined

// 归一化单个属性取值，空值一律跳过以便回落到样式表初值
const normalizeTrack = (key: FlexTrackKey, raw: unknown): string | undefined => {
  if (raw == null || raw === '') return undefined
  if (key === 'gap') return normalizeGap(raw as FlexGap)
  if (key === 'wrap') return normalizeWrap(raw as boolean | string)
  const value = String(raw)
  return key === 'justify' || key === 'content' ? (alignAliases[value] ?? value) : value
}

// 所有取值以 --elx-flex-* 自定义属性下发，实际生效交给 flex.scss 的媒体查询级联，
// 避免行内直接写 flex-direction 等属性盖过断点规则（与 ElxGrid 同一套机制）
const flexStyle = computed<FlexStyle>(() => {
  const style: FlexStyle = {}
  const base: Record<string, unknown> = {
    direction: props.direction,
    wrap: props.wrap,
    justify: props.justify,
    align: props.align,
    content: props.content,
    gap: props.gap,
  }

  for (const key of trackKeys) {
    const value = normalizeTrack(key, base[key])
    if (value) style[`--elx-flex-${key}`] = value
  }

  for (const bp of ['sm', 'md', 'lg'] as const) {
    const config = props[bp]
    if (!config) continue
    for (const key of trackKeys) {
      const value = normalizeTrack(key, config[key])
      if (value) style[`--elx-flex-${key}-${bp}`] = value
    }
  }

  return style
})
</script>
