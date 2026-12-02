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
</script>

<script setup lang="ts">
import { computed, useSlots } from 'vue'
import type { Slots } from 'vue'
import { ElPagination } from 'element-plus'
import type { Pager } from './use-pager'

defineOptions({
  name: 'ElxPagination',
  inheritAttrs: false,
})

const props = defineProps<{
  /** usePager 返回的响应式分页对象 */
  pager: Pager
}>()

const slots: Slots = useSlots()

/** 透传给 ElPagination 的原版插槽（排除 render-data） */
const paginationSlots = computed<Slots>(() => {
  const { 'render-data': _, ...rest } = slots
  return rest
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
    <ElPagination
      v-bind="$attrs"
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
    <div v-if="$slots['render-data']" class="elx-pagination__data">
      <slot name="render-data" v-bind="paginationData" />
    </div>
  </div>
</template>
