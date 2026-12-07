<script lang="ts">
/** 原样转发的 ElTable 实例方法（签名与 ElTable 一致，行类型放宽为 any） */
export interface TableExpose {
  /** 单选表格中设置某行选中；不传参时清除选中 */
  setCurrentRow(row?: any): void
  /** 返回当前选中的行 */
  getSelectionRows(): any[]
  /** 多选表格中切换某行的选中状态 */
  toggleRowSelection(row: any, selected?: boolean, ignoreSelectable?: boolean): void
  /** 多选表格中清空用户选择 */
  clearSelection(): void
  /** 清空指定 columnKey 的筛选，不传参时清空全部 */
  clearFilter(columnKeys?: string[] | string): void
  /** 多选表格中切换全选 / 取消全选 */
  toggleAllSelection(): void
  /** 展开行或树形表格中切换某行的展开状态 */
  toggleRowExpansion(row: any, expanded?: boolean): void
  /** 清空排序，恢复数据原始顺序 */
  clearSort(): void
  /** 重新布局表格 */
  doLayout(): void
  /** 手动排序表格 */
  sort(prop: string, order: string): void
  /** 懒加载表格中更新 key 的子节点（需设置 rowKey） */
  updateKeyChildren(key: string, data: any[]): void
  /** 滚动到指定坐标 */
  scrollTo(options: ScrollToOptions | number, yCoord?: number): void
  /** 设置横向滚动位置 */
  setScrollLeft(left?: number): void
  /** 设置纵向滚动位置 */
  setScrollTop(top?: number): void
  /** 重置搜索关键词与高级查询条件 */
  resetQuery(): void
}
</script>

<script setup lang="ts">
import {
  computed,
  ref,
  watch,
  watchEffect,
  cloneVNode,
  useSlots,
  useAttrs,
  onBeforeUnmount,
  Fragment,
  Comment,
  Text,
  isVNode,
} from 'vue'
import type { Component, Slots, VNode } from 'vue'
import { ElTable as ElTableRaw, ElTableColumn as ElTableColumnRaw } from 'element-plus'
import { ElxPagination } from '../../pagination'
import type { Pager } from '../../pagination'
import TableToolbar from './table-toolbar.vue'
import { useConfiguredProps } from '../../../config'
import { cloneQuery, createQuery, filterRows } from './query'
import type {
  TableExportColumn,
  TableExportKind,
  TableColumnSetting,
  TableQueryField,
  TableQueryState,
  TableSavedQuery,
} from './types'

// 模板中以通用 Component 引用，避免 EP 内部 lodash 类型渗入声明产物
const ElTable = ElTableRaw as Component
// 自动注入的选择列（绑定了选中 v-model 且未手写 selection 列时启用）
const AutoSelectionColumn = ElTableColumnRaw as Component

defineOptions({
  name: 'ElxTable',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 表格数据：优先作为数据源，表格自行过滤与分页；不传则取 pager.data */
    data?: any[]
    /** 工具栏显隐；缺省时任一工具功能启用或存在 toolbar 插槽即显示 */
    toolbar?: boolean
    /** 搜索框：true 搜索全部字段，字符串数组指定字段 */
    showSearch?: boolean | string[]
    /** 是否启用列配置（显隐 / 拖拽排序 / 固定） */
    columnConfig?: boolean
    /** 查询参数，支持 v-model；本地按 keyword / logic / `字段__操作符` 过滤 */
    query?: TableQueryState
    /** 保存的查询列表，支持 v-model；传入即显示查询收藏入口 */
    savedQueries?: TableSavedQuery[]
    /** 分页对象（usePager 返回），传入即自动渲染 ElxPagination；自持 data 时接管翻页，否则承接查询与 total */
    pager?: Pager
    /** 透传给 ElPagination 的属性（layout / background / page-sizes 等） */
    paginationProps?: Record<string, any>
    /** 当前选中行的 key 数组，支持 v-model:selectedKeys */
    selectedKeys?: (string | number)[]
    /** 当前选中的行对象数组，支持 v-model:selectedRows；绑定后优先驱动选中态 */
    selectedRows?: any[]
    /** 上传入口：工具栏显示上传按钮，点击弹出含模板下载的对话框 */
    uploadable?: boolean
    /** 模板下载地址；不传则点击模板下载时抛出 download-template 事件 */
    templateUrl?: string
    /** 导出入口与方式：true / 'frontend' 导出当前页 CSV，'backend' 抛事件交后端全量导出 */
    exportable?: boolean | TableExportKind
    /** 前端导出的文件名 */
    exportFileName?: string
    /** 表格整体宽度，原样作为容器 width 样式（支持 '100%'、'600px'、'calc(100% - 120px)' 等） */
    width?: string
  }>(),
  {
    data: undefined,
    toolbar: undefined,
    // 以下默认值挪到了 src/config/defaults.ts：保持 undefined，全局默认值才能覆盖
    showSearch: true,
    columnConfig: undefined,
    query: undefined,
    savedQueries: undefined,
    pager: undefined,
    paginationProps: undefined,
    selectedKeys: undefined,
    selectedRows: undefined,
    uploadable: undefined,
    templateUrl: undefined,
    exportable: undefined,
    exportFileName: undefined,
    width: undefined,
  },
)

/** 可全局配置的 prop：显式传值 > provideConfig 下发的默认值 > 内置默认值 */
const cfg = useConfiguredProps('table', props, [
  'toolbar',
  'showSearch',
  'columnConfig',
  'uploadable',
  'templateUrl',
  'exportable',
  'exportFileName',
  'paginationProps',
])

const emit = defineEmits<{
  (e: 'update:query', query: TableQueryState): void
  (e: 'update:savedQueries', queries: TableSavedQuery[]): void
  /** 查询参数变化（300ms 防抖），服务端模式下据此请求数据 */
  (e: 'query', query: TableQueryState): void
  /** 列配置变化（显隐 / 排序 / 固定） */
  (e: 'column-change', columns: TableColumnSetting[]): void
  (e: 'update:selectedKeys', keys: (string | number)[]): void
  (e: 'update:selectedRows', rows: any[]): void
  /** 选中行变化 */
  (e: 'selection-change', rows: any[]): void
  /** 上传对话框内点击模板下载（未提供 template-url 时） */
  (e: 'download-template'): void
  /** 上传对话框确认：抛出选中文件与 close，上传成功后调 close 收起对话框 */
  (e: 'upload', files: File[], close: () => void): void
  /** 后端导出：携带查询参数，由业务请求并下载 */
  (e: 'export', payload: { kind: 'backend'; query: TableQueryState }): void
}>()

const slots: Slots = useSlots()

defineSlots<{
  /** 列定义（ElxTableColumn / ElTableColumn） */
  default?(): any
  /** 追加在最后一行之后的内容 */
  append?(): any
  /** 空数据时的内容 */
  empty?(): any
  /** 工具栏左侧区域：快捷查询组件（下拉 / 日期区间等）直接摆在这里，经 setQuery 写回 */
  toolbar?(props: { query: TableQueryState; setQuery: (query: TableQueryState) => void }): any
  /** 工具栏右侧快捷查询插槽（位于搜索框之前） */
  'quick-query'?(): any
  /** 高级查询弹窗内容：表单完全自定义，经 setQuery 写回查询参数，close 关闭弹窗 */
  'advanced-query'?(props: {
    query: TableQueryState
    fields: TableQueryField[]
    setQuery: (query: TableQueryState) => void
    close: () => void
  }): any
  /** 分页器 render-data 插槽透传 */
  'pagination-data'?(props: any): any
  /** 上传弹窗内容：不传则用内置的拖拽文件选择区 */
  upload?(props: { close: () => void }): any
  /** 其余插槽原样透传 ElTable */
  [name: string]: ((props: any) => any) | undefined
}>()

// ---------- 整体宽度 ----------

/** width 原样作为容器宽度样式；未传则不覆盖默认宽度 */
const rootStyle = computed(() => (props.width ? { width: props.width } : undefined))

// ---------- 查询参数 ----------

const innerQuery = ref<TableQueryState>(props.query ? cloneQuery(props.query) : createQuery())

watch(
  () => props.query,
  (query) => {
    if (query) innerQuery.value = cloneQuery(query)
  },
  { deep: true },
)

let queryTimer: ReturnType<typeof setTimeout> | undefined

/** 上一次随查询写入 pager.params 的键，query 为整体快照语义，旧键需先删除避免残留 */
let syncedQueryKeys: string[] = []

/** 数据由 pager 供给时：查询变化直接联动 pager 取数，无需业务手写 @query 监听 */
function syncQueryToPager() {
  const pager = props.pager
  if (!pager) return
  const query = innerQuery.value
  // pager 是调用方传入的响应式对象，回写其字段是本组件与 usePager 的既定契约
  for (const key of syncedQueryKeys) {
    if (!(key in query)) delete pager.params[key]
  }
  Object.assign(pager.params, query)
  syncedQueryKeys = Object.keys(query)
  void pager.search()
}

function onQueryChange(query: TableQueryState) {
  innerQuery.value = query
  emit('update:query', query)
  clearTimeout(queryTimer)
  queryTimer = setTimeout(() => {
    emit('query', cloneQuery(innerQuery.value))
    const pager = props.pager
    if (!pager) return
    // 自持数据：只需回到第 1 页；数据由 pager 供给：把查询条件交给 pager 重新取数
    if (ownData.value) pager.currentPage = 1
    else syncQueryToPager()
  }, 300)
}

function resetQuery() {
  onQueryChange(createQuery())
}

// ---------- 列提取与配置 ----------

interface ExtractedColumn {
  key: string
  label: string
  vnode: VNode
}

/** 展开 Fragment 并过滤注释与空白文本 */
function flattenNodes(nodes: unknown[]): VNode[] {
  const result: VNode[] = []
  for (const node of nodes) {
    if (!isVNode(node)) continue
    if (node.type === Fragment && Array.isArray(node.children)) {
      result.push(...flattenNodes(node.children))
    } else if (
      node.type !== Comment &&
      !(node.type === Text && typeof node.children === 'string' && !node.children.trim())
    ) {
      result.push(node)
    }
  }
  return result
}

/** EP 原版与 Elx 包装的列组件 name 均为 ElTableColumn */
function isColumnVNode(node: VNode): boolean {
  return (node.type as { name?: string })?.name === 'ElTableColumn'
}

/** 从默认插槽提取顶层列定义（分组列视为整体） */
function extractColumns(): ExtractedColumn[] {
  const nodes = flattenNodes(slots.default?.() ?? [])
  const used = new Set<string>()
  const result: ExtractedColumn[] = []
  nodes.forEach((node, index) => {
    if (!isColumnVNode(node)) return
    const columnProps = (node.props ?? {}) as Record<string, any>
    let key = String(
      node.key ??
        columnProps.prop ??
        columnProps.property ??
        columnProps.columnKey ??
        (columnProps.type ? `type:${columnProps.type}` : (columnProps.label ?? `col:${index}`)),
    )
    while (used.has(key)) key = `${key}~`
    used.add(key)
    result.push({
      key,
      label: String(columnProps.label ?? columnProps.prop ?? columnProps.property ?? key),
      vnode: node,
    })
  })
  return result
}

/**  vnode.props.fixed 的初始值规整为配置项固定位置 */
function initialFixed(vnode: VNode): TableColumnSetting['fixed'] {
  const fixed = (vnode.props as Record<string, any> | null)?.fixed
  return fixed === 'left' || fixed === 'right' ? fixed : fixed === true ? 'left' : false
}

const columnSettings = ref<TableColumnSetting[]>([])
/** 配置变更纪元：并入 vnode key 强制列按新顺序重建，保证 EP 列序与 DOM 一致 */
const columnEpoch = ref(0)

/** 列增减时 reconcile 配置：保留已有顺序与设置，新列追加末尾 */
watchEffect(() => {
  const extracted = extractColumns()
  const prev = columnSettings.value
  const prevMap = new Map(prev.map((item) => [item.key, item]))
  const nextMap = new Map(extracted.map((column) => [column.key, column]))
  const ordered: TableColumnSetting[] = []
  for (const item of prev) {
    const column = nextMap.get(item.key)
    if (column) ordered.push({ ...item, label: column.label })
  }
  for (const column of extracted) {
    if (!prevMap.has(column.key)) {
      ordered.push({
        key: column.key,
        label: column.label,
        visible: true,
        fixed: initialFixed(column.vnode),
      })
    }
  }
  const signature = (list: TableColumnSetting[]) =>
    list.map((item) => `${item.key}:${item.label}`).join('|')
  if (signature(ordered) !== signature(prev)) columnSettings.value = ordered
})

function onColumnsChange(columns: TableColumnSetting[]) {
  columnSettings.value = columns
  columnEpoch.value++
  emit('column-change', columns)
}

/** 列变更动画：epoch 重挂会瞬时重建列，以短暂淡入上浮柔化跳变 */
const columnAnimating = ref(false)
let columnAnimTimer: ReturnType<typeof setTimeout> | undefined
watch(columnEpoch, () => {
  columnAnimating.value = true
  clearTimeout(columnAnimTimer)
  columnAnimTimer = setTimeout(() => (columnAnimating.value = false), 320)
})
onBeforeUnmount(() => {
  clearTimeout(columnAnimTimer)
  clearTimeout(queryTimer)
})

function onResetColumns() {
  columnSettings.value = extractColumns().map((column) => ({
    key: column.key,
    label: column.label,
    visible: true,
    fixed: initialFixed(column.vnode),
  }))
  columnEpoch.value++
  emit('column-change', columnSettings.value)
}

/** 渲染 vnode 的函数式包装（不产生额外 DOM 与组件实例） */
const ColumnNode = (p: { node: VNode }) => p.node

/** 按配置顺序输出可见列，克隆 vnode 覆盖 fixed 与 key */
function renderColumns(): VNode[] {
  const byKey = new Map(extractColumns().map((column) => [column.key, column]))
  const result: VNode[] = []
  for (const setting of columnSettings.value) {
    if (!setting.visible) continue
    const column = byKey.get(setting.key)
    if (!column) continue
    const cloned = cloneVNode(column.vnode, {
      fixed: setting.fixed === false ? undefined : setting.fixed,
    })
    cloned.key = `${setting.key}~${columnEpoch.value}`
    result.push(cloned)
  }
  return result
}

// ---------- 查询字段与过滤 ----------

/** 叶子列字段：额外记录所属顶层列的配置键，供导出按列显隐与顺序取舍 */
interface LeafColumn extends TableExportColumn {
  owner: string
}

/** 递归收集叶子列的 prop / label / pipe（分组列展开） */
function collectLeafColumns(nodes: VNode[], owner: string, out: LeafColumn[], seen: Set<string>) {
  for (const node of flattenNodes(nodes)) {
    if (!isColumnVNode(node)) continue
    const columnProps = (node.props ?? {}) as Record<string, any>
    const children = node.children as { default?: (scope: any) => unknown } | null
    const subNodes = children?.default?.({ row: {}, column: {}, $index: -1 })
    const sub = flattenNodes(Array.isArray(subNodes) ? subNodes : [subNodes])
    if (sub.some(isColumnVNode)) {
      collectLeafColumns(sub, owner, out, seen)
      continue
    }
    const prop = columnProps.prop ?? columnProps.property
    if (prop && !seen.has(String(prop))) {
      seen.add(String(prop))
      out.push({
        owner,
        prop: String(prop),
        label: String(columnProps.label ?? prop),
        pipe: columnProps.pipe,
      })
    }
  }
}

const leafColumns = computed<LeafColumn[]>(() => {
  const out: LeafColumn[] = []
  const seen = new Set<string>()
  for (const column of extractColumns()) collectLeafColumns([column.vnode], column.key, out, seen)
  return out
})

const queryFields = computed<TableQueryField[]>(() =>
  leafColumns.value.map(({ prop, label }) => ({ prop, label })),
)

/** 导出列：启用列配置时仅取可见列，并按配置顺序排列 */
const exportColumns = computed<TableExportColumn[]>(() => {
  if (!cfg.value.columnConfig) return leafColumns.value
  const order = new Map(
    columnSettings.value.filter((item) => item.visible).map((item, index) => [item.key, index]),
  )
  return leafColumns.value
    .filter((column) => order.has(column.owner))
    .sort((a, b) => order.get(a.owner)! - order.get(b.owner)!)
})

const searchFields = computed(() =>
  Array.isArray(cfg.value.showSearch)
    ? cfg.value.showSearch
    : queryFields.value.map((field) => field.prop),
)

/** 数据源：优先 props.data，未传时取 pager.data */
const sourceData = computed(() => props.data ?? props.pager?.data ?? [])

/**
 * 表格是否自持数据：传了 data 且 data 不是 pager.data 本身
 * 自持时过滤与翻页都是表格自己的事；否则数据与 total 均由 pager 供给，照单展示
 */
const ownData = computed(() => props.data !== undefined && props.data !== props.pager?.data)

const filteredData = computed(() =>
  ownData.value
    ? filterRows(sourceData.value, innerQuery.value, searchFields.value)
    : sourceData.value,
)

// ---------- 本地分页 ----------

/** 自持数据且传了 pager 时，分页由表格接管 */
const tableManagedPaging = computed(() => !!props.pager && ownData.value)

/** 接管模式下按当前页切片 filteredData */
const pagedData = computed(() => {
  const pager = props.pager
  if (!pager) return filteredData.value
  const offset = Math.max(0, Math.floor(pager.offset))
  return filteredData.value.slice(offset, offset + Math.max(1, pager.pageSize))
})

/** 接管模式下把过滤后条数同步给 pager；total 大于当前页条数即是还有下一页 */
watchEffect(() => {
  const pager = props.pager
  if (!pager || !tableManagedPaging.value) return
  // 同上：回写 pager.total 是表格接管分页的既定契约
  pager.total = filteredData.value.length
})

/** 传给 ElTable 的渲染数据 */
const displayData = computed(() =>
  tableManagedPaging.value ? pagedData.value : filteredData.value,
)

// ---------- 工具栏与插槽 ----------

const showToolbar = computed<boolean>(
  () =>
    cfg.value.toolbar ??
    (!!cfg.value.showSearch ||
      cfg.value.columnConfig ||
      cfg.value.uploadable ||
      !!cfg.value.exportable ||
      props.savedQueries !== undefined ||
      !!slots.toolbar ||
      !!slots['quick-query'] ||
      !!slots['advanced-query']),
)

/** 透传给 ElTable 的插槽（排除工具栏、分页与 default 插槽；default 统一走受控渲染） */
const tableSlots = computed(() => {
  const rest: Record<string, any> = {}
  for (const name of Object.keys(slots)) {
    if (
      name === 'default' ||
      name === 'toolbar' ||
      name === 'quick-query' ||
      name === 'advanced-query' ||
      name === 'upload' ||
      name === 'pagination-data'
    )
      continue
    rest[name] = slots[name]
  }
  return rest
})

/** 绑定了 selectedKeys / selectedRows 且用户未手写 selection 列时，自动注入选择列 */
const autoSelectionColumn = computed(() => {
  if (props.selectedKeys === undefined && props.selectedRows === undefined) return false
  const nodes = flattenNodes(slots.default?.() ?? [])
  return !nodes.some(
    (node) =>
      isColumnVNode(node) && (node.props as Record<string, any> | null)?.type === 'selection',
  )
})

// ---------- 选中行 v-model ----------

const attrs = useAttrs()

/** 标记内部正在同步选中态，避免 watch 回环 */
let syncingSelection = false

/** 从 row 中取 key，兼容 row-key 为字符串或函数的情况 */
function getRowKey(row: any): string | number | undefined {
  const rowKey = (attrs as Record<string, any>)['row-key']
  if (!rowKey) return undefined
  if (typeof rowKey === 'function') return rowKey(row)
  return row[rowKey]
}

function onTableSelectionChange(rows: any[]) {
  if (syncingSelection) return
  emit(
    'update:selectedKeys',
    rows.map(getRowKey).filter((k): k is string | number => k !== undefined),
  )
  emit('update:selectedRows', rows)
  emit('selection-change', rows)
}

/** 外部 selectedKeys / selectedRows 变化时同步到 ElTable */
watch(
  () => [props.selectedKeys, props.selectedRows] as const,
  () => {
    const table = tableRef.value as any
    if (!table) return
    syncingSelection = true
    table.clearSelection()
    // selectedRows 绑定后优先以其驱动
    const targetRows =
      props.selectedRows ??
      (props.selectedKeys
        ? (props.data ?? []).filter((row) => props.selectedKeys!.includes(getRowKey(row)!))
        : undefined)
    if (targetRows) {
      targetRows.forEach((row: any) => table.toggleRowSelection(row, true))
    }
    syncingSelection = false
  },
  { deep: true },
)

// ---------- 实例方法转发 ----------

const tableRef = ref<TableExpose>()

// 原样转发 ElTable 实例方法（clearSelection / toggleRowSelection / scrollTo 等）
defineExpose(
  new Proxy({} as TableExpose, {
    get: (_, key) => (key === 'resetQuery' ? resetQuery : (tableRef.value as any)?.[key]),
    has: (_, key) => key === 'resetQuery' || (tableRef.value ? key in tableRef.value : false),
  }),
)
</script>

<template>
  <div
    class="elx-table"
    :class="{ 'has-toolbar': showToolbar, 'is-column-animating': columnAnimating }"
    :style="rootStyle"
  >
    <TableToolbar
      v-if="showToolbar"
      :query="innerQuery"
      :fields="queryFields"
      :columns="columnSettings"
      :data="displayData"
      :export-columns="exportColumns"
      :show-search="cfg.showSearch"
      :column-config="cfg.columnConfig"
      :saved-queries="savedQueries"
      :uploadable="cfg.uploadable"
      :template-url="cfg.templateUrl"
      :exportable="cfg.exportable"
      :export-file-name="cfg.exportFileName"
      @update:query="onQueryChange"
      @update:saved-queries="emit('update:savedQueries', $event)"
      @update:columns="onColumnsChange"
      @reset-columns="onResetColumns"
      @download-template="emit('download-template')"
      @upload="(files: File[], close: () => void) => emit('upload', files, close)"
      @export="emit('export', $event)"
    >
      <template #toolbar="{ query, setQuery }">
        <slot name="toolbar" :query="query" :set-query="setQuery" />
      </template>
      <template v-if="$slots['quick-query']" #quick-query>
        <slot name="quick-query" />
      </template>
      <template #advanced-query="{ query, fields, setQuery, close }">
        <slot
          name="advanced-query"
          :query="query"
          :fields="fields"
          :set-query="setQuery"
          :close="close"
        />
      </template>
      <template v-if="$slots.upload" #upload="{ close }">
        <slot name="upload" :close="close" />
      </template>
    </TableToolbar>
    <ElTable
      ref="tableRef"
      :data="displayData"
      v-bind="$attrs"
      @selection-change="onTableSelectionChange"
    >
      <template v-for="(_, name) in tableSlots" #[name]="scope">
        <slot :name="name" v-bind="scope ?? {}" />
      </template>
      <template #default>
        <AutoSelectionColumn v-if="autoSelectionColumn" type="selection" />
        <template v-if="cfg.columnConfig">
          <ColumnNode v-for="node in renderColumns()" :key="node.key" :node="node" />
        </template>
        <slot v-else name="default" />
      </template>
    </ElTable>
    <ElxPagination v-if="pager" :pager="pager" v-bind="cfg.paginationProps">
      <template v-if="$slots['pagination-data']" #render-data="scope">
        <slot name="pagination-data" v-bind="scope" />
      </template>
    </ElxPagination>
  </div>
</template>
