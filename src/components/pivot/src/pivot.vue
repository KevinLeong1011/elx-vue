<script lang="ts" setup>
import { ElButton, ElIcon, ElTableV2 } from 'element-plus'
import { computed, h, onBeforeUnmount, onMounted, ref } from 'vue'
import type { PivotField, PivotNode, PivotRow } from './types'

defineOptions({
  name: 'ElxPivot',
})

const props = withDefaults(
  defineProps<{
    /** 统计结果行 */
    data?: PivotRow[]
    /** 分组字段，数组顺序即层级顺序 */
    groupFields?: string[]
    /** 字段名 → 展示描述 */
    fieldSchema?: Record<string, PivotField>
    /** 分组字段名 → 字体颜色，染整行（操作列除外） */
    colors?: Record<string, string>
    /** 数据字段，叶子取其值，上级节点取子节点合计 */
    valueField: string
    /** 数值小数位 */
    precision?: number
    /** 分组层级之间的连接符，只用于标题列表头 */
    separator?: string
    /** 表格像素高度，v2 虚拟滚动必须有确定高度 */
    height?: number
  }>(),
  {
    data: () => [],
    groupFields: () => [],
    fieldSchema: () => ({}),
    colors: () => ({}),
    precision: 2,
    separator: ' > ',
    height: 460,
  },
)

/** 分组单元格文本，字段自带 formatter 时优先用它 */
function cellText(field: string, row: PivotRow): string {
  const schema = props.fieldSchema[field]
  if (schema?.formatter) return schema.formatter(row)
  const value = row[field]
  return value === null || value === undefined || value === '' ? '-' : String(value)
}

const tree = computed<PivotNode[]>(() => {
  const fields = props.groupFields
  const roots: PivotNode[] = []
  if (!fields.length) return roots
  const indexed = new Map<string, PivotNode>()
  for (const row of props.data) {
    let siblings = roots
    // 节点键累积上级取值，避免不同上级下的同名子分组被并成一个节点
    let path = ''
    for (let level = 0; level < fields.length; level++) {
      const segment = cellText(fields[level], row)
      path = path ? `${path}${props.separator}${segment}` : segment
      const id = `${level}:${path}`
      let node = indexed.get(id)
      if (!node) {
        node = {
          id,
          title: segment,
          color: props.colors[fields[level]],
          value: 0,
          children: level < fields.length - 1 ? [] : undefined,
        }
        indexed.set(id, node)
        siblings.push(node)
      }
      node.value += Number(row[props.valueField]) || 0
      siblings = node.children ?? []
    }
  }
  return roots
})

/** 标题列表头：分组字段的展示名按层级顺序连接 */
const groupLabel = computed(() =>
  props.groupFields.map((field) => props.fieldSchema[field]?.label ?? field).join(props.separator),
)
const valueLabel = computed(() => props.fieldSchema[props.valueField]?.label ?? props.valueField)

/** 有子节点的分组行，只有这些行能展开 / 折叠 */
const branchKeys = computed(() => collectBranchKeys(tree.value))
/** 只记被折叠的行：重新取数、换分组字段都不会冲掉用户的折叠偏好 */
const collapsedKeys = ref<string[]>([])
/** v2 只认展开集合，这里从折叠集合反推，同时把已经不存在于行中的 key 丢掉 */
const expandedKeys = computed(() => {
  const collapsed = new Set(collapsedKeys.value)
  return branchKeys.value.filter((key) => !collapsed.has(key))
})

function collectBranchKeys(nodes: PivotNode[]): string[] {
  const keys: string[] = []
  for (const node of nodes) {
    if (node.children?.length) keys.push(node.id, ...collectBranchKeys(node.children))
  }
  return keys
}

/** 本级往下整棵子树的分组行，包含 node 自己 */
function branchKeysOf(node: PivotNode): string[] {
  if (!node.children?.length) return []
  return [node.id, ...node.children.flatMap(branchKeysOf)]
}

/** 列头的全局操作：全展开 = 清空折叠集合，全折叠 = 分支行全进去 */
function setAllExpanded(expanded: boolean) {
  collapsedKeys.value = expanded ? [] : [...branchKeys.value]
}

/** 展开 / 折叠一整个分支；列首箭头只动一层，这里连着下级一起动 */
function setBranchExpanded(node: PivotNode, expanded: boolean) {
  const keys = new Set(collapsedKeys.value)
  for (const key of branchKeysOf(node)) {
    if (expanded) keys.delete(key)
    else keys.add(key)
  }
  collapsedKeys.value = [...keys]
}

/** v2 点箭头只回写展开集合，反推回折叠集合，它才不会在下一次批量操作时被覆盖 */
function onExpandedKeysChange(keys: (string | number | symbol)[]) {
  const expanded = new Set(keys as string[])
  collapsedKeys.value = branchKeys.value.filter((key) => !expanded.has(key))
}

function rowClass({ rowData }: { rowData: PivotNode }) {
  return rowData.children?.length ? 'is-branch' : ''
}

function formatValue(value: number) {
  return value.toFixed(props.precision)
}

/** 双折线箭头图标，内联 SVG 以免组件库引入 @element-plus/icons-vue 依赖 */
function chevronIcon(right: boolean) {
  const points = right
    ? ['5,5 11,12 5,19', '13,5 19,12 13,19']
    : ['19,5 13,12 19,19', '11,5 5,12 11,19']
  return h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: 14,
      height: 14,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    },
    points.map((p) => h('polyline', { points: p })),
  )
}

function opButton(
  label: string,
  onClick: () => void,
  icon?: ReturnType<typeof h>,
  disabled = false,
) {
  return h(
    ElButton,
    { link: true, type: 'primary', disabled, onClick },
    {
      default: () => [
        icon ? h(ElIcon, { size: 14 }, { default: () => icon }) : null,
        h('span', label),
      ],
    },
  )
}

function opGroup(children: ReturnType<typeof h>[]) {
  return h('div', { class: 'elx-pivot__ops' }, children)
}

/** 行色：本级分组字段指定的颜色，分支行没给则兜主题色 */
function tintColor(node: PivotNode) {
  if (node.color) return node.color
  return node.children?.length ? 'var(--el-color-primary)' : undefined
}

/**
 * 颜色要连标题列的缩进和展开箭头一起染，只能落到行单元格上：
 * v2 的 cellProps 会 merge 在单元格内部样式之后，所以不会顶掉定位尺寸
 */
function cellProps({ column, rowData }: { column: any; rowData: PivotNode }) {
  if (column.key === 'ops') return undefined
  const color = tintColor(rowData)
  return color ? { style: { color } } : undefined
}

/** 列定义。v2 的 Column 类型没在包根导出，渲染参数又是宽松的 any，这里不再叠类型 */
const columns = computed<any[]>(() => [
  {
    key: 'title',
    dataKey: 'title',
    title: groupLabel.value,
    width: 240,
    flexGrow: 1,
    cellRenderer: ({ rowData }: { rowData: PivotNode }) => h('span', rowData.title),
  },
  {
    key: 'value',
    dataKey: 'value',
    title: valueLabel.value,
    width: 120,
    align: 'right',
    cellRenderer: ({ rowData }: { rowData: PivotNode }) =>
      h('span', { style: { fontWeight: 600 } }, formatValue(rowData.value)),
  },
  {
    key: 'ops',
    title: '',
    width: 190,
    align: 'center',
    headerCellRenderer: () =>
      opGroup([
        opButton(
          '全部展开',
          () => setAllExpanded(true),
          chevronIcon(true),
          !branchKeys.value.length,
        ),
        opButton(
          '全部折叠',
          () => setAllExpanded(false),
          chevronIcon(false),
          !branchKeys.value.length,
        ),
      ]),
    cellRenderer: ({ rowData }: { rowData: PivotNode }) =>
      rowData.children?.length
        ? opGroup([
            opButton('展开', () => setBranchExpanded(rowData, true)),
            opButton('折叠', () => setBranchExpanded(rowData, false)),
          ])
        : h('span'),
  },
])

const containerRef = ref<HTMLElement>()
const tableWidth = ref(0)
let observer: ResizeObserver | undefined

onMounted(() => {
  if (!containerRef.value) return
  observer = new ResizeObserver(([entry]) => {
    tableWidth.value = Math.floor(entry.contentRect.width)
  })
  observer.observe(containerRef.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="containerRef" class="elx-pivot" :style="{ height: `${height}px` }">
    <!-- el-table-v2 的 width / height 是必填像素，宽度要量出来才能挂 -->
    <el-table-v2
      v-if="tableWidth"
      :columns="columns"
      :data="tree"
      :width="tableWidth"
      :height="height"
      :row-height="36"
      :header-height="40"
      :row-class="rowClass"
      :cell-props="cellProps"
      expand-column-key="title"
      :expanded-row-keys="expandedKeys"
      @update:expanded-row-keys="onExpandedKeysChange"
    />
  </div>
</template>
