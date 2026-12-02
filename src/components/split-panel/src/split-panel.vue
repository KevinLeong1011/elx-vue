<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { SplitPanelDirection, SplitPanelSide } from './types'

defineOptions({
  name: 'ElxSplitPanel',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 分栏方向：'horizontal' 左右分栏，'vertical' 上下分栏 */
    direction?: SplitPanelDirection
    /** 第一面板占比（百分比，支持 v-model:size） */
    size?: number
    /** 初始/双击复位后的默认占比（百分比） */
    defaultSize?: number
    /** 拖动时第一面板的最小占比（百分比） */
    min?: number
    /** 拖动时第一面板的最大占比（百分比） */
    max?: number
    /** 键盘方向键每次调整的步进（百分比） */
    step?: number
    /** 是否允许拖动分隔条 */
    draggable?: boolean
    /** 是否在分隔条上显示两侧折叠按钮 */
    collapsible?: boolean
    /** 分隔条粗细（px） */
    dividerSize?: number
    /** 传入后将分栏状态持久化到 localStorage，刷新后恢复 */
    storageKey?: string
  }>(),
  {
    direction: 'horizontal',
    size: undefined,
    defaultSize: 50,
    min: 0,
    max: 100,
    step: 2,
    draggable: true,
    collapsible: false,
    dividerSize: 6,
    storageKey: undefined,
  },
)

const emit = defineEmits<{
  (e: 'update:size', value: number): void
  (e: 'resize-start'): void
  (e: 'resize', value: number): void
  (e: 'collapse', side: SplitPanelSide): void
  (e: 'expand', side: SplitPanelSide): void
}>()

defineSlots<{
  /** 第一面板内容 */
  default?(): any
  /** 第二面板内容 */
  second?(): any
}>()

interface StoredState {
  size: number
  collapsed: SplitPanelSide | null
}

const rootRef = ref<HTMLElement>()
const dragging = ref(false)
/** 当前折叠侧边；null 表示两侧均展开 */
const collapsed = ref<SplitPanelSide | null>(null)

function clamp(value: number) {
  const min = Math.min(props.min, props.max)
  const max = Math.max(props.min, props.max)
  return Math.min(Math.max(value, min), max)
}

function readStored(): StoredState | null {
  if (!props.storageKey) return null
  try {
    const raw = localStorage.getItem(props.storageKey)
    if (!raw) return null
    const saved = JSON.parse(raw) as StoredState
    if (typeof saved?.size === 'number' && Number.isFinite(saved.size)) {
      return saved
    }
  } catch {
    // 数据损坏时忽略，按默认尺寸渲染
  }
  return null
}

const stored = readStored()
const size = ref(clamp(stored?.size ?? props.size ?? props.defaultSize))
if (stored?.collapsed === 'start' || stored?.collapsed === 'end') {
  collapsed.value = stored.collapsed
}
/** 折叠态下对外呈现的百分比（0 / 100），同时用于面板尺寸渲染 */
const effectiveSize = computed(() =>
  collapsed.value === 'start' ? 0 : collapsed.value === 'end' ? 100 : size.value,
)

watch(
  () => props.size,
  (value) => {
    if (value == null) return
    // v-model 回环：折叠时对外同步的是 0/100，忽略其反向写入以免弹回
    if (collapsed.value && value === (collapsed.value === 'start' ? 0 : 100)) return
    const next = clamp(Math.round(value))
    collapsed.value = null
    if (next !== size.value) size.value = next
  },
)

const firstPanelStyle = computed(() => ({
  flexGrow: 0,
  flexShrink: 0,
  flexBasis: `${effectiveSize.value}%`,
}))

const dividerStyle = computed(() => ({
  [props.direction === 'horizontal' ? 'width' : 'height']: `${props.dividerSize}px`,
}))

function persist() {
  if (!props.storageKey) return
  try {
    localStorage.setItem(
      props.storageKey,
      JSON.stringify({ size: size.value, collapsed: collapsed.value } satisfies StoredState),
    )
  } catch {
    // localStorage 不可用时静默降级
  }
}

/** 拖动/键盘/复位共用的尺寸写入，会解除折叠态 */
function setSize(next: number) {
  collapsed.value = null
  const value = clamp(Math.round(next))
  if (value !== size.value) size.value = value
  emit('update:size', value)
}

let rect: DOMRect | null = null

function pointerToPercent(event: PointerEvent) {
  if (!rect || rect.width === 0 || rect.height === 0) return size.value
  const ratio =
    props.direction === 'horizontal'
      ? (event.clientX - rect.left) / rect.width
      : (event.clientY - rect.top) / rect.height
  return ratio * 100
}

function onPointerDown(event: PointerEvent) {
  if (!props.draggable || !rootRef.value || event.button !== 0) return
  rect = rootRef.value.getBoundingClientRect()
  dragging.value = true
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  emit('resize-start')
}

function onPointerMove(event: PointerEvent) {
  if (!dragging.value) return
  setSize(pointerToPercent(event))
}

function onPointerUp() {
  if (!dragging.value) return
  dragging.value = false
  rect = null
  persist()
  emit('resize', effectiveSize.value)
}

function onKeydown(event: KeyboardEvent) {
  if (!props.draggable) return
  const handled: Record<string, () => void> = {
    ArrowLeft: () => setSize(effectiveSize.value - props.step),
    ArrowUp: () => setSize(effectiveSize.value - props.step),
    ArrowRight: () => setSize(effectiveSize.value + props.step),
    ArrowDown: () => setSize(effectiveSize.value + props.step),
    Home: () => setSize(props.min),
    End: () => setSize(props.max),
  }
  const action = handled[event.key]
  if (!action) return
  event.preventDefault()
  action()
  persist()
}

function resetSize() {
  setSize(props.defaultSize)
  persist()
}

function toggleCollapse(side: SplitPanelSide) {
  if (collapsed.value === side) {
    collapsed.value = null
    emit('update:size', size.value)
    emit('expand', side)
  } else {
    collapsed.value = side
    emit('update:size', side === 'start' ? 0 : 100)
    emit('collapse', side)
  }
  persist()
}

/** 分隔条上的折叠按钮渲染顺序（第一面板、第二面板） */
const sides: SplitPanelSide[] = ['start', 'end']

/** 箭头朝向：折叠态指向外侧（提示点击恢复） */
function chevronPath(side: SplitPanelSide) {
  const collapsedHere = collapsed.value === side
  const pointingOut = side === 'start' ? !collapsedHere : collapsedHere
  // 水平分栏时左右箭头，垂直分栏时上下箭头
  if (props.direction === 'vertical') {
    return pointingOut ? 'm6 9 6 6 6-6' : 'm6 15 6-6 6 6'
  }
  return pointingOut ? 'm14 6-6 6 6 6' : 'm10 6 6 6-6 6'
}
</script>

<template>
  <div
    ref="rootRef"
    class="elx-split-panel"
    :class="[`is-${direction}`, { 'is-dragging': dragging }]"
    v-bind="$attrs"
  >
    <div class="elx-split-panel__panel" :style="firstPanelStyle">
      <slot />
    </div>

    <div
      class="elx-split-panel__divider"
      :class="{ 'is-disabled': !draggable }"
      :style="dividerStyle"
      :role="draggable ? 'separator' : undefined"
      :tabindex="draggable ? 0 : undefined"
      :aria-orientation="direction === 'horizontal' ? 'vertical' : 'horizontal'"
      :aria-valuenow="Math.round(effectiveSize)"
      :aria-valuemin="draggable ? min : undefined"
      :aria-valuemax="draggable ? max : undefined"
      :title="draggable ? '拖动调整分栏，双击复位' : undefined"
      @pointerdown.prevent="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @dblclick="draggable && resetSize()"
      @keydown="onKeydown"
    >
      <span v-if="draggable && !collapsible" class="elx-split-panel__grip" aria-hidden="true" />
      <template v-if="collapsible">
        <button
          v-for="side in sides"
          :key="side"
          type="button"
          class="elx-split-panel__arrow"
          :class="`is-${side}`"
          :aria-expanded="collapsed !== side"
          :aria-label="collapsed === side ? '展开面板' : '折叠面板'"
          @pointerdown.stop
          @click.stop="toggleCollapse(side)"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path :d="chevronPath(side)" />
          </svg>
        </button>
      </template>
    </div>

    <div class="elx-split-panel__panel is-second">
      <slot name="second" />
    </div>
  </div>
</template>
