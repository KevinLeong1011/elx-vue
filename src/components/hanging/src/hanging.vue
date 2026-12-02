<script setup lang="ts">
import { computed } from 'vue'

defineOptions({
  name: 'ElxHanging',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 图钉针尖到容器上边框的垂直距离（px），即吊绳长度 */
    offset?: number
    /** 绳结 attachment 点相对中线的横向偏移（占容器宽度百分比），挂点位于上边框 50%±spread 处 */
    spread?: number
    /** 摆动幅度（度） */
    amplitude?: number
    /** 动画循环时长（秒），仅 animated 为 true 时生效 */
    duration?: number
    /** 是否运行摆动动画（关闭后为静态悬挂） */
    animated?: boolean
    /** 图钉颜色，缺省跟随 EP 主题 danger 色 */
    pinColor?: string
  }>(),
  {
    offset: 36,
    spread: 30,
    amplitude: 1.5,
    duration: 3,
    animated: true,
    pinColor: '',
  },
)

defineSlots<{
  default?: () => unknown
}>()

const rootClass = computed(() => ({
  'is-static': !props.animated,
}))

const rootStyle = computed(() => ({
  '--elx-hg-offset': `${props.offset}px`,
  '--elx-hg-duration': `${props.duration}s`,
  '--elx-hg-amplitude': `${props.amplitude}deg`,
  ...(props.pinColor ? { '--elx-hg-pin-color': props.pinColor } : {}),
}))

/** 两条绳在容器上边框的挂点 x 坐标（viewBox 百分比坐标，钳制避免越过边缘） */
const attachLeft = computed(() => Math.min(Math.max(50 - props.spread, 4), 46))
const attachRight = computed(() => Math.min(Math.max(50 + props.spread, 54), 96))
</script>

<template>
  <div class="elx-hanging" :class="rootClass" :style="rootStyle" v-bind="$attrs">
    <!-- 图钉：固定在顶部中线，不参与摆动 -->
    <span class="elx-hanging__pin" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <path
          d="M12 13.5v8"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          fill="none"
        />
        <circle cx="12" cy="9" r="6.2" fill="currentColor" />
        <circle cx="10" cy="7" r="1.8" fill="var(--el-color-white, #fff)" opacity="0.45" />
      </svg>
    </span>

    <!-- 摆动组：以图钉针尖为支点，绳索与容器一起轻微钟摆 -->
    <div class="elx-hanging__swing">
      <svg
        class="elx-hanging__strings"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <line x1="50" y1="0" :x2="attachLeft" y2="100" vector-effect="non-scaling-stroke" />
        <line x1="50" y1="0" :x2="attachRight" y2="100" vector-effect="non-scaling-stroke" />
      </svg>

      <div class="elx-hanging__body">
        <slot />
      </div>
    </div>
  </div>
</template>
