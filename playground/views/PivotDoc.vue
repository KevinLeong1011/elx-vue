<script setup lang="ts">
import { ref } from 'vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'
import type { PivotField, PivotRow } from 'elx-vue'

const baseRows: PivotRow[] = [
  { project: 'Atlas 研发平台', type: '开发', user: '张三', hours: 32.5 },
  { project: 'Atlas 研发平台', type: '开发', user: '李四', hours: 28 },
  { project: 'Atlas 研发平台', type: '测试', user: '王五', hours: 12 },
  { project: 'Atlas 研发平台', type: '设计', user: '赵六', hours: 6.5 },
  { project: '天枢门户', type: '开发', user: '张三', hours: 10 },
  { project: '天枢门户', type: '测试', user: '王五', hours: 16 },
  { project: '天枢门户', type: '设计', user: '赵六', hours: 20 },
  { project: '北斗数据中台', type: '开发', user: '李四', hours: 24.5 },
  { project: '北斗数据中台', type: '开发', user: '张三', hours: 18 },
  { project: '北斗数据中台', type: '运维', user: '钱七', hours: 30 },
]

const fieldSchema: Record<string, PivotField> = {
  project: { label: '项目' },
  type: { label: '任务类型' },
  user: { label: '负责人' },
  hours: { label: '工时(h)' },
}

const colors = {
  project: '#e6a23c',
  type: '#909399',
}

const liveRows = ref<PivotRow[]>([...baseRows])

function regenerate() {
  liveRows.value = baseRows.map((row) => ({
    ...row,
    hours: Math.round(row.hours * (0.6 + Math.random() * 0.8) * 10) / 10,
  }))
}

const basicCode = `<template>
  <ElxPivot
    :data="rows"
    :group-fields="['project', 'type', 'user']"
    :field-schema="fieldSchema"
    :colors="colors"
    value-field="hours"
    :height="360"
  />
</template>

<script setup lang="ts">
const rows = [
  { project: 'Atlas 研发平台', type: '开发', user: '张三', hours: 32.5 },
  { project: 'Atlas 研发平台', type: '测试', user: '王五', hours: 12 },
  { project: '天枢门户', type: '设计', user: '赵六', hours: 20 },
]

const fieldSchema = {
  project: { label: '项目' },
  type: { label: '任务类型' },
  user: { label: '负责人' },
  hours: { label: '工时(h)' },
}

const colors = { project: '#e6a23c', type: '#909399' }
<\/script>`

const refreshCode = `<template>
  <div style="margin-bottom: 12px">
    <ElButton @click="regenerate">随机刷新工时</ElButton>
  </div>
  <ElxPivot
    :data="rows"
    :group-fields="['project', 'user']"
    value-field="hours"
    :precision="1"
    :height="300"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const source = [
  { project: 'Atlas 研发平台', user: '张三', hours: 32.5 },
  { project: 'Atlas 研发平台', user: '李四', hours: 28 },
  { project: '天枢门户', user: '王五', hours: 16 },
]

const rows = ref([...source])

function regenerate() {
  rows.value = source.map((row) => ({
    ...row,
    hours: Math.round(row.hours * (0.6 + Math.random() * 0.8)),
  }))
}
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
    desc: '统计结果行，通常是后端按维度分组聚合后的明细',
    type: 'PivotRow[]',
    default: '[]',
  },
  {
    name: 'group-fields',
    desc: '分组字段，数组顺序即树的层级顺序',
    type: 'string[]',
    default: '[]',
  },
  {
    name: 'field-schema',
    desc: '字段名到展示描述的映射，label 用于列头，formatter 用于单元格翻译',
    type: 'Record<string, PivotField>',
    default: '{}',
  },
  {
    name: 'colors',
    desc: '分组字段名到字体颜色的映射，染该级分支整行（操作列除外）',
    type: 'Record<string, string>',
    default: '{}',
  },
  {
    name: 'value-field',
    desc: '数值字段（必填）：叶子取其值，上级节点自动取子树合计',
    type: 'string',
    default: '-',
  },
  { name: 'precision', desc: '数值小数位', type: 'number', default: '2' },
  { name: 'separator', desc: '分组层级连接符，只用于标题列表头', type: 'string', default: "' > '" },
  {
    name: 'height',
    desc: '表格像素高度，底层 el-table-v2 虚拟滚动必须有确定高度',
    type: 'number',
    default: '460',
  },
]

const fieldColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '140px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '180px' },
]

const fieldRows = [
  { name: 'label', desc: '列头展示名，缺省时直接显示字段名', type: 'string' },
  {
    name: 'formatter',
    desc: '单元格翻译函数，传入整行；分组值取它的返回值',
    type: '(row) => string',
  },
]
</script>

<template>
  <div>
    <h1>Pivot 数据透视</h1>
    <p class="docs-lead">
      把后端按维度分组聚合出的统计明细行，按
      <code>group-fields</code> 声明的层级顺序折叠成一棵可展开的合计树：
      上级节点自动累加子树数值，底层用 <code>el-table-v2</code> 虚拟滚动渲染，万行明细也不卡。
      组件内部只记<em>折叠</em>偏好，重新取数、更换分组字段都不会冲掉用户的展开状态。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="多级分组"
      description="按 项目 > 任务类型 > 负责人 三级分组，field-schema 提供列头文本，colors 按分组层级染整行颜色。"
      :code="basicCode"
    >
      <ElxPivot
        :data="baseRows"
        :group-fields="['project', 'type', 'user']"
        :field-schema="fieldSchema"
        :colors="colors"
        value-field="hours"
        :height="360"
      />
    </DemoBlock>

    <h2>状态保持</h2>
    <DemoBlock
      title="刷新数据不丢折叠"
      description="随机刷新工时后重新构树，先前折叠的分支保持折叠；数值列为各级子树合计，精度 1 位小数。"
      :code="refreshCode"
    >
      <div style="margin-bottom: 12px">
        <ElButton @click="regenerate">随机刷新工时</ElButton>
      </div>
      <ElxPivot
        :data="liveRows"
        :group-fields="['project', 'user']"
        value-field="hours"
        :precision="1"
        :height="300"
      />
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />

    <h3>PivotField（field-schema 值）</h3>
    <ApiTable :columns="fieldColumns" :rows="fieldRows" />
  </div>
</template>
