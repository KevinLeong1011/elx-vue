<script lang="ts">
/** render-data 插槽提供的分页数据 */
export interface ElxPaginationData {
  /** 当前页码 */
  currentPage: number
  /** 每页条数 */
  pageSize: number
  /** 总条数 */
  total?: number
  /** 总页数 */
  pageCount?: number
  /** 当前页起始条目的序号（从 1 开始） */
  start: number
  /** 当前页结束条目的序号 */
  end: number
}

/** 分页形态预设，决定默认 layout（显式传入 layout 时以 layout 为准） */
export type ElxPaginationType = 'simple' | 'standard' | 'full'

/** 各形态预设对应的 ElPagination layout */
export const PAGINATION_TYPE_LAYOUTS: Record<ElxPaginationType, string> = {
  /** 仅页码切换：prev / pager / next */
  simple: 'slot, ->, prev, pager, next',
  /** 页码切换 + 跳页：prev / pager / next / jumper */
  standard: 'slot, ->, prev, pager, next, jumper',
  /** 完整功能：total / sizes / prev / pager / next / jumper */
  full: 'slot, ->, total, sizes, prev, pager, next, jumper',
}
</script>

<script setup lang="ts">
import { computed, useAttrs, useSlots } from 'vue'
import type { Slots } from 'vue'
import { ElPagination } from 'element-plus'
import type { Pager } from './use-pager'

defineOptions({
  name: 'ElxPagination',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** usePager 返回的响应式分页对象 */
    pager: Pager
    /** 分页形态预设，决定默认 layout；显式传入 layout 属性时以 layout 为准 */
    type?: ElxPaginationType
  }>(),
  {
    type: 'full',
  },
)

const attrs = useAttrs()
const slots: Slots = useSlots()

/** 透传给 ElPagination 的原版插槽（排除 render-data） */
const paginationSlots = computed<Slots>(() => {
  const { 'render-data': _, ...rest } = slots
  return rest
})

/** 合并默认背景与按 type 推导的 layout（显式 layout 优先）后透传给 ElPagination */
const paginationAttrs = computed<Record<string, any>>(() => {
  const merged: Record<string, any> = { background: true, ...attrs }
  if (merged.layout === undefined) merged.layout = PAGINATION_TYPE_LAYOUTS[props.type]
  return merged
})

// 分页状态全部由 pager 承载，组件内部不再维护状态
// pager 是父级 usePager 返回的响应式对象，回写其字段是本组件的既定契约
/* eslint-disable vue/no-mutating-props */
function onUpdateCurrentPage(value: number) {
  props.pager.currentPage = value
}

function onUpdatePageSize(value: number) {
  props.pager.pageSize = value
}
/* eslint-enable vue/no-mutating-props */

/** 提供给 render-data 插槽的分页数据 */
const paginationData = computed<ElxPaginationData>(() => ({
  currentPage: props.pager.currentPage,
  pageSize: props.pager.pageSize,
  total: props.pager.total,
  pageCount: props.pager.pageCount,
  start: props.pager.start,
  end: props.pager.end,
}))
</script>

<template>
  <div class="elx-pagination">
    <div v-if="$slots['render-data']" class="elx-pagination__data">
      <slot name="render-data" v-bind="paginationData" />
    </div>
    <ElPagination
      v-bind="paginationAttrs"
      :current-page="pager.currentPage"
      :page-size="pager.pageSize"
      :total="pager.total"
      :page-count="pager.total === undefined ? pager.pageCount : undefined"
      @update:current-page="onUpdateCurrentPage"
      @update:page-size="onUpdatePageSize"
    >
      <template v-for="(_, name) in paginationSlots" #[name]="scope">
        <slot :name="name" v-bind="scope ?? {}" />
      </template>
    </ElPagination>
  </div>
</template>
