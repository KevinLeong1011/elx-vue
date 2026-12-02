<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'
import type { WizardStep } from 'elx-vue'

const basicSteps: WizardStep[] = [
  { title: '基本信息', description: '名称与编码' },
  { title: '人员配置' },
  { title: '权限设置' },
  { title: '确认提交' },
]

const basicStep = ref(0)

const disabledSteps: WizardStep[] = [
  { title: '选择模板' },
  { title: '填写参数' },
  { title: '审批（暂未开放）', disabled: true },
  { title: '完成' },
]

const disabledStep = ref(0)

const footerStep = ref(0)

function onChange(value: number, prev: number) {
  ElMessage.info(`从第 ${prev + 1} 步切换到第 ${value + 1} 步`)
}

function onFinish() {
  ElMessage.success('向导已完成')
}

const basicCode = `<template>
  <ElxWizard v-model="step" :steps="steps">
    <template #step-0><p>填写基本信息…</p></template>
    <template #step-1><p>配置项目人员…</p></template>
    <template #step-2><p>设置访问权限…</p></template>
    <template #step-3><p>确认无误后提交</p></template>
  </ElxWizard>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const step = ref(0)
const steps = [
  { title: '基本信息', description: '名称与编码' },
  { title: '人员配置' },
  { title: '权限设置' },
  { title: '确认提交' },
]
<\/script>`

const disabledCode = `<ElxWizard
  v-model="step"
  :steps="steps"
  next-text="继续"
  finish-text="提交"
>
  <template #default="{ index }">
    <p>当前为第 {{ index + 1 }} 步，禁用的「审批」步骤会被自动跳过。</p>
  </template>
</ElxWizard>

<script setup lang="ts">
const steps = [
  { title: '选择模板' },
  { title: '填写参数' },
  { title: '审批（暂未开放）', disabled: true },
  { title: '完成' },
]
<\/script>`

const footerCode = `<ElxWizard
  v-model="step"
  :steps="steps"
  :clickable="false"
  @change="onChange"
  @finish="onFinish"
>
  <template #default="{ index }">
    <p>步骤内容 {{ index + 1 }}</p>
  </template>
  <template #footer="{ prev, next, hasPrev, isLast }">
    <div class="wizard-demo-footer">
      <span>第 {{ step + 1 }} / {{ steps.length }} 步</span>
      <div>
        <ElButton :disabled="!hasPrev" @click="prev">上一步</ElButton>
        <ElButton type="primary" @click="next">
          {{ isLast ? '完成' : '下一步' }}
        </ElButton>
      </div>
    </div>
  </template>
</ElxWizard>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '180px' },
  { key: 'default', label: '默认值', code: true, width: '140px' },
]

const attrRows = [
  {
    name: 'steps',
    desc: '步骤列表（title / description / disabled）',
    type: 'WizardStep[]',
    default: '[]',
  },
  { name: 'v-model', desc: '当前步骤索引', type: 'number', default: '0' },
  { name: 'clickable', desc: '是否允许点击步骤条跳转', type: 'boolean', default: 'true' },
  { name: 'show-steps', desc: '是否显示步骤条', type: 'boolean', default: 'true' },
  { name: 'show-buttons', desc: '是否显示底部按钮', type: 'boolean', default: 'true' },
  { name: 'prev-text', desc: '上一步按钮文字', type: 'string', default: "'上一步'" },
  { name: 'next-text', desc: '下一步按钮文字', type: 'string', default: "'下一步'" },
  { name: 'finish-text', desc: '最后一步时按钮文字', type: 'string', default: "'完成'" },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  { name: 'change', desc: '步骤切换时触发', params: '(value, prev)' },
  { name: 'finish', desc: '最后一步点击完成按钮时触发', params: '—' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '200px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [
  { name: 'step-{index}', desc: '按步骤索引提供的内容插槽，优先于默认插槽渲染' },
  { name: 'default', desc: '兜底内容插槽，参数为 { step, index }' },
  { name: 'footer', desc: '自定义底部操作区，参数为 { prev, next, hasPrev, isLast }' },
]
</script>

<template>
  <div>
    <h1>Wizard 向导</h1>
    <p class="docs-lead">
      分步向导组件：步骤条采用「矩形 + 右侧三角形」的箭头造型，步骤名直接展示在矩形区域内，
      底部内置<code>上一步</code> / <code>下一步</code>按钮，最后一步自动切换为完成并触发
      <code>finish</code> 事件。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="通过 <code>v-model</code> 绑定当前步骤索引，使用 <code>step-{index}</code> 插槽按步骤渲染内容；点击步骤条可直接跳转。"
      :code="basicCode"
    >
      <ElxWizard v-model="basicStep" :steps="basicSteps">
        <template #step-0><p class="wizard-demo-text">填写基本信息（名称、编码）…</p></template>
        <template #step-1><p class="wizard-demo-text">配置项目人员…</p></template>
        <template #step-2><p class="wizard-demo-text">设置访问权限…</p></template>
        <template #step-3><p class="wizard-demo-text">确认无误后提交</p></template>
      </ElxWizard>
    </DemoBlock>

    <h2>禁用步骤与自定义文案</h2>
    <DemoBlock
      title="禁用步骤与自定义文案"
      description="步骤设置 <code>disabled</code> 后不可点击，上一步/下一步会自动跳过；按钮文字可通过 <code>next-text</code>、<code>finish-text</code> 修改。"
      :code="disabledCode"
    >
      <ElxWizard v-model="disabledStep" :steps="disabledSteps" next-text="继续" finish-text="提交">
        <template #default="{ index }">
          <p class="wizard-demo-text">
            当前为第 {{ index + 1 }} 步，禁用的「审批」步骤会被自动跳过。
          </p>
        </template>
      </ElxWizard>
    </DemoBlock>

    <h2>事件与自定义底部</h2>
    <DemoBlock
      title="事件与自定义底部"
      description="关闭 <code>clickable</code> 仅允许按钮流转；<code>footer</code> 插槽可完全自定义操作区，插槽参数提供 prev / next 方法与状态。"
      :code="footerCode"
    >
      <ElxWizard
        v-model="footerStep"
        :steps="basicSteps"
        :clickable="false"
        @change="onChange"
        @finish="onFinish"
      >
        <template #default="{ index }">
          <p class="wizard-demo-text">步骤内容 {{ index + 1 }}</p>
        </template>
        <template #footer="{ prev, next, hasPrev, isLast }">
          <div class="wizard-demo-footer">
            <span class="wizard-demo-footer__hint"
              >第 {{ footerStep + 1 }} / {{ basicSteps.length }} 步</span
            >
            <div>
              <ElButton :disabled="!hasPrev" @click="prev">上一步</ElButton>
              <ElButton type="primary" @click="next">
                {{ isLast ? '完成' : '下一步' }}
              </ElButton>
            </div>
          </div>
        </template>
      </ElxWizard>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />

    <h3>Events</h3>
    <ApiTable :columns="eventColumns" :rows="eventRows" />

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />
  </div>
</template>

<style scoped>
.wizard-demo-text {
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: 14px;
}

.wizard-demo-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.wizard-demo-footer__hint {
  color: var(--el-text-color-secondary);
  font-size: 13px;
}
</style>
