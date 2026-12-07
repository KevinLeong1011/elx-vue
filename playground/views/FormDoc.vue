<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useForm } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/* ---------- 基础用法 ---------- */

const basicRecords = ref<string[]>([])

const basicForm = useForm({
  data: { name: '', department: '' },
  rules: {
    name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
    department: [{ required: true, message: '请选择部门', trigger: 'change' }],
  },
  submit: async (data) => {
    await delay(300)
    basicRecords.value.push(`${data.name}（${data.department}）`)
  },
  onSuccess: () => ElMessage.success('提交成功'),
})

const departments = ['研发中心', '产品设计部', '市场运营部', '人力资源部', '财务部']

const basicCode = `<template>
  <ElxForm :form="form" label-width="80px" style="max-width: 420px">
    <ElFormItem label="姓名" prop="name">
      <ElInput v-model="form.data.name" placeholder="请输入姓名" />
    </ElFormItem>
    <ElFormItem label="部门" prop="department">
      <ElSelect v-model="form.data.department" placeholder="请选择部门">
        <ElOption v-for="d in departments" :key="d" :label="d" :value="d" />
      </ElSelect>
    </ElFormItem>
  </ElxForm>
</template>

<script setup lang="ts">
import { useForm } from 'elx-vue'

const form = useForm({
  data: { name: '', department: '' }, // 默认数据，reset / 再次 create 时恢复
  rules: {
    name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
    department: [{ required: true, message: '请选择部门', trigger: 'change' }],
  },
  submit: (data) => api.create(data),  // 底部「保存」按钮自动调用
  onSuccess: () => ElMessage.success('提交成功'),
})
<\/script>`

/* ---------- 网格布局 ---------- */

const gridForm = useForm({
  data: { name: '', department: '', email: '', phone: '', address: '' },
  rules: {
    name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
    department: [{ required: true, message: '请选择部门', trigger: 'change' }],
    email: [{ required: true, message: '请输入邮箱', trigger: 'blur' }],
  },
  submit: async () => {
    await delay(300)
  },
  onSuccess: () => ElMessage.success('提交成功'),
})

const gridCode = `<template>
  <!-- cols 启用内置 ElxGrid，字段项用 ElxFormItem + col-span 声明占几列 -->
  <ElxForm :form="form" :cols="12" :gap="16" label-position="top">
    <ElxFormItem label="姓名" prop="name" :col-span="6" :sm="12" :md="6">
      <ElInput v-model="form.data.name" placeholder="请输入姓名" />
    </ElxFormItem>
    <ElxFormItem label="部门" prop="department" :col-span="6" :sm="12" :md="6">
      <ElSelect v-model="form.data.department" placeholder="请选择部门" style="width: 100%">
        <ElOption v-for="d in departments" :key="d" :label="d" :value="d" />
      </ElSelect>
    </ElxFormItem>
    <ElxFormItem label="邮箱" prop="email" :col-span="6">
      <ElInput v-model="form.data.email" placeholder="name@example.com" />
    </ElxFormItem>
    <ElxFormItem label="手机号" prop="phone" :col-span="6">
      <ElInput v-model="form.data.phone" placeholder="请输入手机号" />
    </ElxFormItem>
    <!-- 长文本单独占一整行 -->
    <ElxFormItem label="备注" prop="address" :col-span="12">
      <ElInput v-model="form.data.address" type="textarea" :rows="2" />
    </ElxFormItem>
  </ElxForm>
</template>

<script setup lang="ts">
import { useForm } from 'elx-vue'

const form = useForm({
  data: { name: '', department: '', email: '', phone: '', address: '' },
  saver: (data) => api.save(data),
})
<\/script>`

/* ---------- 纯表单 / 布局容器（不传 form） ---------- */

const plainInfo = ref({ city: '', postcode: '', street: '' })

const submitPlain = () => {
  const { city, street } = plainInfo.value
  ElMessage.success(`已保存：${city || '（城市为空）'} ${street || ''}`)
}

const plainCode = `<template>
  <!-- 不传 form 时，ElxForm 退化为普通表单容器：无 CRUD 动作、footer 默认隐藏 -->
  <!-- cols / label-position 等属性依旧透传，字段直接绑定业务自己的响应式数据 -->
  <ElxForm :cols="12" :gap="16" label-position="top">
    <ElxFormItem label="城市" :col-span="6" :sm="12" :md="6">
      <ElInput v-model="info.city" placeholder="请输入城市" />
    </ElxFormItem>
    <ElxFormItem label="邮编" :col-span="6" :sm="12" :md="6">
      <ElInput v-model="info.postcode" placeholder="请输入邮编" />
    </ElxFormItem>
    <ElxFormItem label="详细地址" :col-span="12">
      <ElInput v-model="info.street" type="textarea" :rows="2" placeholder="请输入详细地址" />
    </ElxFormItem>
  </ElxForm>
  <!-- 提交动作由业务自行接管，组件不注入保存 / 取消按钮 -->
  <ElButton type="primary" @click="submit">保存</ElButton>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const info = ref({ city: '', postcode: '', street: '' })
const submit = () => api.save(info.value)
<\/script>`

/* ---------- CRUD 完整示例 ---------- */

interface Member {
  id: number
  name: string
  department: string
  role: string
  createdAt: string
}

let nextId = 1006

const members = ref<Member[]>([
  { id: 1001, name: '陈嘉伟', department: '研发中心', role: '前端工程师', createdAt: '2026-03-02' },
  {
    id: 1002,
    name: '林雅婷',
    department: '产品设计部',
    role: 'UI 设计师',
    createdAt: '2026-04-11',
  },
  { id: 1003, name: '黄志强', department: '市场运营部', role: '运营专员', createdAt: '2026-05-06' },
  { id: 1004, name: '张淑芬', department: '人力资源部', role: '人事专员', createdAt: '2026-06-18' },
  { id: 1005, name: '李建宏', department: '财务部', role: '会计', createdAt: '2026-07-09' },
])

const crudForm = useForm<Member>({
  modelName: '用户',
  data: { id: 0, name: '', department: '', role: '', createdAt: '' },
  rules: {
    name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
    department: [{ required: true, message: '请选择部门', trigger: 'change' }],
  },
  // 复制新增时除主键外一并剔除审计字段
  copyOmitKeys: ['createdAt'],
  // 编辑 / 复制 / 查看时按主键加载详情
  loader: async (id) => {
    await delay(300)
    return members.value.find((m) => m.id === id)!
  },
  // 保存器：根据 form.mode 判断新增或更新
  submit: async (data, form) => {
    await delay(400)
    if (form.mode === 'edit') {
      const index = members.value.findIndex((m) => m.id === data.id)
      members.value[index] = { ...data }
    } else {
      members.value.push({ ...data, id: nextId++, createdAt: '2026-11-30' })
    }
  },
  remover: async (row) => {
    await delay(300)
    members.value = members.value.filter((m) => m.id !== row.id)
  },
  onSuccess: () => ElMessage.success('操作成功'),
  onError: () => ElMessage.error('操作失败'),
})

const crudCode = `<template>
  <ElButton type="primary" @click="form.create()">新增</ElButton>

  <ElTable :data="members" border>
    <ElTableColumn prop="name" label="姓名" width="110" />
    <ElTableColumn prop="department" label="部门" />
    <ElTableColumn prop="role" label="岗位" />
    <ElTableColumn prop="createdAt" label="入职日期" width="120" />
    <ElTableColumn label="操作" width="240">
      <template #default="{ row }">
        <ElButton link type="primary" @click="form.edit(row)">编辑</ElButton>
        <ElButton link type="primary" @click="form.copy(row)">复制</ElButton>
        <ElButton link type="primary" @click="form.view(row)">查看</ElButton>
        <ElxConfirmButton link type="danger" title="确定删除该成员吗？" @confirm="form.remove(row)">
          删除
        </ElxConfirmButton>
      </template>
    </ElTableColumn>
  </ElTable>

  <!-- modal 对象包含 modelValue / title / width，直接 v-bind 即可 -->
  <ElDialog v-bind="form.modal">
    <ElxForm :form="form" label-width="80px" v-loading="form.loading">
      <template #default="{ data }">
        <ElFormItem label="姓名" prop="name">
          <ElInput v-model="data.name" placeholder="请输入姓名" />
        </ElFormItem>
        <ElFormItem label="部门" prop="department">
          <ElSelect v-model="data.department" placeholder="请选择部门">
            <ElOption v-for="d in departments" :key="d" :label="d" :value="d" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="岗位" prop="role">
          <ElInput v-model="data.role" placeholder="请输入岗位" />
        </ElFormItem>
      </template>
    </ElxForm>
  </ElDialog>
</template>

<script setup lang="ts">
import { useForm } from 'elx-vue'

const form = useForm<Member>({
  data: { id: 0, name: '', department: '', role: '', createdAt: '' },
  rules: {
    name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
    department: [{ required: true, message: '请选择部门', trigger: 'change' }],
  },
  copyOmitKeys: ['createdAt'], // 复制新增时除主键外额外剔除的字段
  loader: (id) => api.getMember(id), // 编辑 / 复制 / 查看时加载详情
  submit: (data, form) =>
    form.mode === 'edit' ? api.update(data) : api.create(data), // copy 也走新增
  remover: (row) => api.remove(row.id),
  onSuccess: () => { ElMessage.success('操作成功'); reload() },
  onError: () => ElMessage.error('操作失败'),
})
<\/script>`

/* ---------- API 表格 ---------- */

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '210px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '150px' },
  { key: 'default', label: '默认值', code: true, width: '110px' },
]

const attrRows = [
  {
    name: 'form',
    desc: 'useForm 返回的响应式表单对象；未传入时作为普通表单容器使用（无 CRUD 动作、footer 默认隐藏）',
    type: 'Form',
    default: '—',
  },
  { name: 'disabled', desc: '是否禁用（查看模式下自动禁用）', type: 'boolean', default: 'false' },
  {
    name: 'show-footer',
    desc: '是否显示底部操作区；未显式传入时，有 form 默认显示、不传 form 默认隐藏',
    type: 'boolean',
    default: '有 form 时 true',
  },
  { name: 'submit-text', desc: '提交按钮文字', type: 'string', default: "'保存'" },
  { name: 'cancel-text', desc: '取消按钮文字', type: 'string', default: "'取消'" },
  {
    name: 'cols',
    desc: '启用内置 ElxGrid 布局时的列数，未传则保持原生块级堆叠',
    type: 'number | string',
    default: '—',
  },
  {
    name: 'gap',
    desc: '网格列间距，数字按 px 处理；行间距固定为 0',
    type: 'number | string',
    default: '16',
  },
  {
    name: 'sm',
    desc: '≥768px 时覆盖 cols，与 ElxGrid 断点约定一致',
    type: 'number | string',
    default: '—',
  },
  { name: 'md', desc: '≥992px 时覆盖 cols', type: 'number | string', default: '—' },
  { name: 'lg', desc: '≥1200px 时覆盖 cols', type: 'number | string', default: '—' },
]

const itemAttrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '210px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '150px' },
  { key: 'default', label: '默认值', code: true, width: '110px' },
]

const itemAttrRows = [
  {
    name: 'col-span',
    desc: '在 ElxGrid 中占几列，声明后字段项自动套一层 ElxGridItem',
    type: 'number',
    default: '—',
  },
  { name: 'row-span', desc: '在 ElxGrid 中占几行', type: 'number', default: '—' },
  {
    name: 'col-start / row-start',
    desc: '起始列 / 行（1 基），未设则按自动布局流放置',
    type: 'number',
    default: '—',
  },
  {
    name: 'sm / md / lg',
    desc: '≥ 768 / 992 / 1200px 时覆盖 col-span，与 ElxGrid 断点约定一致',
    type: 'number',
    default: '—',
  },
  {
    name: 'label / prop / rules …',
    desc: '其余属性透传给 ElFormItem（如 label、prop、required 等），插槽亦透传',
    type: '—',
    default: '—',
  },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '210px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [
  { name: 'default', desc: '表单字段区，完全由业务自定义，作用域 { data, mode }' },
  { name: 'footer', desc: '底部操作区，缺省渲染 取消 / 保存（查看模式为 关闭），作用域 { form }' },
]

const optionsColumns: ApiColumn[] = [
  { key: 'name', label: '配置项', width: '210px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '190px' },
  { key: 'default', label: '默认值', code: true, width: '110px' },
]

const optionsRows = [
  {
    name: 'modelName',
    desc: '模型名称，拼入默认标题（如 "新增用户"）；优先级低于 titles 显式覆盖',
    type: 'string',
    default: '—',
  },
  {
    name: 'modal',
    desc: '外部传入的 Modal 对象（可跨组件共享），缺省自动创建',
    type: 'Modal',
    default: '—',
  },
  {
    name: 'data',
    desc: '默认表单数据（新增时的初始值），深克隆为 form.data',
    type: 'T',
    default: '—',
  },
  {
    name: 'rules',
    desc: '校验规则，承载为 form.rules，ElxForm 自动绑定；模板上显式传 rules 可覆盖',
    type: 'FormRules',
    default: '—',
  },
  { name: 'idKey', desc: '主键字段名，复制新增时自动剔除', type: 'string', default: "'id'" },
  {
    name: 'copyOmitKeys',
    desc: '复制新增时额外剔除的字段（如创建时间等审计字段）',
    type: 'string[]',
    default: '—',
  },
  {
    name: 'titles',
    desc: '各模式标题，用于 form.modal.title（优先级高于 modelName 拼接）',
    type: 'Partial<Record<FormMode, string>>',
    default: '新增 / 编辑 / 复制新增 / 查看',
  },
  {
    name: 'loader',
    desc: '详情加载器：编辑 / 复制 / 查看时按主键加载，返回值写入 form.data',
    type: '(id: any, form: Form<T>) => MaybePromise<T>',
    default: '—',
  },
  {
    name: 'create',
    desc: '新增预操作：form.create() 时调用，可异步拉取默认数据等',
    type: '(form: Form<T>) => void | Promise<void>',
    default: '—',
  },
  {
    name: 'edit',
    desc: '编辑预操作：form.edit(row) 时调用，可异步加载关联数据等',
    type: '(row: Partial<T>, form: Form<T>) => void | Promise<void>',
    default: '—',
  },
  {
    name: 'submit',
    desc: '保存器：根据 form.mode 判断走新增或更新逻辑',
    type: '(data: T, form: Form<T>) => Promise<any>',
    default: '—',
  },
  {
    name: 'remover',
    desc: '删除器：remove(row) 时以行数据调用',
    type: '(data: T, form: Form<T>) => any',
    default: '—',
  },
  {
    name: 'onSuccess',
    desc: '保存 / 删除成功后触发（自动关闭前），常用于提示与刷新列表',
    type: '(result: any, form: Form<T>) => void',
    default: '—',
  },
  {
    name: 'onError',
    desc: '失败时触发；未配置时错误继续抛出',
    type: '(error: unknown, form: Form<T>) => void',
    default: '—',
  },
  {
    name: 'closeOnSuccess',
    desc: '保存成功后是否自动关闭（modal.modelValue = false）',
    type: 'boolean',
    default: 'true',
  },
]

const formColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '210px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '190px' },
]

const formRows = [
  { name: 'modal', desc: '对话框属性对象（modelValue / title / width 等），可直接 v-bind 到 ElDialog', type: 'Modal' },
  { name: 'mode', desc: '当前模式，可写', type: "'create' | 'edit' | 'copy' | 'view'" },
  { name: 'data', desc: '表单数据，可直接绑定各字段', type: 'T' },
  { name: 'changes', desc: '相对打开时快照的变更字段（仅值不同的键），无变更时为空对象', type: 'Partial<T>' },
  { name: 'rules', desc: '校验规则，可写（整体替换或运行时增删字段规则）', type: 'FormRules' },
  { name: 'loading', desc: 'loader 是否加载中', type: 'boolean' },
  { name: 'submitting', desc: 'submit 是否提交中（保存按钮自动 loading）', type: 'boolean' },
  { name: 'removing', desc: 'remover 是否删除中', type: 'boolean' },
  { name: 'isCreate', desc: '是否新增语义（create / copy）', type: 'boolean' },
  { name: 'isEdit', desc: '是否编辑', type: 'boolean' },
  { name: 'isView', desc: '是否查看（ElxForm 自动禁用）', type: 'boolean' },
  {
    name: 'create',
    desc: '打开新增：恢复默认数据并合并 patch',
    type: '(patch?: Partial<T>) => void',
  },
  {
    name: 'edit',
    desc: '打开编辑：写入行数据，配置 loader 时按主键加载详情',
    type: '(row: Partial<T>) => Promise<void>',
  },
  {
    name: 'copy',
    desc: '打开复制新增：同编辑加载，但剔除主键与 copyOmitKeys 字段',
    type: '(row: Partial<T>) => Promise<void>',
  },
  {
    name: 'view',
    desc: '打开查看：同编辑加载，表单只读',
    type: '(row: Partial<T>) => Promise<void>',
  },
  {
    name: 'submit',
    desc: '校验并调用 submit 保存器，成功后触发 onSuccess 并按配置关闭',
    type: '() => Promise<void>',
  },
  {
    name: 'remove',
    desc: '调用 remover 删除，缺省删除 form.data，成功后触发 onSuccess',
    type: '(row?: T) => Promise<void>',
  },
  {
    name: 'validate',
    desc: '校验表单（由 ElxForm 注入实现，未挂载时恒通过）',
    type: '() => Promise<boolean>',
  },
  { name: 'reset', desc: '恢复打开时的数据快照并清除校验', type: '() => void' },
  { name: 'close', desc: '关闭弹窗（modal.modelValue = false）', type: '() => void' },
]
</script>

<template>
  <div>
    <h1>Form 表单</h1>
    <p class="docs-lead">
      在 <code>ElForm</code> 基础上封装 <code>useForm</code> 响应式表单对象， 把传统 CRUD 页面分散的
      <code>dialogVisible</code>、<code>isEdit</code>、 <code>formData</code>、<code
        >submitting</code
      >
      等状态与新增、编辑、复制新增、 查看、提交、删除动作收拢为单一对象；组件只需接收一个
      <code>form</code> 属性， 字段区完全由业务通过插槽自定义。校验规则由
      <code>form.rules</code> 承载， <code>label-width</code> 等其余属性透传给 <code>ElForm</code>。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="用 <code>useForm</code> 创建表单对象后直接传给 <code>form</code>；<code>data</code> 提供默认数据，<code>saver</code> 承接提交，底部按钮自动校验、loading 并在成功后关闭。表单对象同时承载 <code>visible</code>，内联使用时忽略即可。"
      :code="basicCode"
    >
      <ElxForm :form="basicForm" label-width="80px" style="max-width: 420px">
        <ElFormItem label="姓名" prop="name">
          <ElInput v-model="basicForm.data.name" placeholder="请输入姓名" />
        </ElFormItem>
        <ElFormItem label="部门" prop="department">
          <ElSelect
            v-model="basicForm.data.department"
            placeholder="请选择部门"
            style="width: 100%"
          >
            <ElOption v-for="d in departments" :key="d" :label="d" :value="d" />
          </ElSelect>
        </ElFormItem>
      </ElxForm>
      <div
        v-if="basicRecords.length"
        style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px"
      >
        <ElTag
          v-for="(record, index) in basicRecords"
          :key="index"
          type="success"
          disable-transitions
        >
          {{ record }}
        </ElTag>
      </div>
    </DemoBlock>

    <h2>网格布局</h2>
    <DemoBlock
      title="内置 ElxGrid 双列 + 跨列"
      description="传入 <code>cols</code> 后，默认插槽会被 <code>ElxGrid</code> 包裹；字段项使用 <code>ElxFormItem</code> 并声明 <code>col-span</code> 即可占多列，长文本单独占一整行。默认 <code>gap</code> 仅控制列间距（行间距固定 0），且容器统一 <code>align-items: start</code>，避免单字段报校验错误撑高同行其他项。未声明跨列属性的 <code>ElxFormItem</code> 会退化为纯 <code>ElFormItem</code>，不额外套 grid-item。"
      :code="gridCode"
    >
      <ElxForm :form="gridForm" :cols="12" :gap="16">
        <ElxFormItem label="姓名" prop="name" :col-span="6" :sm="12" :md="6">
          <ElInput v-model="gridForm.data.name" placeholder="请输入姓名" />
        </ElxFormItem>
        <ElxFormItem label="部门" prop="department" :col-span="6" :sm="12" :md="6">
          <ElSelect v-model="gridForm.data.department" placeholder="请选择部门" style="width: 100%">
            <ElOption v-for="d in departments" :key="d" :label="d" :value="d" />
          </ElSelect>
        </ElxFormItem>
        <ElxFormItem label="邮箱" prop="email" :col-span="6">
          <ElInput v-model="gridForm.data.email" placeholder="name@example.com" />
        </ElxFormItem>
        <ElxFormItem label="手机号" prop="phone" :col-span="6">
          <ElInput v-model="gridForm.data.phone" placeholder="请输入手机号" />
        </ElxFormItem>
        <ElxFormItem label="备注" prop="address" :col-span="12">
          <ElInput v-model="gridForm.data.address" type="textarea" :rows="2" placeholder="可留空" />
        </ElxFormItem>
      </ElxForm>
    </DemoBlock>

    <h2>纯表单 / 布局容器</h2>
    <DemoBlock
      title="不传 form 的普通用法"
      description="<code>form</code> 为可选属性。不传时组件内部会创建一个兜底表单对象，使其退化为普通表单 / 布局容器：无新增、编辑、提交等 CRUD 动作，底部操作区（footer）默认隐藏；<code>cols</code>、<code>label-width</code> 等属性仍正常生效，字段直接绑定业务自己的响应式数据，提交动作由页面自行接管。如需手动开启 footer，显式传 <code>show-footer</code> 即可。"
      :code="plainCode"
    >
      <ElxForm :cols="12" :gap="16" label-position="top">
        <ElxFormItem label="城市" :col-span="6" :sm="12" :md="6">
          <ElInput v-model="plainInfo.city" placeholder="请输入城市" />
        </ElxFormItem>
        <ElxFormItem label="邮编" :col-span="6" :sm="12" :md="6">
          <ElInput v-model="plainInfo.postcode" placeholder="请输入邮编" />
        </ElxFormItem>
        <ElxFormItem label="详细地址" :col-span="12">
          <ElInput v-model="plainInfo.street" type="textarea" :rows="2" placeholder="请输入详细地址" />
        </ElxFormItem>
      </ElxForm>
      <div style="margin-top: 12px">
        <ElButton type="primary" @click="submitPlain">保存</ElButton>
      </div>
    </DemoBlock>

    <h2>CRUD 完整示例</h2>
    <DemoBlock
      title="对话框 + 表格 CRUD"
      description="典型列表页场景：<code>form.create()</code> 新增、<code>form.edit(row)</code> 编辑、<code>form.copy(row)</code> 复制新增（自动剔除主键与 <code>copyOmitKeys</code> 字段，保存走新增接口）、<code>form.view(row)</code> 只读查看、<code>form.remove(row)</code> 删除。对话框直接 <code>v-bind='form.modal'</code> 即可绑定显隐、标题与宽度；配置 <code>loader</code> 后编辑 / 复制 / 查看会按主键异步加载详情。"
      :code="crudCode"
    >
      <div style="margin-bottom: 12px">
        <ElButton type="primary" @click="crudForm.create()">新增</ElButton>
      </div>
      <ElTable :data="members" border size="default">
        <ElTableColumn prop="id" label="工号" width="90" />
        <ElTableColumn prop="name" label="姓名" width="110" />
        <ElTableColumn prop="department" label="部门" min-width="120" />
        <ElTableColumn prop="role" label="岗位" min-width="120" />
        <ElTableColumn prop="createdAt" label="入职日期" width="120" />
        <ElTableColumn label="操作" width="230">
          <template #default="{ row }">
            <ElButton link type="primary" @click="crudForm.edit(row)">编辑</ElButton>
            <ElButton link type="primary" @click="crudForm.copy(row)">复制</ElButton>
            <ElButton link type="primary" @click="crudForm.view(row)">查看</ElButton>
            <ElxConfirmButton
              link
              type="danger"
              title="确定删除该成员吗？"
              @confirm="crudForm.remove(row)"
            >
              删除
            </ElxConfirmButton>
          </template>
        </ElTableColumn>
      </ElTable>

      <ElDialog
        v-bind="crudForm.modal"
      >
        <ElxForm v-loading="crudForm.loading" :form="crudForm" label-width="80px">
          <template #default="{ data }">
            <ElFormItem label="姓名" prop="name">
              <ElInput v-model="data.name" placeholder="请输入姓名" />
            </ElFormItem>
            <ElFormItem label="部门" prop="department">
              <ElSelect v-model="data.department" placeholder="请选择部门" style="width: 100%">
                <ElOption v-for="d in departments" :key="d" :label="d" :value="d" />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="岗位" prop="role">
              <ElInput v-model="data.role" placeholder="请输入岗位" />
            </ElFormItem>
          </template>
        </ElxForm>
      </ElDialog>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>
      其余非布局属性（如 <code>label-width</code>、<code>label-position</code>、
      <code>size</code>、<code>inline</code> 等）透传给 <code>ElForm</code>，完整列表参见 Element
      Plus Form 文档。校验规则默认取 <code>form.rules</code>，模板上显式传入
      <code>rules</code> 可覆盖。
    </p>

    <h3>ElxFormItem Attributes</h3>
    <ApiTable :columns="itemAttrColumns" :rows="itemAttrRows" />
    <p>
      <code>ElxFormItem</code> 是 <code>ElFormItem</code> 的薄壳，仅在声明了 <code>col-span</code> /
      <code>sm</code> 等网格属性时多套一层 <code>ElxGridItem</code>，其他情况直接渲染
      <code>ElFormItem</code>； 可与原生 <code>ElFormItem</code> 混用。
    </p>

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />

    <h3>useForm 配置项</h3>
    <ApiTable :columns="optionsColumns" :rows="optionsRows" />

    <h3>Form 字段</h3>
    <ApiTable :columns="formColumns" :rows="formRows" />
    <p>
      <code>useForm</code> 返回响应式对象，类型 <code>Form</code>、<code>FormMode</code>、
      <code>UseFormOptions</code> 均已从包入口导出。连续打开不同记录时过期的 loader
      结果会被丢弃；<code>reset()</code> 恢复的是打开时的数据快照（编辑模式恢复为记录原值，
      新增模式恢复为默认数据）。
    </p>
  </div>
</template>
