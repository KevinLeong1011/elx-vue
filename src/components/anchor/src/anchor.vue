<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useAnchor } from './use-anchor'
import type { AnchorLink } from './types'

defineOptions({
  name: 'ElxAnchor',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 命名空间，对应 v-anchor 的指令参数 */
    ns?: string
    /** 滚动容器（元素或选择器）；不传则自动探测最近的可滚动祖先 */
    container?: HTMLElement | string
    /** 吸顶修正：容器顶部被固定头部遮挡的高度，单位 px */
    offset?: number
    /** 受控激活项（v-model:active），不传时由内部 scroll-spy 驱动 */
    active?: string
  }>(),
  {
    ns: '',
    container: undefined,
    offset: 0,
    active: undefined,
  },
)

const emit = defineEmits<{
  /** 激活锚点变化（点击与滚动监听均会触发） */
  (e: 'change', key: string): void
  /** v-model:active 写回 */
  (e: 'update:active', key: string): void
}>()

const {
  links,
  active: innerActive,
  scrollTo,
} = useAnchor({
  ns: computed(() => props.ns || undefined),
  container: computed(() => props.container),
  offset: computed(() => props.offset),
})

const current = computed(() => props.active ?? innerActive.value)

watch(innerActive, (key) => emit('update:active', key))
watch(current, (key) => emit('change', key))

/* ---------- 滑动指示条 ---------- */

interface MarkerState {
  top: number
  height: number
  visible: boolean
}

const marker = ref<MarkerState>({ top: 0, height: 0, visible: false })
const itemEls = new Map<string, HTMLElement>()

function setItemRef(key: string) {
  return (el: unknown) => {
    if (el instanceof HTMLElement) itemEls.set(key, el)
    else itemEls.delete(key)
  }
}

/** 指示条对齐当前激活项；列表或激活态变化后重新量取 */
async function measure(): Promise<void> {
  await nextTick()
  const el = itemEls.get(current.value)
  if (!el) {
    marker.value = { ...marker.value, visible: false }
    return
  }
  marker.value = { top: el.offsetTop, height: el.offsetHeight, visible: true }
}

watch([current, links], measure, { flush: 'post', immediate: true })

function onItemClick(link: AnchorLink): void {
  scrollTo(link.key)
}
</script>

<template>
  <nav class="elx-anchor" aria-label="锚点导航">
    <span
      v-show="marker.visible"
      class="elx-anchor__marker"
      :style="{ top: marker.top + 'px', height: marker.height + 'px' }"
    />
    <button
      v-for="link in links"
      :key="link.key"
      :ref="setItemRef(link.key)"
      class="elx-anchor__item"
      :class="{
        'is-active': link.key === current,
        'is-level-2': link.level === 2,
      }"
      type="button"
      :aria-current="link.key === current ? 'true' : undefined"
      @click="onItemClick(link)"
    >
      <slot name="item" :link="link">{{ link.title }}</slot>
    </button>
  </nav>
</template>
