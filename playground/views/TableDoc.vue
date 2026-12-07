<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { filterRows, registerPipe, usePager } from 'elx-vue'
import type {
  ElxTableInstance,
  TableColumnSetting,
  TableQueryState,
  TableSavedQuery,
} from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

const rows = [
  {
    name: '张三',
    phone: '13812345678',
    salary: 12345.6,
    ratio: 0.856,
    joined: '2023-04-01T08:30:00',
    tags: ['Vue', 'TS', 'Vue'],
    city: '杭州',
  },
  {
    name: '李四',
    phone: '13998765432',
    salary: 9800,
    ratio: 0.62,
    joined: '2024-01-15T09:00:00',
    tags: ['React'],
    city: '上海',
  },
  {
    name: '王五',
    phone: '13711112222',
    salary: 15600.25,
    ratio: 0.935,
    joined: '2022-11-20T10:15:00',
    tags: ['Node', 'Go'],
    city: null,
  },
]

// 自定义管道：手机号脱敏
registerPipe('mask', (value: string, start = 3, end = 4) => {
  const text = String(value ?? '')
  if (text.length <= start + end) return text
  return text.slice(0, start) + '*'.repeat(text.length - start - end) + text.slice(-end)
})

// 实例方法演示
const tableRef = ref<ElxTableInstance>()
const selection = ref<(typeof rows)[number][]>([])

function selectFirstTwo() {
  rows.slice(0, 2).forEach((row) => tableRef.value?.toggleRowSelection(row, true))
}

function clearSelection() {
  tableRef.value?.clearSelection()
}

// 工具栏演示数据
const staff = [
  {
    name: '张三',
    dept: '研发部',
    city: '杭州',
    salary: 12345.6,
    ratio: 0.856,
    joined: '2023-04-01',
    phone: '13812345678',
  },
  {
    name: '李四',
    dept: '研发部',
    city: '上海',
    salary: 9800,
    ratio: 0.62,
    joined: '2024-01-15',
    phone: '13998765432',
  },
  {
    name: '王五',
    dept: '测试部',
    city: null,
    salary: 15600.25,
    ratio: 0.935,
    joined: '2022-11-20',
    phone: '13711112222',
  },
  {
    name: '赵六',
    dept: '产品部',
    city: '杭州',
    salary: 11000,
    ratio: 0.78,
    joined: '2023-08-05',
    phone: '13633334444',
  },
  {
    name: '孙七',
    dept: '研发部',
    city: '北京',
    salary: 18900.5,
    ratio: 0.91,
    joined: '2021-03-12',
    phone: '13555556666',
  },
  {
    name: '周八',
    dept: '测试部',
    city: '上海',
    salary: 8600,
    ratio: 0.55,
    joined: '2024-06-30',
    phone: '13477778888',
  },
]

// 列配置演示
const columnLog = ref('')
function onColumnChange(columns: TableColumnSetting[]) {
  columnLog.value = columns
    .map(
      (c) =>
        `${c.label}${c.visible ? '' : '(隐藏)'}${c.fixed ? `[${c.fixed === 'left' ? '左固定' : '右固定'}]` : ''}`,
    )
    .join(' / ')
}

// 快捷查询演示：toolbar 插槽直接摆查询组件，经 setQuery 写回
const quickDept = ref('')
function withQueryParam(query: TableQueryState, key: string, value: any) {
  const next = { ...query }
  if (value === undefined) delete next[key]
  else next[key] = value
  return next
}

function applyQuick(query: TableQueryState, setQuery: (q: TableQueryState) => void) {
  setQuery(withQueryParam(query, 'dept__eq', quickDept.value || undefined))
}

// 高级查询演示：弹窗内自定义表单，经 setQuery 写回，close 关闭弹窗
const advDept = ref('')
const advSalary = ref('')
function applyAdvanced(
  query: TableQueryState,
  setQuery: (q: TableQueryState) => void,
  close: () => void,
) {
  const next = withQueryParam(query, 'dept__eq', advDept.value || undefined)
  setQuery(
    withQueryParam(
      next,
      'salary__ge',
      advSalary.value !== '' ? Number(advSalary.value) : undefined,
    ),
  )
  close()
}

// 查询收藏演示（外部受控，持久化由使用方负责）
const savedQueries = ref<TableSavedQuery[]>([
  {
    name: '杭州高薪',
    query: {
      city__eq: '杭州',
      salary__ge: 10000,
    },
  },
])

// 分页集成演示：传了 data 即由表格接管过滤与翻页，pager 只需 pageSize，无需 loader（单独建实例避免与其他演示互干扰）
const localPager = usePager({ pageSize: 3 })

// 上传导出演示：前端导出只拿当前页，故单独建一个分页实例避免与其他演示互干扰（传了 data，翻页由表格接管）
const ioPager = usePager({ pageSize: 4 })
const uploadLog = ref('')

function onIoUpload(files: File[], close: () => void) {
  uploadLog.value = files
    .map((file) => `${file.name}（${(file.size / 1024).toFixed(1)} KB）`)
    .join('、')
  ElMessage.success(`已提交 ${files.length} 个文件`)
  // 上传成功后收起对话框；失败时不调 close 即可保留弹窗
  close()
}

function onIoExport(payload: { kind: 'backend'; query: TableQueryState }) {
  ElMessage.info(`后端导出：由业务按查询参数请求全量数据（${JSON.stringify(payload.query)}）`)
}

function onIoTemplate() {
  const csv = '姓名,部门,城市,薪资\n张三,研发部,杭州,12345.6'
  const url = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = '员工导入模板.csv'
  link.click()
  URL.revokeObjectURL(url)
}

// ---- 完整工具栏示例 ----
const fullPager = usePager({
  pageSize: 4,
  loader: (params) => {
    const { page, pageSize } = params
    const start = (page - 1) * pageSize
    return { total: staff.length, data: staff.slice(start, start + pageSize) }
  },
})
const fullSavedQueries = ref<TableSavedQuery[]>([
  { name: '研发高薪', query: { dept__eq: '研发部', salary__ge: 12000 } },
])
const fullQuickDept = ref('')
const fullAdvDept = ref('')
const fullAdvSalary = ref('')
function applyFullQuick(query: TableQueryState, setQuery: (q: TableQueryState) => void) {
  setQuery(withQueryParam(query, 'dept__eq', fullQuickDept.value || undefined))
}
function applyFullAdvanced(
  query: TableQueryState,
  setQuery: (q: TableQueryState) => void,
  close: () => void,
) {
  const next = withQueryParam(query, 'dept__eq', fullAdvDept.value || undefined)
  setQuery(
    withQueryParam(
      next,
      'salary__ge',
      fullAdvSalary.value !== '' ? Number(fullAdvSalary.value) : undefined,
    ),
  )
  close()
}

// 分页供数演示：不传 data 时数据源为 pager.data，表格照单展示，total 也由 pager 给
const serverPager = usePager<Record<string, any>>({
  pageSize: 3,
  loader: async (params) => {
    await new Promise((resolve) => setTimeout(resolve, 400)) // 模拟服务端延迟
    const filtered = filterRows(staff, params, ['name', 'dept', 'city', 'phone'])
    const start = (params.page - 1) * params.pageSize
    return { total: filtered.length, data: filtered.slice(start, start + params.pageSize) }
  },
})

// 选中行 v-model 演示：selectedKeys 与 selectedRows 同时绑定，两者保持同步
const staffWithId = staff.map((item, index) => ({ id: index + 1, ...item }))
const selectedKeys = ref<(string | number)[]>([])
const selectedRows = ref<any[]>([])

function selectFirstTwoByIds() {
  const firstTwo = staffWithId.slice(0, 2)
  selectedKeys.value = firstTwo.map((r) => r.id)
  selectedRows.value = [...firstTwo]
}

function clearByIds() {
  selectedKeys.value = []
  selectedRows.value = []
}

const basicCode = `<script setup lang="ts">
const rows = [
  { name: '张三', salary: 12345.6, ratio: 0.856, joined: '2023-04-01T08:30:00', city: '杭州' },
  { name: '王五', salary: 15600.25, ratio: 0.935, joined: '2022-11-20T10:15:00', city: null },
]
<\/script>

<template>
  <ElxTable :data="rows">
    <ElxTableColumn prop="name" label="姓名" />
    <ElxTableColumn prop="joined" label="入职日期" pipe="date" />
    <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
    <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
    <ElxTableColumn prop="city" label="城市" pipe="default:—" />
  </ElxTable>
</template>`

const chainCode = `<script setup lang="ts">
import { registerPipe } from 'elx-vue'

registerPipe('mask', (value: string, start = 3, end = 4) => {
  const text = String(value ?? '')
  if (text.length <= start + end) return text
  return text.slice(0, start) + '*'.repeat(text.length - start - end) + text.slice(-end)
})
<\/script>

<template>
  <ElxTable :data="rows">
    <ElxTableColumn prop="name" label="姓名" />
    <ElxTableColumn prop="phone" label="手机号" pipe="mask:2:2" />
    <ElxTableColumn prop="salary" label="薪资" pipe="fixed:1 | number" />
    <ElxTableColumn prop="tags" label="技能" :pipe="['uniq', 'join:、']" />
  </ElxTable>
</template>`

const slotCode = `<ElxTable :data="rows">
  <ElxTableColumn prop="name" label="姓名" />
  <ElxTableColumn prop="salary" label="薪资" pipe="currency">
    <template #header="{ column }">
      {{ column.label }} <ElTag size="small" type="warning">税前</ElTag>
    </template>
  </ElxTableColumn>
  <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1">
    <template #default="{ value, raw }">
      <ElTag :type="raw >= 0.8 ? 'success' : 'warning'">{{ value }}</ElTag>
    </template>
  </ElxTableColumn>
</ElxTable>`

const groupCode = `<ElxTable :data="rows" border>
  <ElxTableColumn type="selection" width="48" />
  <ElxTableColumn type="index" label="#" width="56" />
  <ElxTableColumn label="基本信息">
    <ElxTableColumn prop="name" label="姓名" />
    <ElxTableColumn prop="phone" label="手机号" pipe="mask" />
  </ElxTableColumn>
  <ElxTableColumn label="绩效">
    <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
    <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
  </ElxTableColumn>
</ElxTable>`

const methodCode = `<script setup lang="ts">
import { ref } from 'vue'
import type { ElxTableInstance } from 'elx-vue'

const tableRef = ref<ElxTableInstance>()
const selection = ref([])

function selectFirstTwo() {
  rows.slice(0, 2).forEach((row) => tableRef.value?.toggleRowSelection(row, true))
}
<\/script>

<template>
  <ElButton @click="selectFirstTwo">选中前两行</ElButton>
  <ElButton @click="tableRef?.clearSelection()">清空选择</ElButton>

  <ElxTable ref="tableRef" :data="rows" @selection-change="selection = $event">
    <ElxTableColumn type="selection" width="48" />
    <ElxTableColumn prop="name" label="姓名" />
    <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
  </ElxTable>
</template>`

const selectionCode = `<script setup lang="ts">
import { ref } from 'vue'

const staff = [
  { id: 1, name: '张三', dept: '研发部', salary: 12345.6 },
  { id: 2, name: '李四', dept: '研发部', salary: 9800 },
  { id: 3, name: '王五', dept: '测试部', salary: 15600.25 },
]
// 两个 v-model 可同时绑定，勾选时保持同步
const selectedKeys = ref<(string | number)[]>([])
const selectedRows = ref<any[]>([])

function selectFirstTwo() {
  // 外部驱动：直接写入 key 或行对象即可反向勾选表格
  selectedKeys.value = staff.slice(0, 2).map((r) => r.id)
  selectedRows.value = [...staff.slice(0, 2)]
}
<\/script>

<template>
  <ElButton size="small" @click="selectFirstTwo">选中前两行</ElButton>
  <ElButton size="small" @click="selectedKeys = []; selectedRows = []">清空选择</ElButton>

  <ElxTable
    :data="staff"
    row-key="id"
    v-model:selected-keys="selectedKeys"
    v-model:selected-rows="selectedRows"
  >
    <ElxTableColumn prop="name" label="姓名" />
    <ElxTableColumn prop="dept" label="部门" />
    <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
  </ElxTable>

  <p>选中 keys：{{ selectedKeys.join('、') || '无' }}</p>
  <p>选中行姓名：{{ selectedRows.map((r) => r.name).join('、') || '无' }}</p>
</template>`

const toolbarCode = `<ElxTable :data="staff" showSearch>
  <template #toolbar="{ query, setQuery }">
    <ElButton type="primary" size="small">新增</ElButton>
    <!-- 快捷查询：查询组件直接摆在 toolbar -->
    <ElSelect v-model="quickDept" placeholder="部门" clearable size="small" style="width: 110px"
      @change="() => { const next = { ...query }; if (quickDept) next.dept__eq = quickDept; else delete next.dept__eq; setQuery(next) }">
      <ElOption value="研发部" label="研发部" />
      <ElOption value="测试部" label="测试部" />
    </ElSelect>
  </template>
  <ElxTableColumn prop="name" label="姓名" />
  <ElxTableColumn prop="dept" label="部门" />
  <ElxTableColumn prop="city" label="城市" pipe="default:—" />
  <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
  <ElxTableColumn prop="joined" label="入职日期" pipe="date" />
</ElxTable>`

const advancedCode = `<script setup lang="ts">
import { ref } from 'vue'
import type { TableQueryState } from 'elx-vue'

const dept = ref('')
const minSalary = ref('')

function search(query: TableQueryState, setQuery: (q: TableQueryState) => void, close: () => void) {
  const next = { ...query }
  if (dept.value) next.dept__eq = dept.value
  else delete next.dept__eq
  if (minSalary.value !== '') next.salary__ge = Number(minSalary.value)
  else delete next.salary__ge
  setQuery(next)
  close() // 查询已生效，关闭弹窗
}
<\/script>

<template>
  <ElxTable :data="staff" showSearch>
    <!-- 插槽内容渲染在「高级查询」按钮弹出的 ElDialog 内 -->
    <template #advanced-query="{ query, setQuery, close }">
      <ElSelect v-model="dept" placeholder="部门" clearable size="small" style="width: 120px">
        <ElOption value="研发部" label="研发部" />
        <ElOption value="测试部" label="测试部" />
        <ElOption value="产品部" label="产品部" />
      </ElSelect>
      <ElInput v-model="minSalary" placeholder="最低薪资" size="small" style="width: 110px" />
      <ElButton size="small" type="primary" @click="search(query, setQuery, close)">查询</ElButton>
    </template>
    <ElxTableColumn prop="name" label="姓名" />
    <ElxTableColumn prop="dept" label="部门" />
    <ElxTableColumn prop="city" label="城市" pipe="default:—" />
    <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
    <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
  </ElxTable>
</template>`

const columnConfigCode = `<script setup lang="ts">
import { ref } from 'vue'
import type { TableColumnSetting } from 'elx-vue'

const columnLog = ref('')
function onColumnChange(columns: TableColumnSetting[]) {
  columnLog.value = columns.map((c) => c.label).join(' / ')
}
<\/script>

<template>
  <ElxTable :data="staff" column-config border @column-change="onColumnChange">
    <ElxTableColumn prop="name" label="姓名" fixed="left" width="100" />
    <ElxTableColumn prop="dept" label="部门" />
    <ElxTableColumn prop="city" label="城市" pipe="default:—" />
    <ElxTableColumn prop="phone" label="手机号" pipe="mask" width="130" />
    <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
    <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
  </ElxTable>
</template>`

const savedCode = `<script setup lang="ts">
import { ref } from 'vue'
import type { TableSavedQuery } from 'elx-vue'

// 外部受控：可自行持久化到 localStorage / 后端
const savedQueries = ref<TableSavedQuery[]>([
  {
    name: '杭州高薪',
    query: {
      city__eq: '杭州',
      salary__ge: 10000,
    },
  },
])
<\/script>

<template>
  <ElxTable :data="staff" showSearch v-model:saved-queries="savedQueries">
    <ElxTableColumn prop="name" label="姓名" />
    <ElxTableColumn prop="city" label="城市" pipe="default:—" />
    <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
  </ElxTable>
</template>`

const paginationCode = `<script setup lang="ts">
import { usePager } from 'elx-vue'

// 本地分页：data 给全量即可，过滤、按页切片与 total 回填全部由表格自己包办
const pager = usePager({ pageSize: 3 })
<\/script>

<template>
  <ElxTable
    :data="staff"
    :pager="pager"
    showSearch
    :pagination-props="{ layout: 'total, sizes, prev, pager, next', background: true, pageSizes: [3, 5, 10] }"
  >
    <ElxTableColumn prop="name" label="姓名" />
    <ElxTableColumn prop="dept" label="部门" />
    <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
    <template #pagination-data="{ start, end, total }">
      第 {{ start }}-{{ end }} 条 / 共 {{ total }} 条
    </template>
  </ElxTable>
</template>`

const uploadExportCode = `<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { TableQueryState } from 'elx-vue'

const uploadLog = ref('')

// 上传对话框确认：组件只给出选中的文件与 close，真正的上传接口由业务调
function onUpload(files: File[], close: () => void) {
  uploadLog.value = files.map((file) => file.name).join('、')
  // await api.importStaff(files)
  close() // 上传成功后收起；失败时不调即可保留弹窗
}

// 后端导出：exportable="backend" 时点击导出按钮抛出当前查询参数，由业务请求并下载全量数据
function onExport(payload: { kind: 'backend'; query: TableQueryState }) {
  ElMessage.info('导出全部：' + JSON.stringify(payload.query))
}

// 未提供 template-url 时，模板下载抛事件给业务（例如拼 CSV / 请求模板接口）
function onDownloadTemplate() {
  const csv = '姓名,部门,城市,薪资\\n张三,研发部,杭州,12345.6'
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = '员工导入模板.csv'
  link.click()
  URL.revokeObjectURL(url)
}
<\/script>

<template>
  <!-- exportable 缺省即前端导出：只拿当前页可见列直接下载 CSV -->
  <ElxTable
    :data="staff"
    :pager="pager"
    showSearch
    column-config
    uploadable
    exportable
    export-file-name="员工列表"
    @upload="onUpload"
    @download-template="onDownloadTemplate"
  >
    <ElxTableColumn prop="name" label="姓名" />
    <ElxTableColumn prop="dept" label="部门" />
    <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
  </ElxTable>

  <!-- 改为后端导出：同一个按钮只走一种方式，不提供下拉选择 -->
  <ElxTable :data="staff" exportable="backend" @export="onExport">
    <ElxTableColumn prop="name" label="姓名" />
    <ElxTableColumn prop="dept" label="部门" />
  </ElxTable>

  <!-- 弹窗内容场景差异大时可用 upload 插槽自行放控件（此时无底部确定按钮） -->
  <ElxTable :data="staff" uploadable>
    <template #upload="{ close }">
      <ElButton @click="close">自定义内容</ElButton>
    </template>
  </ElxTable>
</template>`

const fullCode = `<script setup lang="ts">
import { ref } from 'vue'
import { usePager } from 'elx-vue'
import type { TableQueryState, TableSavedQuery } from 'elx-vue'

const fullPager = usePager({
  pageSize: 4,
})
const fullSavedQueries = ref<TableSavedQuery[]>([
  { name: '研发高薪', query: { dept__eq: '研发部', salary__ge: 12000 } },
])
// 导入与导出与「上传与导出」一节同写法：组件只交文件 / 查询参数，落地由业务完成
function onUpload(files: File[], close: () => void) {
  // await api.importStaff(files)
  close()
}
function onDownloadTemplate() {
  // 生成并下载模板文件
}
const quickDept = ref('')
const advDept = ref('')
const advSalary = ref('')

function applyQuick(query: TableQueryState, setQuery: (q: TableQueryState) => void) {
  const next = { ...query }
  if (quickDept.value) next.dept__eq = quickDept.value
  else delete next.dept__eq
  setQuery(next)
}
function applyAdvanced(query: TableQueryState, setQuery: (q: TableQueryState) => void, close: () => void) {
  const next = { ...query }
  if (advDept.value) next.dept__eq = advDept.value
  else delete next.dept__eq
  if (advSalary.value !== '') next.salary__ge = Number(advSalary.value)
  else delete next.salary__ge
  setQuery(next)
  close()
}
<\/script>

<template>
  <ElxTable
    :data="staff"
    :pager="fullPager"
    showSearch
    column-config
    border
    uploadable
    exportable
    v-model:saved-queries="fullSavedQueries"
    @upload="onUpload"
    @download-template="onDownloadTemplate"
    :pagination-props="{ layout: 'total, sizes, prev, pager, next', background: true, pageSizes: [4, 6] }"
  >
    <template #toolbar="{ query, setQuery }">
      <ElButton type="primary" size="small">新增</ElButton>
      <ElSelect v-model="quickDept" placeholder="部门" clearable size="small" style="width: 110px"
        @change="() => applyQuick(query, setQuery)">
        <ElOption value="研发部" label="研发部" />
        <ElOption value="测试部" label="测试部" />
        <ElOption value="产品部" label="产品部" />
      </ElSelect>
    </template>
    <template #advanced-query="{ query, setQuery, close }">
      <ElSelect v-model="advDept" placeholder="部门" clearable size="small" style="width: 120px">
        <ElOption value="研发部" label="研发部" />
        <ElOption value="测试部" label="测试部" />
        <ElOption value="产品部" label="产品部" />
      </ElSelect>
      <ElInput v-model="advSalary" placeholder="最低薪资" size="small" style="width: 110px" />
      <ElButton size="small" type="primary" @click="applyAdvanced(query, setQuery, close)">查询</ElButton>
    </template>
    <ElxTableColumn prop="name" label="姓名" fixed="left" width="100" />
    <ElxTableColumn prop="dept" label="部门" />
    <ElxTableColumn prop="city" label="城市" pipe="default:—" />
    <ElxTableColumn prop="phone" label="手机号" pipe="mask" width="130" />
    <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
    <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
    <ElxTableColumn prop="joined" label="入职日期" pipe="date" />
    <template #pagination-data="{ start, end, total }">
      第 {{ start }}-{{ end }} 条 / 共 {{ total }} 条
    </template>
  </ElxTable>
</template>`

const serverCode = `<script setup lang="ts">
import { usePager } from 'elx-vue'

// 不传 data：数据源为 pager.data，表格照单展示；查询变化自动 pager.search() 重新取数
// params 已合入查询条件并附带 page / pageSize，回第 1 页重载无需手写 @query 监听
const pager = usePager({
  pageSize: 3,
  loader: async (params) => {
    const res = await api.fetchStaff(params) // 例如 { keyword, dept__eq, salary__ge, page, pageSize }
    return { total: res.total, data: res.list }
  },
})
<\/script>

<template>
  <ElxTable v-loading="pager.loading" showSearch :pager="pager">
    <ElxTableColumn prop="name" label="姓名" />
    <ElxTableColumn prop="dept" label="部门" />
    <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
  </ElxTable>
</template>`

const columnAttrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '220px' },
  { key: 'default', label: '默认值', code: true, width: '120px' },
]

const columnAttrRows = [
  {
    name: 'pipe',
    desc: '作用于 prop 路径取到的单元格值的管道：注册名、name:arg | name 表达式、转换函数，或它们组成的链数组',
    type: 'string / PipeTransform / (string | PipeTransform)[]',
    default: '—',
  },
  {
    name: '其他属性',
    desc: 'prop / label / width / fixed / sortable / filters / formatter 等全部原样透传 ElTableColumn',
    type: '—',
    default: '—',
  },
]

const columnSlotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '插槽参数', code: true },
]

const columnSlotRows = [
  {
    name: 'default',
    desc: '自定义单元格内容；设置 pipe 时额外提供管道输出 value 与原始值 raw，缺省渲染管道输出文本',
    params: '{ row, column, $index, value?, raw? }',
  },
  { name: 'header', desc: '自定义表头', params: '{ column, $index }' },
  { name: 'filter-icon', desc: '自定义筛选图标', params: '{ filterOpened }' },
  { name: 'expand', desc: '展开行内容（type="expand"）', params: '{ row, $index }' },
]

const methodColumns: ApiColumn[] = [
  { key: 'name', label: '方法名', width: '220px' },
  { key: 'desc', label: '说明' },
]

const methodRows = [
  { name: 'clearSelection', desc: '清空多选' },
  { name: 'getSelectionRows', desc: '获取当前选中行' },
  { name: 'toggleRowSelection', desc: '切换某一行的选中状态' },
  { name: 'toggleAllSelection', desc: '切换全选' },
  { name: 'toggleRowExpansion', desc: '切换某一行的展开状态' },
  { name: 'setCurrentRow', desc: '设置单选当前行' },
  { name: 'clearSort / clearFilter', desc: '清空排序 / 筛选' },
  { name: 'doLayout / sort / scrollTo', desc: '重新布局 / 排序 / 滚动，签名与 ElTable 一致' },
  { name: 'resetQuery', desc: '重置搜索关键词与高级查询条件（ElxTable 新增）' },
]

const tableAttrRows = [
  {
    name: 'data',
    desc: '表格数据：优先作为数据源，表格自行过滤与分页；不传则取 pager.data（此时表格照单展示，total 也由 pager 给）',
    type: 'any[]',
    default: '—',
  },
  {
    name: 'toolbar',
    desc: '工具栏显隐；缺省时任一工具功能启用或存在 toolbar 插槽即显示',
    type: 'boolean',
    default: '自动',
  },
  {
    name: 'showSearch',
    desc: '搜索框：true 搜索全部列字段，字符串数组指定字段',
    type: 'boolean / string[]',
    default: 'false',
  },
  {
    name: 'column-config',
    desc: '启用列配置（显隐 / 拖拽排序 / 固定）',
    type: 'boolean',
    default: 'false',
  },
  {
    name: 'v-model:query',
    desc: '查询参数 Record；本地按 keyword / logic / `字段__操作符` 过滤，服务端可任意扩展',
    type: 'TableQueryState',
    default: '—',
  },
  {
    name: 'v-model:saved-queries',
    desc: '保存的查询列表；传入（含空数组）即显示查询收藏入口',
    type: 'TableSavedQuery[]',
    default: '—',
  },
  {
    name: 'pager',
    desc: '分页对象（usePager 返回），传入即自动在表格底部渲染 ElxPagination；传了 data 时翻页由表格接管（按页切片并回填 pager.total）；未传 data 时数据与 total 都取 pager',
    type: 'Pager',
    default: '—',
  },
  {
    name: 'pagination-props',
    desc: '透传给 ElPagination 的属性（layout / background / page-sizes 等）',
    type: 'Record<string, any>',
    default: '—',
  },
  {
    name: 'v-model:selected-keys',
    desc: '当前选中行的 key 数组（需配合 row-key）；绑定后若未手写 selection 列会自动注入选择列',
    type: '(string / number)[]',
    default: '—',
  },
  {
    name: 'v-model:selected-rows',
    desc: '当前选中的行对象数组；绑定后优先驱动选中态，同样会触发选择列自动注入',
    type: 'any[]',
    default: '—',
  },
  {
    name: 'uploadable',
    desc: '工具栏右侧显示上传按钮，点击弹出含模板下载的导入对话框',
    type: 'boolean',
    default: 'false',
  },
  {
    name: 'template-url',
    desc: '导入对话框内模板下载地址；不传则点击时抛 download-template 事件由业务生成',
    type: 'string',
    default: '—',
  },
  {
    name: 'exportable',
    desc: "工具栏右侧显示导出按钮，导出方式由该属性定死：true / 'frontend' 导出当前页 CSV，'backend' 抛 export 事件",
    type: 'boolean / TableExportKind',
    default: 'false',
  },
  {
    name: 'export-file-name',
    desc: '前端导出（当前页）的文件名，自动补 .csv 后缀',
    type: 'string',
    default: "'export'",
  },
  {
    name: 'width',
    desc: '表格整体宽度，原样作为容器 width 样式，支持 calc() / 百分比 / px 等任意合法宽度值',
    type: 'string',
    default: '—',
  },
]

const tableEventRows = [
  {
    name: 'query',
    desc: '查询参数变化（300ms 防抖）；传了 data 时表格已本地过滤并回到第 1 页，未传 data 时自动 pager.search() 重新取数，通常无需监听',
    params: '(query: TableQueryState)',
  },
  {
    name: 'column-change',
    desc: '列配置变化（显隐 / 排序 / 固定）',
    params: '(columns: TableColumnSetting[])',
  },
  { name: 'selection-change', desc: '选中行变化时触发', params: '(rows: any[])' },
  { name: 'update:query / update:saved-queries', desc: 'v-model 更新事件', params: '—' },
  {
    name: 'update:selectedKeys / update:selectedRows',
    desc: '选中行 v-model 更新事件',
    params: '(keys) / (rows)',
  },
  {
    name: 'upload',
    desc: '上传对话框确认；拿到文件列表与 close，上传成功后调 close 收起弹窗',
    params: '(files: File[], close: () => void)',
  },
  {
    name: 'download-template',
    desc: '未传 template-url 时，导入对话框内点击「下载模板」抛出',
    params: '()',
  },
  {
    name: 'export',
    desc: "exportable 为 'backend' 时点击导出按钮抛出；'frontend' 由组件直接下载 CSV，不抛事件",
    params: "(payload: { kind: 'backend', query })",
  },
]

const tableSlotRows = [
  {
    name: 'toolbar',
    desc: '工具栏左侧区域：快捷查询组件（下拉 / 日期区间等）直接摆在这里，经 setQuery 写回查询参数',
    params: '{ query, setQuery }',
  },
  {
    name: 'advanced-query',
    desc: '高级查询弹窗内容：点「高级查询」按钮弹出 ElDialog 承载自定义表单；提供插槽即显示按钮与工具栏',
    params: '{ query, fields, setQuery, close }',
  },
  {
    name: 'upload',
    desc: '上传（导入）弹窗内容：不传则用内置的拖拽文件选择区；提供插槽时需自行控制提交与 close',
    params: '{ close }',
  },
  {
    name: 'pagination-data',
    desc: '分页器旁的条目范围信息（透传 ElxPagination render-data 插槽）',
    params: '{ currentPage, pageSize, total, pageCount, start, end }',
  },
  { name: 'default / append / empty', desc: '列定义与 ElTable 原版插槽', params: '—' },
]

const typeRows = [
  {
    name: 'TableQueryState',
    desc: 'Record<string, any>；本地查询使用 keyword / logic / `字段__操作符`，如 user__eq、user__contains',
  },
  {
    name: 'TableQueryCondition',
    desc: '本地解析后的条件模型 { field: string, operator: TableQueryOperator, value?: any }；between 的 value 为 [最小值, 最大值]',
  },
  {
    name: 'TableQueryOperator',
    desc: 'contains / eq / ne / gt / ge / lt / le / between / empty / notEmpty',
  },
  { name: 'TableSavedQuery', desc: '{ name: string, query: TableQueryState }' },
  {
    name: 'TableColumnSetting',
    desc: "{ key: string, label: string, visible: boolean, fixed: 'left' | 'right' | false }",
  },
  { name: 'TableExportKind', desc: "'frontend'（当前页） | 'backend'（全量）" },
  {
    name: 'TableExportColumn',
    desc: '{ prop: string, label: string, pipe?: PipeInput }；前端导出使用的可见列描述',
  },
]

// 宽度控制演示：width 原样作为容器 width 样式，支持 calc / 百分比 / px
const demoWidth = ref('calc(100% - 120px)')

const widthCode = `<script setup lang="ts">
import { ref } from 'vue'

const width = ref('calc(100% - 120px)')
<\/script>

<template>
  <!-- width 原样作为表格容器的 CSS width，支持 calc / 百分比 / px 等任意合法宽度值 -->
  <ElRadioGroup v-model="width" size="small">
    <ElRadioButton value="calc(100% - 120px)">calc(100% - 120px)</ElRadioButton>
    <ElRadioButton value="600px">600px</ElRadioButton>
    <ElRadioButton value="100%">100%</ElRadioButton>
  </ElRadioGroup>

  <ElxTable :data="rows" :width="width">
    <ElxTableColumn prop="name" label="姓名" />
    <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
    <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
    <ElxTableColumn prop="city" label="城市" pipe="default:—" />
  </ElxTable>
</template>`
</script>

<template>
  <div>
    <h1>Table 表格</h1>
    <p class="docs-lead">
      <code>ElxTable</code> / <code>ElxTableColumn</code> 是 <code>ElTable</code> /
      <code>ElTableColumn</code> 的透明扩展：属性、事件、插槽与实例方法全部保留，列上新增
      <code>pipe</code> 属性， 直接复用
      <code>ElxPipe</code> 同款的管道注册表，把日期、货币、百分比、脱敏等格式化写成一个属性，
      不再为每列手写 formatter 或模板插槽。内置工具栏提供关键词搜索、列配置（显隐 / 拖拽排序 /
      固定） 与查询收藏，快捷查询组件经 <code>toolbar</code> 插槽直接摆在工具栏，高级查询以
      <code>advanced-query</code>
      插槽在弹窗中开放自定义表单，支持前端过滤与服务端事件驱动双模式。工具栏右侧还可开启
      <code>uploadable</code>（含模板下载的导入对话框）与 <code>exportable</code>（当前页前端导出或
      全量后端导出，由属性二选一）。
    </p>
    <p>
      查询参数统一使用 <code>Record&lt;string, any&gt;</code>，可直接传给服务端。本地查询时，
      <code>keyword</code> 用于关键词搜索，<code>logic</code> 控制条件组合，
      <code>user__eq</code>、<code>user__contains</code> 等 key 用于表达字段与操作符；无法识别的 key
      不参与本地过滤。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="给列加 <code>pipe</code> 即可格式化单元格：<code>date</code> / <code>currency</code> / <code>percent</code> / <code>default</code> 等内置管道开箱即用。"
      :code="basicCode"
    >
      <ElxTable :data="rows">
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="joined" label="入职日期" pipe="date" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
        <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
        <ElxTableColumn prop="city" label="城市" pipe="default:—" />
      </ElxTable>
    </DemoBlock>

    <h2>管道链与自定义管道</h2>
    <DemoBlock
      title="管道链与自定义管道"
      description="支持 <code>|</code> 表达式链、数组链与函数管道；<code>registerPipe</code> 注册的自定义管道（如手机号脱敏 <code>mask</code>）同样按名称使用。"
      :code="chainCode"
    >
      <ElxTable :data="rows">
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="phone" label="手机号" pipe="mask:2:2" />
        <ElxTableColumn prop="salary" label="薪资" pipe="fixed:1 | number" />
        <ElxTableColumn prop="tags" label="技能" :pipe="['uniq', 'join:、']" />
      </ElxTable>
    </DemoBlock>

    <h2>自定义渲染</h2>
    <DemoBlock
      title="自定义渲染"
      description="设置 <code>pipe</code> 后，默认插槽额外收到管道输出 <code>value</code> 与原始值 <code>raw</code>：渲染用 value，判断用 raw；<code>header</code> 等插槽照常可用。"
      :code="slotCode"
    >
      <ElxTable :data="rows">
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency">
          <template #header="{ column }">
            {{ column.label }} <ElTag size="small" type="warning">税前</ElTag>
          </template>
        </ElxTableColumn>
        <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1">
          <template #default="{ value, raw }">
            <ElTag :type="raw >= 0.8 ? 'success' : 'warning'">{{ value }}</ElTag>
          </template>
        </ElxTableColumn>
      </ElxTable>
    </DemoBlock>

    <h2>多级表头与内置列</h2>
    <DemoBlock
      title="多级表头与内置列"
      description="<code>ElxTableColumn</code> 可嵌套分组，<code>selection</code> / <code>index</code> 等内置列类型不受影响，分组内的列同样支持 <code>pipe</code>。"
      :code="groupCode"
    >
      <ElxTable :data="rows" border>
        <ElxTableColumn type="selection" width="48" />
        <ElxTableColumn type="index" label="#" width="56" />
        <ElxTableColumn label="基本信息">
          <ElxTableColumn prop="name" label="姓名" />
          <ElxTableColumn prop="phone" label="手机号" pipe="mask" />
        </ElxTableColumn>
        <ElxTableColumn label="绩效">
          <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
          <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
        </ElxTableColumn>
      </ElxTable>
    </DemoBlock>

    <h2>实例方法</h2>
    <DemoBlock
      title="实例方法"
      description="<code>ElxTable</code> 的 ref 原样转发 ElTable 实例方法，<code>toggleRowSelection</code> / <code>clearSelection</code> 等可直接调用。"
      :code="methodCode"
    >
      <div class="table-demo-actions">
        <ElButton size="small" @click="selectFirstTwo">选中前两行</ElButton>
        <ElButton size="small" @click="clearSelection">清空选择</ElButton>
        <span>已选 {{ selection.length }} 行</span>
      </div>
      <ElxTable ref="tableRef" :data="rows" @selection-change="selection = $event">
        <ElxTableColumn type="selection" width="48" />
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
        <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
      </ElxTable>
    </DemoBlock>

    <h2>选中行双向绑定</h2>
    <DemoBlock
      title="选中行双向绑定（v-model:selectedKeys / v-model:selectedRows）"
      description="绑定 <code>v-model:selectedKeys</code> 或 <code>v-model:selectedRows</code> 并设置 <code>row-key</code> 后，无需手写 <code>selection</code> 列，组件会自动注入选择列（若已手写则不重复添加）。selectedKeys 承载选中行的 key 数组，selectedRows 承载完整行对象数组，两者实时同步；反向写入即可驱动表格勾选（<code>selectedRows</code> 优先）。"
      :code="selectionCode"
    >
      <div class="table-demo-actions">
        <ElButton size="small" @click="selectFirstTwoByIds">选中前两行</ElButton>
        <ElButton size="small" @click="clearByIds">清空选择</ElButton>
        <span class="table-demo-tip">已选 {{ selectedRows.length }} 行</span>
      </div>
      <ElxTable
        v-model:selected-keys="selectedKeys"
        v-model:selected-rows="selectedRows"
        :data="staffWithId"
        row-key="id"
      >
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="dept" label="部门" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
      </ElxTable>
      <p class="table-demo-tip">选中 keys：{{ selectedKeys.join('、') || '无' }}</p>
      <p class="table-demo-tip">
        选中行姓名：{{ selectedRows.map((r) => r.name).join('、') || '无' }}
      </p>
    </DemoBlock>

    <h2>工具栏、搜索与快捷查询</h2>
    <DemoBlock
      title="工具栏、搜索与快捷查询"
      description="<code>showSearch</code> 启用关键词搜索框（默认搜全部列字段，可传数组指定）；<code>toolbar</code> 插槽是快捷查询位，下拉、日期区间等查询组件直接摆在工具栏上，经 <code>setQuery</code> 写回后照常走前端过滤。"
      :code="toolbarCode"
    >
      <ElxTable :data="staff" showSearch>
        <template #toolbar="{ query, setQuery }">
          <ElButton type="primary" size="small" @click="ElMessage.info('演示按钮')">新增</ElButton>
          <ElSelect
            v-model="quickDept"
            placeholder="部门"
            clearable
            size="small"
            style="width: 110px"
            @change="() => applyQuick(query, setQuery)"
          >
            <ElOption value="研发部" label="研发部" />
            <ElOption value="测试部" label="测试部" />
            <ElOption value="产品部" label="产品部" />
          </ElSelect>
          <span class="table-demo-tip">共 {{ staff.length }} 人</span>
        </template>
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="dept" label="部门" />
        <ElxTableColumn prop="city" label="城市" pipe="default:—" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
        <ElxTableColumn prop="joined" label="入职日期" pipe="date" />
      </ElxTable>
    </DemoBlock>

    <h2>高级查询</h2>
    <DemoBlock
      title="高级查询"
      description="提供 <code>advanced-query</code> 插槽后工具栏出现「高级查询」按钮，点击弹出 <code>ElDialog</code> 承载自定义表单；插槽提供 <code>query</code> / <code>fields</code> / <code>setQuery</code> / <code>close</code>，自由组合下拉、日期区间等控件，经 setQuery 写回后照常复用前端过滤、收藏与服务端联动，close 用于查询后收起弹窗。本例为部门 + 最低薪资。"
      :code="advancedCode"
    >
      <ElxTable :data="staff" showSearch>
        <template #advanced-query="{ query, setQuery, close }">
          <ElSelect
            v-model="advDept"
            placeholder="部门"
            clearable
            size="small"
            style="width: 120px"
          >
            <ElOption value="研发部" label="研发部" />
            <ElOption value="测试部" label="测试部" />
            <ElOption value="产品部" label="产品部" />
          </ElSelect>
          <ElInput v-model="advSalary" placeholder="最低薪资" size="small" style="width: 110px" />
          <ElButton size="small" type="primary" @click="applyAdvanced(query, setQuery, close)"
            >查询</ElButton
          >
        </template>
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="dept" label="部门" />
        <ElxTableColumn prop="city" label="城市" pipe="default:—" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
        <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
      </ElxTable>
    </DemoBlock>

    <h2>列配置</h2>
    <DemoBlock
      title="列配置"
      description="<code>column-config</code> 启用列配置面板：勾选控制显隐、拖拽调整顺序、点击循环切换左 / 右固定；分组列视为整体。配置变化经 <code>column-change</code> 事件抛出。"
      :code="columnConfigCode"
    >
      <ElxTable :data="staff" column-config border @column-change="onColumnChange">
        <ElxTableColumn prop="name" label="姓名" fixed="left" width="100" />
        <ElxTableColumn prop="dept" label="部门" />
        <ElxTableColumn prop="city" label="城市" pipe="default:—" />
        <ElxTableColumn prop="phone" label="手机号" pipe="mask" width="130" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
        <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
      </ElxTable>
      <p class="table-demo-tip">当前列配置：{{ columnLog || '默认' }}</p>
    </DemoBlock>

    <h2>查询收藏</h2>
    <DemoBlock
      title="查询收藏"
      description="传入 <code>v-model:saved-queries</code> 即显示收藏入口：命名保存当前查询（同名覆盖）、点击应用、删除；列表完全外部受控，持久化由使用方负责。先试试应用预置的「杭州高薪」。"
      :code="savedCode"
    >
      <ElxTable v-model:saved-queries="savedQueries" :data="staff" showSearch>
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="dept" label="部门" />
        <ElxTableColumn prop="city" label="城市" pipe="default:—" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
      </ElxTable>
    </DemoBlock>

    <h2>上传与导出</h2>
    <DemoBlock
      title="上传与导出"
      description="工具栏右侧新增两个入口：<code>uploadable</code> 弹出导入对话框（内含模板下载），未绑 <code>template-url</code> 时经 <code>download-template</code> 事件交由业务生成模板，确认后以 <code>upload</code> 事件抛出文件与 <code>close</code>；<code>exportable</code> 只放一个导出按钮，导出方式由属性定死而非下拉选择：缺省 / <code>'frontend'</code> 直接导出当前页可见列为 CSV（列上 <code>pipe</code> 同样生效），<code>'backend'</code> 经 <code>export</code> 事件抛出查询参数由后端全量导出。"
      :code="uploadExportCode"
    >
      <ElxTable
        :data="staff"
        :pager="ioPager"
        showSearch
        column-config
        uploadable
        exportable
        export-file-name="员工列表"
        @upload="onIoUpload"
        @download-template="onIoTemplate"
      >
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="dept" label="部门" />
        <ElxTableColumn prop="city" label="城市" pipe="default:—" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
        <ElxTableColumn prop="joined" label="入职日期" pipe="date" />
      </ElxTable>
      <p class="table-demo-tip">最近上传：{{ uploadLog || '暂无' }}</p>
      <p class="table-demo-tip table-demo-gap">
        下表为 <code>exportable="backend"</code>：按钮依旧只有一个，点击不下载，只抛出查询参数。
      </p>
      <ElxTable :data="staff" exportable="backend" @export="onIoExport">
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="dept" label="部门" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
      </ElxTable>
    </DemoBlock>

    <h2>内嵌分页</h2>
    <DemoBlock
      title="内嵌分页"
      description="传入 <code>:pager</code>（由 <code>usePager</code> 创建）即可在表格底部自动渲染分页器；拿了 <code>data</code> 就给表格自己的事：按 <code>currentPage / pageSize</code> 切片并回填 <code>pager.total</code>，无需给 pager 配 loader。<code>:pagination-props</code> 透传 ElPagination 属性；<code>pagination-data</code> 插槽展示当前页条目范围。试试搜索关键词——过滤是跨页的。"
      :code="paginationCode"
    >
      <ElxTable
        :data="staff"
        :pager="localPager"
        showSearch
        :pagination-props="{
          layout: 'total, sizes, prev, pager, next',
          background: true,
          pageSizes: [3, 5, 10],
        }"
      >
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="dept" label="部门" />
        <ElxTableColumn prop="city" label="城市" pipe="default:—" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
        <template #pagination-data="{ start, end, total }">
          第 {{ start }}-{{ end }} 条 / 共 {{ total }} 条
        </template>
      </ElxTable>
    </DemoBlock>

    <h2>完整工具栏示例</h2>
    <DemoBlock
      title="完整工具栏示例"
      description="将 <code>showSearch</code> / <code>column-config</code> / <code>toolbar</code> 插槽（快捷查询）/ <code>advanced-query</code> 插槽（高级查询弹窗）/ <code>v-model:saved-queries</code>（查询收藏）/ <code>uploadable</code>（导入）/ <code>exportable</code>（导出）/ <code>:pager</code>（表格接管翻页）全部组合在同一张表格上，还原真实业务页面的典型用法。"
      :code="fullCode"
    >
      <ElxTable
        :data="staff"
        :pager="fullPager"
        showSearch
        column-config
        border
        uploadable
        exportable
        v-model:saved-queries="fullSavedQueries"
        :pagination-props="{
          layout: 'total, sizes, prev, pager, next',
          background: true,
          pageSizes: [4, 6],
        }"
        @upload="onIoUpload"
        @download-template="onIoTemplate"
      >
        <template #toolbar="{ query, setQuery }">
          <ElButton type="primary" size="small" @click="ElMessage.info('演示按钮')">新增</ElButton>
          <ElSelect
            v-model="fullQuickDept"
            placeholder="部门"
            clearable
            size="small"
            style="width: 110px"
            @change="() => applyFullQuick(query, setQuery)"
          >
            <ElOption value="研发部" label="研发部" />
            <ElOption value="测试部" label="测试部" />
            <ElOption value="产品部" label="产品部" />
          </ElSelect>
        </template>
        <template #advanced-query="{ query, setQuery, close }">
          <ElSelect
            v-model="fullAdvDept"
            placeholder="部门"
            clearable
            size="small"
            style="width: 120px"
          >
            <ElOption value="研发部" label="研发部" />
            <ElOption value="测试部" label="测试部" />
            <ElOption value="产品部" label="产品部" />
          </ElSelect>
          <ElInput
            v-model="fullAdvSalary"
            placeholder="最低薪资"
            size="small"
            style="width: 110px"
          />
          <ElButton size="small" type="primary" @click="applyFullAdvanced(query, setQuery, close)"
            >查询</ElButton
          >
        </template>
        <ElxTableColumn prop="name" label="姓名" fixed="left" width="100" />
        <ElxTableColumn prop="dept" label="部门" />
        <ElxTableColumn prop="city" label="城市" pipe="default:—" />
        <ElxTableColumn prop="phone" label="手机号" pipe="mask" width="130" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
        <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
        <ElxTableColumn prop="joined" label="入职日期" pipe="date" />
        <template #pagination-data="{ start, end, total }">
          第 {{ start }}-{{ end }} 条 / 共 {{ total }} 条
        </template>
      </ElxTable>
    </DemoBlock>

    <h2>数据由 pager 供给</h2>
    <DemoBlock
      title="数据由 pager 供给"
      description="不传 <code>data</code> 时数据源就是 <code>pager.data</code>，表格照单展示，<code>total</code> 也由 pager 给；查询变化自动 <code>pager.search()</code>，参数合入 <code>pager.params</code> 交给 loader 并回到第 1 页，无需手写 <code>@query</code> 监听（本例以延时模拟接口过滤 + 分页）；<code>query</code> 事件仍会抛出，供埋点等额外场景使用。"
      :code="serverCode"
    >
      <ElxTable v-loading="serverPager.loading" showSearch :pager="serverPager">
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="dept" label="部门" />
        <ElxTableColumn prop="city" label="城市" pipe="default:—" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
      </ElxTable>
    </DemoBlock>

    <h2>宽度控制</h2>
    <DemoBlock
      title="宽度控制"
      description="<code>width</code> 属性原样作为表格容器的 CSS <code>width</code>，支持 <code>calc()</code> / 百分比 / <code>px</code> 等任意合法宽度值（不做数字与单位转换），便于表格适配侧边栏、分栏等动态布局。切换下方单选可实时观察宽度变化。"
      :code="widthCode"
    >
      <div class="table-demo-actions">
        <ElRadioGroup v-model="demoWidth" size="small">
          <ElRadioButton value="calc(100% - 120px)">calc(100% - 120px)</ElRadioButton>
          <ElRadioButton value="600px">600px</ElRadioButton>
          <ElRadioButton value="100%">100%</ElRadioButton>
        </ElRadioGroup>
        <span class="table-demo-tip">当前宽度：{{ demoWidth }}</span>
      </div>
      <ElxTable :data="rows" :width="demoWidth">
        <ElxTableColumn prop="name" label="姓名" />
        <ElxTableColumn prop="salary" label="薪资" pipe="currency" />
        <ElxTableColumn prop="ratio" label="完成度" pipe="percent:1" />
        <ElxTableColumn prop="city" label="城市" pipe="default:—" />
      </ElxTable>
    </DemoBlock>

    <h2>API</h2>

    <h3>ElxTableColumn Attributes</h3>
    <ApiTable :columns="columnAttrColumns" :rows="columnAttrRows" />
    <p>
      管道与 ElxPipe 共用同一套注册表与解析规则（详见
      <a href="javascript:void(0)" @click="$emit('navigate', 'pipe')">Pipe 数据管道</a>）； 未设置
      pipe 时行为与 ElTableColumn 完全一致，<code>formatter</code> 与默认插槽照常生效。
    </p>

    <h3>ElxTableColumn Slots</h3>
    <ApiTable :columns="columnSlotColumns" :rows="columnSlotRows" />

    <h3>ElxTable</h3>
    <p>
      属性、事件与插槽（<code>append</code> / <code>empty</code>）全部透传 ElTable； ref
      实例方法原样转发：
    </p>
    <ApiTable :columns="methodColumns" :rows="methodRows" />

    <h3>ElxTable 工具栏 Attributes</h3>
    <ApiTable :columns="columnAttrColumns" :rows="tableAttrRows" />

    <h3>ElxTable 工具栏 Events</h3>
    <ApiTable :columns="columnSlotColumns" :rows="tableEventRows" />

    <h3>ElxTable 工具栏 Slots</h3>
    <ApiTable :columns="columnSlotColumns" :rows="tableSlotRows" />

    <h3>类型导出</h3>
    <ApiTable :columns="methodColumns" :rows="typeRows" />
    <p>
      另导出 <code>createQuery()</code>（创建空查询参数）、<code>cloneQuery()</code>（深拷贝）、
      <code>filterRows(rows, query, fields)</code
      >（与组件同款的前端过滤，可在服务端模拟或自定义场景复用）、
      <code>operatorOptions</code>（操作符标签选项）与
      <code>countConditions()</code>（统计生效条件数），供自定义高级查询表单复用。
    </p>
  </div>
</template>

<style lang="scss" scoped>
.table-demo-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.table-demo-tip {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.table-demo-gap {
  margin-top: 12px;
}
</style>
