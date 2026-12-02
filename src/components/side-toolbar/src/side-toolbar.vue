<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type {
  SideToolbarHideTrigger,
  SideToolbarOffset,
  SideToolbarPosition,
  SideToolbarSide,
} from './types'

defineOptions({
  name: 'ElxSideToolbar',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 默认停靠的视口边缘（拖动后将不再受控） */
    side?: SideToolbarSide
    /** 纵向默认位置：'center' 垂直居中，或距视口顶部的像素值 */
    offset?: SideToolbarOffset
    /** 与视口边缘/上下边界的间距（px） */
    edgeGap?: number
    /** 是否允许拖动手柄调整位置 */
    draggable?: boolean
    /** 是否自动隐藏：闲置时收缩到边缘，仅露出边缘手柄 */
    autoHide?: boolean
    /** 自动隐藏后重新展开的触发方式 */
    hideTrigger?: SideToolbarHideTrigger
    /** 自动隐藏时，鼠标离开后收缩的延迟（ms） */
    hideDelay?: number
    /** 展开态（支持 v-model:expanded），自动隐藏收缩时为 false */
    expanded?: boolean
    /** 传入后将用户拖动到的位置持久化到 localStorage，刷新后恢复 */
    storageKey?: string
    /** 层级，默认 2000 */
    zIndex?: number
  }>(),
  {
    side: 'right',
    offset: 'center',
    edgeGap: 16,
    draggable: true,
    autoHide: false,
    hideTrigger: 'hover',
    hideDelay: 600,
    expanded: true,
    storageKey: undefined,
    zIndex: undefined,
  },
)

const emit = defineEmits<{
  (e: 'update:expanded', value: boolean): void
  (e: 'drag-start'): void
  (e: 'drag-end', position: SideToolbarPosition): void
}>()

defineSlots<{
  /** 工具栏内容（按钮、图标等任意自定义节点），纵向排列 */
  default?(): any
}>()

const rootRef = ref<HTMLElement>()
const gripRef = ref<HTMLElement>()

/** 拖动/恢复后的自由坐标；null 表示仍按 side + offset 停靠 */
const pos = ref<SideToolbarPosition | null>(null)
const dragging = ref(false)
/** 自动隐藏模式下初始收缩，仅露出边缘手柄 */
const expanded = ref(props.expanded && !props.autoHide)

let collapseTimer: number | undefined
let dragStartX = 0
let dragStartY = 0
let originX = 0
let originY = 0

const rootStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.zIndex != null) style.zIndex = String(props.zIndex)
  if (pos.value) {
    style.left = `${pos.value.x}px`
    style.top = `${pos.value.y}px`
  } else {
    if (props.side === 'right') style.right = `${props.edgeGap}px`
    else style.left = `${props.edgeGap}px`
    style.top = props.offset === 'center' ? '50%' : `${props.offset}px`
  }
  return style
})

/** 未拖动且垂直居中时，用根节点位移实现（不影响面板自身的收缩动画） */
const centered = computed(() => !pos.value && props.offset === 'center')

function setExpanded(value: boolean) {
  if (expanded.value === value) return
  expanded.value = value
  emit('update:expanded', value)
}

function clearCollapseTimer() {
  window.clearTimeout(collapseTimer)
  collapseTimer = undefined
}

/** 自动隐藏：离开后延迟收缩，仅露出边缘手柄 */
function scheduleCollapse() {
  if (!props.autoHide) return
  clearCollapseTimer()
  collapseTimer = window.setTimeout(() => setExpanded(false), props.hideDelay)
}

function onRootEnter() {
  if (props.autoHide && props.hideTrigger === 'hover') {
    clearCollapseTimer()
    setExpanded(true)
  }
}

function onRootLeave() {
  // 拖动过程中指针可能短暂离开根节点，不触发收缩
  if (props.autoHide && !dragging.value) scheduleCollapse()
}

function onHandleClick() {
  clearCollapseTimer()
  setExpanded(true)
  // 点击展开后移开鼠标仍会自动收回
  if (props.hideTrigger === 'click') scheduleCollapse()
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

function clampPosition(p: SideToolbarPosition, w: number, h: number): SideToolbarPosition {
  const gap = props.edgeGap
  return {
    x: clamp(p.x, gap, window.innerWidth - w - gap),
    y: clamp(p.y, gap, window.innerHeight - h - gap),
  }
}

function onGripPointerDown(event: PointerEvent) {
  if (!props.draggable || !rootRef.value || event.button !== 0) return
  const rect = rootRef.value.getBoundingClientRect()
  // 首次拖动：把停靠态（right / 垂直居中）换算为绝对坐标
  pos.value = { x: rect.left, y: rect.top }
  originX = rect.left
  originY = rect.top
  dragStartX = event.clientX
  dragStartY = event.clientY
  dragging.value = true
  gripRef.value?.setPointerCapture(event.pointerId)
  emit('drag-start')
}

function onGripPointerMove(event: PointerEvent) {
  if (!dragging.value || !rootRef.value) return
  const { offsetWidth: w, offsetHeight: h } = rootRef.value
  pos.value = clampPosition(
    { x: originX + event.clientX - dragStartX, y: originY + event.clientY - dragStartY },
    w,
    h,
  )
}

function onGripPointerUp() {
  if (!dragging.value) return
  dragging.value = false
  if (pos.value) {
    persist()
    emit('drag-end', { ...pos.value })
  }
}

function persist() {
  if (!props.storageKey || !pos.value) return
  try {
    localStorage.setItem(props.storageKey, JSON.stringify(pos.value))
  } catch {
    // localStorage 不可用时静默降级
  }
}

function restore() {
  if (!props.storageKey) return
  try {
    const raw = localStorage.getItem(props.storageKey)
    if (!raw) return
    const saved = JSON.parse(raw) as SideToolbarPosition
    if (typeof saved?.x === 'number' && typeof saved?.y === 'number' && rootRef.value) {
      const { offsetWidth: w, offsetHeight: h } = rootRef.value
      pos.value = clampPosition(saved, w, h)
    }
  } catch {
    // 数据损坏时忽略，按默认位置停靠
  }
}

function onWindowResize() {
  if (pos.value && rootRef.value) {
    const { offsetWidth: w, offsetHeight: h } = rootRef.value
    pos.value = clampPosition(pos.value, w, h)
  }
}

// 切换停靠边缘时重新停靠（覆盖拖动产生的自由坐标）
watch(
  () => props.side,
  () => {
    pos.value = null
  },
)

watch(
  () => props.expanded,
  (value) => {
    // v-model 回环或内部状态已一致时跳过，避免覆盖 hover 展开态
    if (value === expanded.value) return
    clearCollapseTimer()
    setExpanded(value)
    // 父级程序化展开后，闲置仍按延迟自动收回
    if (value && props.autoHide) scheduleCollapse()
  },
)

onMounted(() => {
  restore()
  // 初始状态与 prop 不一致（autoHide 默认收起）时同步给 v-model 使用方
  if (expanded.value !== props.expanded) {
    emit('update:expanded', expanded.value)
  }
  if (props.autoHide && props.expanded) {
    // 初始即要求展开时，闲置后仍会按延迟收缩
    scheduleCollapse()
  }
  window.addEventListener('resize', onWindowResize)
})

onBeforeUnmount(() => {
  clearCollapseTimer()
  window.removeEventListener('resize', onWindowResize)
})
</script>

<template>
  <div
    ref="rootRef"
    class="elx-side-toolbar"
    :class="[
      `is-side-${side}`,
      {
        'is-centered': centered,
        'is-collapsed': !expanded,
        'is-dragging': dragging,
        'is-float': !!pos,
      },
    ]"
    :style="rootStyle"
    role="toolbar"
    :aria-orientation="side === 'left' || side === 'right' ? 'vertical' : undefined"
    v-bind="$attrs"
    @mouseenter="onRootEnter"
    @mouseleave="onRootLeave"
  >
    <div class="elx-side-toolbar__panel">
      <div
        v-if="draggable"
        ref="gripRef"
        class="elx-side-toolbar__grip"
        title="拖动调整位置"
        @pointerdown.prevent="onGripPointerDown"
        @pointermove="onGripPointerMove"
        @pointerup="onGripPointerUp"
        @pointercancel="onGripPointerUp"
      >
        <svg viewBox="0 0 16 10" aria-hidden="true">
          <circle cx="3" cy="2.5" r="1.4" />
          <circle cx="8" cy="2.5" r="1.4" />
          <circle cx="13" cy="2.5" r="1.4" />
          <circle cx="3" cy="7.5" r="1.4" />
          <circle cx="8" cy="7.5" r="1.4" />
          <circle cx="13" cy="7.5" r="1.4" />
        </svg>
      </div>
      <div class="elx-side-toolbar__body">
        <slot />
      </div>
    </div>

    <button
      v-if="autoHide"
      class="elx-side-toolbar__handle"
      type="button"
      :aria-expanded="expanded"
      :aria-label="expanded ? '收起工具栏' : '展开工具栏'"
      @click="onHandleClick"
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
        <path v-if="(side === 'right') === expanded" d="m9 6 6 6-6 6" />
        <path v-else d="m15 6-6 6 6 6" />
      </svg>
    </button>
  </div>
</template>
