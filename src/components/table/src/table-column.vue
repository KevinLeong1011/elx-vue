<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { ElTableColumn } from 'element-plus'
import { applyPipe } from '../../pipe/src/pipes'
import type { PipeInput } from '../../pipe/src/types'
import { get } from '../../../utils'

// 内部 name 必须保持 ElTableColumn：ElTable 依据组件 name 识别并挂载嵌套列，
// 对外注册名由 withInstall 第二参数指定为 ElxTableColumn
defineOptions({
  name: 'ElTableColumn',
  inheritAttrs: false,
})

const props = defineProps<{
  /** 管道：注册名 / `name:arg | name` 表达式 / 转换函数 / 管道链数组，作用于 prop 路径取到的单元格值 */
  pipe?: PipeInput
}>()

defineSlots<{
  /** 自定义单元格内容；设置 pipe 时额外提供 value（管道输出）与 raw（原始值） */
  default?(props: { row: any; column: any; $index: number; value?: any; raw?: any }): any
  /** 自定义表头 */
  header?(props: { column: any; $index: number }): any
  /** 自定义筛选图标 */
  'filter-icon'?(props: { filterOpened: boolean }): any
  /** 展开行内容（type="expand"） */
  expand?(props: { row: any; $index: number }): any
  /** 其余插槽原样透传 ElTableColumn */
  [name: string]: ((props: any) => any) | undefined
}>()

const attrs = useAttrs()

const hasPipe = computed(() => props.pipe != null && props.pipe !== '')

/** 单元格原始值：按 prop / property 路径从行数据取值 */
function cellRaw(scope?: { row?: any }): any {
  const path = (attrs.prop ?? attrs.property) as string | undefined
  return path ? get(scope?.row, path) : undefined
}

/** 管道输出文本，与 ElxPipe 默认渲染一致（对象 JSON 序列化、null 渲染空串） */
function pipeText(scope?: { row?: any }): string {
  const output = applyPipe(cellRaw(scope), props.pipe)
  if (output == null) return ''
  return typeof output === 'object' ? JSON.stringify(output) : String(output)
}

/** 设置 pipe 时为 default 插槽参数补充 value / raw，其余插槽原样透传 */
function slotScope(name: string | number, scope?: Record<string, any>) {
  if (name !== 'default' || !hasPipe.value || !scope) return scope ?? {}
  const raw = cellRaw(scope)
  return { ...scope, raw, value: applyPipe(raw, props.pipe) }
}
</script>

<template>
  <ElTableColumn v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="scope">
      <slot :name="name" v-bind="slotScope(name, scope)" />
    </template>
    <template v-if="hasPipe && !$slots.default" #default="scope">
      {{ pipeText(scope) }}
    </template>
  </ElTableColumn>
</template>
