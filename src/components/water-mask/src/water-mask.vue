<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue'
import type { WaterMaskVariant } from './types'

defineOptions({
  name: 'ElxWaterMask',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 蒙层效果：'frost' 磨砂玻璃，'flow' 光影流动，'ripple' 液态扭曲 */
    variant?: WaterMaskVariant
    /** 是否显示蒙层，false 时平滑淡出 */
    active?: boolean
    /** 效果强度（蒙层整体不透明度 0~1） */
    opacity?: number
    /** backdrop 模糊半径（px），三种效果通用 */
    blur?: number
    /** 动画循环时长（秒），仅 animated 为 true 时生效 */
    duration?: number
    /** 液态扭曲湍流强度（控制 feTurbulence 八度），仅 ripple 生效 */
    scale?: number
    /** 是否运行动画（关闭后为静态蒙层） */
    animated?: boolean
    /** 为 true 时蒙层拦截指针事件，内容不可交互 */
    block?: boolean
  }>(),
  {
    variant: 'frost',
    active: true,
    opacity: 1,
    blur: 8,
    duration: 6,
    scale: 14,
    animated: true,
    block: false,
  },
)

defineSlots<{
  default?: () => unknown
}>()

const uid = getCurrentInstance()!.uid
const filterId = `elx-wm-ripple-${uid}`

const rootClass = computed(() => [
  `is-${props.variant}`,
  {
    'is-active': props.active,
    'is-static': !props.animated,
    'is-block': props.block,
  },
])

const rootStyle = computed(() => ({
  '--elx-wm-opacity': String(props.opacity),
  '--elx-wm-blur': `${props.blur}px`,
  '--elx-wm-duration': `${props.duration}s`,
}))
</script>

<template>
  <div class="elx-water-mask" :class="rootClass" :style="rootStyle" v-bind="$attrs">
    <slot />

    <!-- 模糊/着色底层：三种效果共用 -->
    <div class="elx-water-mask__overlay" />

    <!-- ripple：自带 animated feTurbulence 的水面纹理层，叠在模糊层之上 -->
    <svg
      v-if="variant === 'ripple'"
      class="elx-water-mask__surface"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="none"
    >
      <defs>
        <filter :id="filterId" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            base-frequency="0.012 0.02"
            :num-octaves="scale > 12 ? 4 : 3"
            seed="3"
          >
            <animate
              v-if="animated"
              attributeName="baseFrequency"
              :dur="`${duration}s`"
              values="0.012 0.02;0.02 0.012;0.012 0.02"
              repeat-count="indefinite"
            />
          </feTurbulence>
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.55 0 0 0 0 0.78 0 0 0 0 1 0.6 0.6 0.6 0 -0.35"
          />
        </filter>
      </defs>
      <rect width="100%" height="100%" :filter="`url(#${filterId})`" />
    </svg>
  </div>
</template>
