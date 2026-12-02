<script setup lang="ts">
import { ref } from 'vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'
import type { JsonColumn } from 'elx-vue'

const autoData = ref<Record<string, any>[]>([
  { userName: '张三', age: 28, active: true, joinDate: '2026-01-05 09:30:00' },
  { userName: '李四', age: 34, active: false, joinDate: '2026-03-18 14:20:00' },
  { userName: '王五', age: null, active: true, joinDate: null },
])

const schemaData = ref<Record<string, any>[]>([
  { id: 1, name: '数据集 A', enabled: true, createdAt: '2026-11-04T08:00:00', payload: { k: 'v' } },
  { id: 2, name: '数据集 B', enabled: false, createdAt: '2026-11-06T16:45:00', payload: null },
])

const schema: JsonColumn[] = [
  { prop: 'id', label: '编号', type: 'number', width: 80 },
  { prop: 'name', label: '名称' },
  { prop: 'enabled', label: '状态', type: 'boolean', width: 80 },
  { prop: 'createdAt', label: '创建时间', type: 'date', fmt: 'YYYY/MM/DD HH:mm', minWidth: 160 },
  { prop: 'payload', label: '内容', minWidth: 160 },
]

const autoCode = `<template>
  <ElxJsonTable :data="rows" border stripe />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const rows = ref([
  { userName: '张三', age: 28, active: true, joinDate: '2026-01-05 09:30:00' },
  { userName: '李四', age: 34, active: false, joinDate: '2026-03-18 14:20:00' },
])
<\/script>`

const schemaCode = `<template>
  <ElxJsonTable :data="rows" :schema="schema" border />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const rows = ref([
  { id: 1, name: '数据集 A', enabled: true, createdAt: '2026-11-04T08:00:00', payload: { k: 'v' } },
  { id: 2, name: '数据集 B', enabled: false, createdAt: '2026-11-06T16:45:00', payload: null },
])

const schema = [
  { prop: 'id', label: '编号', type: 'number', width: 80 },
  { prop: 'name', label: '名称' },
  { prop: 'enabled', label: '状态', type: 'boolean', width: 80 },
  { prop: 'createdAt', label: '创建时间', type: 'date', fmt: 'YYYY/MM/DD HH:mm', minWidth: 160 },
  { prop: 'payload', label: '内容', minWidth: 160 },
]
<\/script>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '180px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '220px' },
  { key: 'default', label: '默认值', code: true, width: '140px' },
]

const attrRows = [
  {
    name: 'data',
    desc: '行数据，数组中每个对象是一行',
    type: 'Record<string, any>[]',
    default: '[]',
  },
  {
    name: 'schema',
    desc: '列配置；不传时从 data 所有行的 key 并集自动推断并识别类型',
    type: 'JsonColumn[]',
    default: 'undefined',
  },
  {
    name: 'empty-text',
    desc: '空值（null / undefined / 空串）占位符',
    type: 'string',
    default: '-',
  },
  {
    name: '（其余属性）',
    desc: '透传给底层 el-table，如 border、stripe、height 等',
    type: '-',
    default: '-',
  },
]

const columnColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '140px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '180px' },
]

const columnRows = [
  { name: 'prop', desc: '字段名（顶层 key，不支持嵌套路径）', type: 'string' },
  { name: 'label', desc: '列标题，缺省时由 prop 人性化生成（fooBar → Foo Bar）', type: 'string' },
  {
    name: 'type',
    desc: "单元格类型，缺省时按首个非空值自动识别；'date' 可配 fmt",
    type: "'text' / 'boolean' / 'number' / 'date'",
  },
  { name: 'width / minWidth', desc: '列宽调节，透传 el-table-column', type: 'string / number' },
  { name: 'fmt', desc: "type 为 'date' 时的格式串，默认 YYYY-MM-DD HH:mm:ss", type: 'string' },
]
</script>

<template>
  <div>
    <h1>JsonTable JSON 表格</h1>
    <p class="docs-lead">
      把后端返回的多条 JSON 记录直接渲染成表格。列定义由<em>纯 JSON schema</em>
      描述，可序列化存储到后端，不含任何函数； 不传 <code>schema</code> 时会从数据所有行的 key
      并集自动推断列，并按首个非空值识别布尔、数字、日期等类型。
    </p>

    <h2>自动推断</h2>
    <DemoBlock
      title="自动推断列"
      description="不传 schema，组件从数据 key 并集生成列并自动识别类型：布尔显示勾叉、日期自动格式化、空值显示占位符。"
      :code="autoCode"
    >
      <ElxJsonTable :data="autoData" border stripe />
    </DemoBlock>

    <h2>自定义列</h2>
    <DemoBlock
      title="自定义 schema"
      description="传入 schema 精确控制列顺序、标题、宽度与类型；日期列可用 fmt 指定格式串，对象值兜底 JSON 字符串展示。"
      :code="schemaCode"
    >
      <ElxJsonTable :data="schemaData" :schema="schema" border />
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />

    <h3>Column（schema 数组项）</h3>
    <ApiTable :columns="columnColumns" :rows="columnRows" />
  </div>
</template>
