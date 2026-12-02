<script lang="ts" setup>
import { computed, onBeforeUnmount, ref, toRef, watch } from 'vue'
import { ElTour, ElTourStep } from 'element-plus'
import { DEFAULT_TOUR_NAMESPACE } from './registry'
import { useTour } from './use-tour'
import type { TourStep, TourStepMeta } from './types'

defineOptions({ name: 'ElxTour' })

const props = withDefaults(
  defineProps<{
    /** 是否显示引导 */
    modelValue?: boolean
    /** 命名空间，与 v-tour 的指令参数对应 */
    ns?: string
    /** 按 key 索引的步骤文案，优先级高于指令携带的同名字段 */
    steps?: Record<string, TourStepMeta>
    /** 显式指定参与引导的 key 及其顺序，不传则取该命名空间内全部已注册锚点 */
    keys?: string[]
    /** 当前步骤下标（v-model:current） */
    current?: number
  }>(),
  {
    modelValue: false,
    ns: DEFAULT_TOUR_NAMESPACE,
    steps: undefined,
    keys: undefined,
    current: undefined,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'update:current': [value: number]
  change: [value: number]
  close: [value: number]
  finish: []
}>()

/** 与 ElxTour 具名插槽冲突的 key，命中会导致插槽内容被吞掉 */
const RESERVED_KEYS = ['default', 'indicators']

const { steps, total, missing, refresh, isReady } = useTour({
  ns: toRef(props, 'ns'),
  steps: toRef(props, 'steps'),
  keys: toRef(props, 'keys'),
})

const innerCurrent = ref(props.current ?? 0)

function updateCurrent(value: number): void {
  if (innerCurrent.value === value) return
  innerCurrent.value = value
  emit('update:current', value)
}

// 外部受控时以 props.current 为准
watch(
  () => props.current,
  (value) => {
    if (value !== undefined) updateCurrent(value)
  },
)

// 步骤减少（元素被卸载、命名空间切换）时把当前下标收回有效范围
watch(total, (count) => {
  if (innerCurrent.value > count - 1) updateCurrent(Math.max(0, count - 1))
})

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    if (missing.value.length) {
      console.warn(
        `[ElxTour] 命名空间 "${props.ns}" 中以下步骤找不到目标元素（未挂载或不可见）: ${missing.value.join(', ')}`,
      )
    }
  },
)

watch(
  steps,
  (list) => {
    const hit = list.map((step) => step.key).filter((key) => RESERVED_KEYS.includes(key))
    if (hit.length) {
      console.warn(
        `[ElxTour] key ${hit.join(', ')} 与内置插槽同名，请改用其他 key 或换用 steps 配置文案`,
      )
    }
  },
  { immediate: true },
)

const currentStep = computed<TourStep | undefined>(() => steps.value[innerCurrent.value])

/**
 * 滚动跟随：ElTour 只在 `watch([open, target])` 与 window resize 时量一次遮罩坐标，
 * 而它内置的 scrollIntoView 默认是平滑滚动——目标位于首屏之外时，那一次测量发生在
 * 滚动动画结束之前，遮罩会停在旧位置。引导打开期间逐帧重算一次即可自动收敛。
 */
let scrollFrame = 0

function onScroll(): void {
  if (scrollFrame) return
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0
    refresh()
  })
}

function toggleScrollFollow(on: boolean): void {
  if (on) {
    window.addEventListener('scroll', onScroll, true)
  } else {
    window.removeEventListener('scroll', onScroll, true)
    if (scrollFrame) {
      cancelAnimationFrame(scrollFrame)
      scrollFrame = 0
    }
  }
}

watch(() => props.modelValue, toggleScrollFollow, { immediate: true })

onBeforeUnmount(() => toggleScrollFollow(false))

/** 跳到指定步骤 */
function goto(index: number): void {
  updateCurrent(Math.min(Math.max(index, 0), Math.max(0, total.value - 1)))
}

/** 上一步 */
function prev(): void {
  goto(innerCurrent.value - 1)
}

/** 下一步，末步时结束引导 */
function next(): void {
  if (innerCurrent.value >= total.value - 1) {
    close()
    emit('finish')
    return
  }
  goto(innerCurrent.value + 1)
}

/** 关闭引导 */
function close(): void {
  emit('update:modelValue', false)
}

/** 从指定步骤打开引导 */
function start(index = 0): void {
  goto(index)
  emit('update:modelValue', true)
}

function onModelValue(value: boolean): void {
  emit('update:modelValue', value)
}

function onFinish(): void {
  emit('finish')
}

defineExpose({
  /** 归一化后的步骤列表 */
  steps,
  /** 步骤总数 */
  total,
  /** 当前步骤 */
  current: innerCurrent,
  /** 当前步骤对象 */
  currentStep,
  /** 找不到目标的 key */
  missing,
  /** 手动重算步骤，用于目标元素可见性变化的场景 */
  refresh,
  /** 目标是否就绪 */
  isReady,
  start,
  close,
  goto,
  next,
  prev,
})
</script>

<template>
  <ElTour
    class="elx-tour"
    :model-value="modelValue"
    :current="innerCurrent"
    v-bind="$attrs"
    @update:model-value="onModelValue"
    @update:current="updateCurrent"
    @change="$emit('change', $event)"
    @close="$emit('close', $event)"
    @finish="onFinish"
  >
    <ElTourStep
      v-for="(step, index) in steps"
      :key="step.key"
      :target="step.target"
      :title="step.title"
      :description="step.description"
      :placement="step.placement"
      v-bind="step.stepProps"
    >
      <template v-if="$slots[step.key]" #default>
        <slot
          :name="step.key"
          :step="step"
          :index="index"
          :total="total"
          :next="next"
          :prev="prev"
          :goto="goto"
          :close="close"
        />
      </template>
    </ElTourStep>

    <template v-if="$slots.indicators" #indicators="scope">
      <slot name="indicators" v-bind="scope" />
    </template>
  </ElTour>
</template>
