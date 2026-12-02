<script setup lang="ts">
import { computed } from 'vue'
import type { ProgressStep } from './types'

defineOptions({ name: 'ElxProgress', inheritAttrs: false })

const THEME_SEQ = ['primary', 'success', 'warning', 'danger', 'info'] as const

const props = withDefaults(
  defineProps<{
    /** 总进度（0-100），渲染为纯色进度条 */
    percentage?: number
    /** 总进度条颜色，EP 主题名或 CSS 颜色，默认 primary */
    color?: string
    /**
     * 步骤定义，渲染为条纹分段进度条（位于总进度条上方）。
     * 各步骤 percentage 之和可 ≤ 总进度；步骤段左侧对齐总进度起点。
     */
    steps?: ProgressStep[]
    /** 总进度条高度（px），默认 8 */
    strokeWidth?: number
    /** 步骤条高度（px），默认 6 */
    stepStrokeWidth?: number
    /** 是否显示右侧总进度文字 */
    showText?: boolean
    /** 文字格式化函数，参数为总进度百分比 */
    format?: (pct: number) => string
    /** 轨道两端是否圆角，默认 true */
    rounded?: boolean
    /** 轨道背景色（两条共用），任意 CSS 颜色值 */
    trackColor?: string
  }>(),
  {
    percentage: 0,
    color: 'primary',
    steps: undefined,
    strokeWidth: 8,
    stepStrokeWidth: 6,
    showText: true,
    format: undefined,
    rounded: true,
    trackColor: undefined,
  },
)

// 为步骤计算左偏移并补充默认颜色
const laidSteps = computed(() => {
  if (!props.steps?.length) return []
  let offset = 0
  return props.steps.map((step, i) => {
    const w = clamp(step.percentage)
    const item = {
      ...step,
      _color: step.color ?? THEME_SEQ[i % THEME_SEQ.length],
      _left: offset,
      _width: w,
      _index: i,
    }
    offset += w
    return item
  })
})

const hasSteps = computed(() => laidSteps.value.length > 0)

// 总进度条样式
const totalFillStyle = computed(() => ({
  width: `${clamp(props.percentage)}%`,
  backgroundColor: resolveColor(props.color),
  borderRadius: props.rounded ? `${props.strokeWidth}px` : '2px',
}))

const totalTrackStyle = computed(() => ({
  height: `${props.strokeWidth}px`,
  backgroundColor: props.trackColor ?? 'var(--el-fill-color-light)',
  borderRadius: props.rounded ? `${props.strokeWidth}px` : '2px',
}))

// 步骤条样式
const stepTrackStyle = computed(() => ({
  height: `${props.stepStrokeWidth}px`,
  backgroundColor: props.trackColor ?? 'var(--el-fill-color-light)',
  borderRadius: props.rounded ? `${props.stepStrokeWidth}px` : '2px',
}))

const stepRadius = computed(() => `${props.stepStrokeWidth}px`)

function stepStyle(step: (typeof laidSteps.value)[number]) {
  const isLast = step._index === laidSteps.value.length - 1
  return {
    left: `${step._left}%`,
    width: `${step._width}%`,
    backgroundColor: resolveColor(step._color),
    borderTopRightRadius: isLast && props.rounded ? stepRadius.value : '0',
    borderBottomRightRadius: isLast && props.rounded ? stepRadius.value : '0',
  }
}

function labelStyle(step: (typeof laidSteps.value)[number]) {
  return { left: `${step._left}%`, width: `${step._width}%` }
}

const textContent = computed(() =>
  props.format ? props.format(clamp(props.percentage)) : `${Math.round(clamp(props.percentage))}%`,
)

function clamp(n: number) {
  return Math.min(100, Math.max(0, n))
}

function resolveColor(c: string) {
  return (THEME_SEQ as readonly string[]).includes(c) ? `var(--el-color-${c})` : c
}
</script>

<template>
  <div class="elx-progress" v-bind="$attrs">
    <!-- 步骤名标签（绝对定位在步骤条上方） -->
    <div v-if="hasSteps" class="elx-progress__labels" :style="{ height: '20px' }">
      <span
        v-for="step in laidSteps"
        :key="step._index"
        class="elx-progress__label"
        :style="labelStyle(step)"
        >{{ step.label ?? `步骤${step._index + 1}` }}</span
      >
    </div>

    <!-- 步骤条（条纹分段） -->
    <div v-if="hasSteps" class="elx-progress__step-track" :style="stepTrackStyle">
      <div
        v-for="step in laidSteps"
        :key="step._index"
        class="elx-progress__step-seg"
        :class="{ 'is-animated': step.animated }"
        :style="stepStyle(step)"
      />
    </div>

    <!-- 总进度条（纯色） + 文字 -->
    <div class="elx-progress__main">
      <div class="elx-progress__total-track" :style="totalTrackStyle">
        <div class="elx-progress__total-fill" :style="totalFillStyle" />
      </div>
      <span v-if="showText" class="elx-progress__text">{{ textContent }}</span>
    </div>

    <slot />
  </div>
</template>
