<script setup lang="ts">
import { computed } from 'vue'
import { applyPipe } from './pipes'
import type { PipeInput } from './types'

defineOptions({
  name: 'ElxPipe',
})

const props = defineProps<{
  /** 原始值 */
  value?: any
  /** 管道：注册名 / `name:arg | name` 表达式 / 转换函数 / 管道链数组 */
  pipe?: PipeInput
}>()

defineSlots<{
  /** 自定义渲染，value 为管道输出，raw 为原始值 */
  default(props: { value: any; raw: any }): any
}>()

const result = computed(() => applyPipe(props.value, props.pipe))

const text = computed(() => {
  const output = result.value
  if (output == null) return ''
  return typeof output === 'object' ? JSON.stringify(output) : String(output)
})
</script>

<template>
  <span class="elx-pipe">
    <slot :value="result" :raw="value">{{ text }}</slot>
  </span>
</template>
