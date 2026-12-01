<!-- 表单字段项薄壳：外层 ElxGridItem 负责跨列，内层 ElFormItem 保持 EP 原生行为 -->
<template>
  <ElxGridItem
    v-if="gridEnabled"
    :col-span="colSpan"
    :row-span="rowSpan"
    :col-start="colStart"
    :row-start="rowStart"
    :sm="sm"
    :md="md"
    :lg="lg"
  >
    <ElFormItem v-bind="$attrs">
      <template v-for="(_, name) in $slots" #[name]="slotProps">
        <slot :name="name" v-bind="(slotProps as any)" />
      </template>
    </ElFormItem>
  </ElxGridItem>
  <ElFormItem v-else v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="(slotProps as any)" />
    </template>
  </ElFormItem>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElFormItem } from 'element-plus'
import { ElxGridItem } from '../../grid'

defineOptions({
  name: 'ElxFormItem',
  inheritAttrs: false,
})

defineSlots<{
  /** 默认字段控件区 */
  default?(props: Record<string, any>): any
  /** 自定义 label 内容 */
  label?(props: { label: string; id: string }): any
  /** 自定义错误提示区 */
  error?(props: { error: string }): any
  /** 其余插槽一律透传 ElFormItem */
  [name: string]: ((props: any) => any) | undefined
}>()

const props = defineProps<{
  /** 网格布局下占几列，默认 1 */
  colSpan?: number
  /** 网格布局下占几行 */
  rowSpan?: number
  /** 网格布局下起始列（1 基） */
  colStart?: number
  /** 网格布局下起始行（1 基） */
  rowStart?: number
  /** ≥768px 时覆盖 colSpan */
  sm?: number
  /** ≥992px 时覆盖 colSpan */
  md?: number
  /** ≥1200px 时覆盖 colSpan */
  lg?: number
}>()

// 未处于 ElxGrid 内或未声明任何跨列意图时退化为纯 ElFormItem，
// 避免在没有 grid 上下文的情况下给字段项套一层无意义的 grid-item
const gridEnabled = computed(
  () =>
    props.colSpan != null ||
    props.rowSpan != null ||
    props.colStart != null ||
    props.rowStart != null ||
    props.sm != null ||
    props.md != null ||
    props.lg != null,
)
</script>
