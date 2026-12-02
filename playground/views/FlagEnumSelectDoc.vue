<script setup lang="ts">
import { ref } from 'vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'
import type { FlagEnumOption } from 'elx-vue'

const ROLE_LABELS = ['管理员', '编辑', '审核', '只读']

const roleOptions: FlagEnumOption[] = ROLE_LABELS.map((label, i) => ({ label, value: 2 ** i }))

const basicValue = ref<number>(5)
const dictOptions: FlagEnumOption[] = [
  { value: 1, label: '待提交', description: '流程刚创建' },
  { value: 2, label: '审核中' },
  { value: 4, label: '已通过', disabled: true },
  { value: 8, label: '已驳回' },
]
const dictValue = ref<number>(3)

const form = ref({ flags: 6 as number | undefined })

function decode(options: FlagEnumOption[], value?: number) {
  if (!value) return '未选中'
  const labels = options.filter((o) => (value & o.value) === o.value).map((o) => o.label)
  return labels.length ? labels.join('、') : '未选中'
}

const basicCode = `<template>
  <ElxFlagEnumSelect v-model="value" :labels="['管理员', '编辑', '审核', '只读']" />
  <p>当前值：{{ value }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 5 = 1 | 4，即同时命中「管理员」与「审核」
const value = ref(5)
<\/script>`

const optionsCode = `<template>
  <ElxFlagEnumSelect v-model="value" :options="options" />
  <p>已选中：{{ decode(value) }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const options = [
  { value: 1, label: '待提交', description: '流程刚创建' },
  { value: 2, label: '审核中' },
  { value: 4, label: '已通过', disabled: true },
  { value: 8, label: '已驳回' },
]

const value = ref(3)
<\/script>`

const formCode = `<template>
  <ElForm :model="form" label-width="90px">
    <ElFormItem label="权限标志">
      <ElxFlagEnumSelect
        v-model="form.flags"
        :labels="['可编辑', '可删除', '可导出', '可分享']"
        clearable
        placeholder="请选择权限"
      />
    </ElFormItem>
  </ElForm>
</template>

<script setup lang="ts">
import { reactive } from 'vue'

const form = reactive({ flags: 6 })
<\/script>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '180px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '120px' },
]

const attrRows = [
  { name: 'model-value', desc: '位运算合并后的枚举值', type: 'number', default: '—' },
  {
    name: 'labels',
    desc: '按顺序给出文字标签，值自动取 2 的幂（1, 2, 4, 8...）',
    type: 'string[]',
    default: '—',
  },
  {
    name: 'options',
    desc: '直接给出选项（值来自数据字典的 2 的幂），传了就忽略 labels',
    type: 'FlagEnumOption[]',
    default: '—',
  },
  {
    name: 'include-zero',
    desc: '是否额外提供值为 0 的选项，占用 labels 的首项',
    type: 'boolean',
    default: 'false',
  },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '180px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  {
    name: 'update:modelValue',
    desc: '选中项变化时触发，值为按位或合并结果',
    params: 'value: number',
  },
  { name: 'change', desc: '选中项变化时触发', params: 'value: number' },
]

const typeColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '180px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
]

const typeRows = [
  { name: 'value', desc: '选项值，必须是 2 的幂（include-zero 时允许为 0）', type: 'number' },
  { name: 'label', desc: '选项文字', type: 'string' },
  { name: 'disabled', desc: '是否禁用该选项', type: 'boolean' },
  { name: 'description', desc: '选项说明，供调用方渲染提示用', type: 'string' },
  { name: 'color', desc: '选项颜色，供调用方渲染标签用', type: 'string' },
]
</script>

<template>
  <div>
    <h1>FlagEnumSelect 标志枚举选择</h1>
    <p class="docs-lead">
      用于<em>位标志枚举</em>（flag enum）字段：后端只存一个整数，每一位代表一个独立开关。
      组件把它展开成多选下拉，勾选时按位或合并、回填时按位与拆解，<code>v-model</code>
      绑定的始终是合并后的数值。 未封装的属性（如
      <code>clearable</code>、<code>placeholder</code>、<code>size</code>、<code>disabled</code>
      等）会透传给内部的 ElSelect。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="按 labels 自动生成选项"
      description="只给文字标签数组，选项值按顺序取 2 的幂，适合枚举固定且顺序稳定的场景。"
      :code="basicCode"
    >
      <div class="demo-row">
        <ElxFlagEnumSelect v-model="basicValue" :labels="ROLE_LABELS" />
      </div>
      <p class="demo-hint">
        当前值：<code>{{ basicValue ?? '—' }}</code
        >（{{ decode(roleOptions, basicValue) }}）
      </p>
    </DemoBlock>

    <h2>自定义选项</h2>
    <DemoBlock
      title="传入数据字典选项"
      description="当数值来自后端数据字典时，直接用 options 指定每个标志位，并可单独禁用某一项。"
      :code="optionsCode"
    >
      <div class="demo-row">
        <ElxFlagEnumSelect v-model="dictValue" :options="dictOptions" clearable />
      </div>
      <p class="demo-hint">
        当前值：<code>{{ dictValue ?? '—' }}</code
        >（{{ decode(dictOptions, dictValue) }}）
      </p>
    </DemoBlock>

    <h2>配合表单</h2>
    <DemoBlock
      title="表单中使用"
      description="处于 el-form 内部时组件会自动撑满表单项宽度，其他属性依旧透传给 ElSelect。"
      :code="formCode"
    >
      <ElForm :model="form" label-width="90px" style="max-width: 420px">
        <ElFormItem label="权限标志">
          <ElxFlagEnumSelect
            v-model="form.flags"
            :labels="['可编辑', '可删除', '可导出', '可分享']"
            clearable
            placeholder="请选择权限"
          />
        </ElFormItem>
      </ElForm>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>
      其余属性透传给 <code>ElSelect</code>，完整列表参见 Element Plus Select
      文档；下拉始终为多选，无需额外传入 <code>multiple</code>。
    </p>

    <h3>Events</h3>
    <ApiTable :columns="eventColumns" :rows="eventRows" />

    <h3>FlagEnumOption</h3>
    <ApiTable :columns="typeColumns" :rows="typeRows" />
  </div>
</template>

<style scoped>
.demo-hint {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}
</style>
