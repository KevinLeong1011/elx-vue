<!-- 自建图标：name 对应 icons.ts 里登记的 SVG 源，不依赖任何外部图标库 -->
<script lang="ts" setup>
import { computed } from 'vue'
import { fillIcons, strokeIcons, type IconSource } from './icons'

defineOptions({
  name: 'ElxIcon',
})

const props = withDefaults(
  defineProps<{
    /** icons.ts 里登记的图标名 */
    name: string
    /** 图标边长，数字按 px 计；默认 1em，跟着所在位置的字号走 */
    size?: string | number
    /** 图标颜色；默认继承当前文字颜色 */
    color?: string
    /** 线框图标的描边宽度，按图标自身 viewBox 计；填充图标忽略 */
    width?: number
  }>(),
  { size: '1em', width: 1.5 },
)

const isStroke = computed(() => props.name in strokeIcons)
const icon = computed<IconSource | undefined>(
  () =>
    (strokeIcons as Record<string, IconSource>)[props.name] ??
    (fillIcons as Record<string, IconSource>)[props.name],
)

// 边长必须写在 style 上：1em 这类字号单位只有 CSS 认，写进 svg 的 width 属性会被浏览器忽略
const style = computed(() => ({
  width: typeof props.size === 'number' ? `${props.size}px` : props.size,
  height: typeof props.size === 'number' ? `${props.size}px` : props.size,
  color: props.color,
  // 描边宽度设在 svg 上，SVG 的 stroke-width 天然向下继承
  strokeWidth: isStroke.value ? props.width : undefined,
}))

if (!icon.value) console.warn(`[ElxIcon] 未知图标名: ${props.name}`)
</script>

<template>
  <svg
    class="elx-icon"
    :class="isStroke ? 'elx-icon--line' : 'elx-icon--fill'"
    xmlns="http://www.w3.org/2000/svg"
    :viewBox="icon?.viewBox"
    :style="style"
    v-html="icon?.body"
  ></svg>
</template>
