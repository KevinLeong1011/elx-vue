<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

const data = ref<Record<string, any>>({
  name: 'elx-vue',
  version: '0.1.0',
  features: ['json', 'form', 'table'],
})

const raw = ref('{"a":1,"b":[2,3]}')
const lastValid = ref(true)

const inputConfig = ref({ mode: 'single', timeout: 3000 })

const basicCode = `<template>
  <ElxJson v-model="data" />
  <pre>{{ JSON.stringify(data, null, 2) }}</pre>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  name: 'elx-vue',
  version: '0.1.0',
  features: ['json', 'form', 'table'],
})
<\/script>`

const liveCode = `<template>
  <ElxJson v-model="raw" live-validate @valid="onValid" />
  <p>最近校验结果：{{ lastValid ? '通过' : '未通过' }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const raw = ref('{"a":1,"b":[2,3]}')
const lastValid = ref(true)

function onValid(valid: boolean) {
  lastValid.value = valid
}
<\/script>`

const variantsCode = `<div class="demo-col">
  <ElxJson v-model="inputConfig" type="input" placeholder="单行输入 JSON" />
  <ElxJson :model-value="inputConfig" readonly :show-format-button="false" />
  <ElxJson :model-value="inputConfig" disabled />
</div>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '160px' },
]

const attrRows = [
  {
    name: 'model-value',
    desc: '绑定的值，对外输出的是解析后的 JSON 结果',
    type: 'object / array / string / number / boolean / null',
    default: 'null',
  },
  { name: 'type', desc: '输入框类型', type: "'textarea' / 'input'", default: 'textarea' },
  {
    name: 'autosize',
    desc: 'textarea 高度自适应，透传给 ElInput',
    type: 'boolean / object',
    default: 'true',
  },
  { name: 'placeholder', desc: '占位文字', type: 'string', default: '请输入JSON字符串' },
  {
    name: 'disabled / readonly / clearable / rows',
    desc: '输入框状态属性，透传给 ElInput',
    type: 'boolean / number',
    default: 'false / false / true / 4',
  },
  { name: 'show-format-button', desc: '是否显示格式化按钮', type: 'boolean', default: 'true' },
  { name: 'indent', desc: '格式化缩进空格数', type: 'number', default: '2' },
  {
    name: 'validate-on-blur',
    desc: '失焦时自动验证并更新绑定值',
    type: 'boolean',
    default: 'true',
  },
  {
    name: 'live-validate',
    desc: '输入时实时验证（只显示错误，不更新绑定值）',
    type: 'boolean',
    default: 'false',
  },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  { name: 'update:modelValue', desc: '验证通过后回写解析结果时触发', params: '(value: JsonValue)' },
  { name: 'change', desc: '绑定值更新时触发', params: '(value: JsonValue)' },
  { name: 'valid', desc: '校验结果变化时触发', params: '(valid: boolean)' },
  { name: 'error', desc: 'JSON 解析失败时触发', params: '(message: string)' },
  { name: 'format', desc: '点击格式化按钮成功时触发', params: '(value: JsonValue)' },
  { name: 'blur / focus', desc: '输入框聚焦/失焦时触发', params: '(event: FocusEvent)' },
]

const methodColumns: ApiColumn[] = [
  { key: 'name', label: '方法名', width: '200px' },
  { key: 'desc', label: '说明' },
]

const methodRows = [
  { name: 'getRawValue', desc: '获取当前输入字符串' },
  { name: 'getParsedValue', desc: '尝试解析当前输入，失败返回 null' },
  { name: 'submit', desc: '手动验证并回写绑定值' },
  { name: 'reset', desc: '重置为当前绑定值' },
  { name: 'format', desc: '格式化当前输入（有效时回写绑定值）' },
  { name: 'clear', desc: '清空输入并将绑定值置为 null' },
  { name: 'isValid', desc: '当前输入是否为有效 JSON（空内容视为有效）' },
]

function onValid(valid: boolean) {
  lastValid.value = valid
}

function onChange(value: unknown) {
  ElMessage.success(`已解析：${JSON.stringify(value)}`)
}
</script>

<template>
  <div>
    <h1>Json JSON 输入</h1>
    <p class="docs-lead">
      基于 <code>ElInput</code> 的 JSON 编辑输入框：绑定值对外始终是<em>解析后的 JSON 结果</em>，
      输入非法 JSON 时不会污染绑定值，并以 Alert 展示解析错误。支持失焦校验、实时校验与一键格式化。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="v-model 绑定对象或数组，失焦时自动校验并回写解析结果；输入非法 JSON 会显示错误提示且不更新绑定值。"
      :code="basicCode"
    >
      <ElxJson v-model="data" @change="onChange" />
      <pre class="json-doc__output">{{ JSON.stringify(data, null, 2) }}</pre>
    </DemoBlock>

    <h2>实时校验</h2>
    <DemoBlock
      title="实时校验"
      description="开启 live-validate 后，输入过程中即显示格式错误，但绑定值仍在失焦时更新。"
      :code="liveCode"
    >
      <ElxJson v-model="raw" live-validate @valid="onValid" />
      <p class="json-doc__hint">最近校验结果：{{ lastValid ? '通过' : '未通过' }}</p>
    </DemoBlock>

    <h2>更多形态</h2>
    <DemoBlock
      title="更多形态"
      description="type 为 input 时是单行输入框；readonly、disabled 与 show-format-button 可组合出只读展示与禁用态。"
      :code="variantsCode"
    >
      <div class="json-doc__col">
        <ElxJson v-model="inputConfig" type="input" placeholder="单行输入 JSON" />
        <ElxJson :model-value="inputConfig" readonly :show-format-button="false" />
        <ElxJson :model-value="inputConfig" disabled />
      </div>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>输入框相关属性由组件透传至 <code>ElInput</code>，完整列表参见 Element Plus Input 文档。</p>

    <h3>Events</h3>
    <ApiTable :columns="eventColumns" :rows="eventRows" />

    <h3>Methods（通过 ref 调用）</h3>
    <ApiTable :columns="methodColumns" :rows="methodRows" />
  </div>
</template>

<style scoped>
.json-doc__output {
  margin: 12px 0 0;
  padding: 12px;
  border-radius: var(--el-border-radius-base);
  background-color: var(--el-fill-color-light);
  font-size: 13px;
  line-height: 1.6;
}

.json-doc__hint {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.json-doc__col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}
</style>
