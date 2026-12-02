<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElOption, ElRadioButton, ElRadioGroup, ElSelect, ElTag } from 'element-plus'
import type { InplaceEffect } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

/* ---------- 基础用法 ---------- */

const title = ref('产品需求评审')

function onTitleChange(value: string, oldValue: string) {
  ElMessage.success(`「${oldValue}」已更新为「${value}」`)
}

/* ---------- 动画效果 ---------- */

const effect = ref<InplaceEffect>('fade')
const effectText = ref('切换左侧效果后点击编辑我')

function onEffectChange(value: string | number | boolean | undefined) {
  effect.value = value as InplaceEffect
}

/* ---------- 多行文本 ---------- */

const remark = ref('支持多行输入，Ctrl + Enter 提交，Esc 取消。')

/* ---------- 异步校验 ---------- */

const serverText = ref('这段内容会模拟提交到服务器')

function beforeSave(value: string) {
  return new Promise<boolean>((resolve) => {
    window.setTimeout(() => {
      if (!value.trim()) {
        ElMessage.error('内容不能为空，提交被拦截')
        resolve(false)
        return
      }
      if (value.includes('敏感')) {
        ElMessage.error('内容包含敏感词「敏感」，提交被拦截')
        resolve(false)
        return
      }
      ElMessage.success('已保存到服务器')
      resolve(true)
    }, 800)
  })
}

/* ---------- 触发方式与禁用 ---------- */

const dblValue = ref('双击我才能编辑')
const emptyValue = ref('')

/* ---------- 自定义内容 ---------- */

type Status = 'online' | 'busy' | 'offline'

const status = ref<string>('online')

const statusMeta: Record<Status, { label: string; type: 'success' | 'warning' | 'info' }> = {
  online: { label: '在线', type: 'success' },
  busy: { label: '忙碌', type: 'warning' },
  offline: { label: '离线', type: 'info' },
}

/* ---------- 示例源码 ---------- */

const basicCode = `<template>
  <ElxInplace v-model="title" @change="onChange" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const title = ref('产品需求评审')

function onChange(value: string, oldValue: string) {
  ElMessage.success(\`「\${oldValue}」已更新为「\${value}」\`)
}
<\/script>`

const effectCode = `<template>
  <ElRadioGroup v-model="effect">
    <ElRadioButton value="fade">淡入淡出</ElRadioButton>
    <ElRadioButton value="zoom">缩放</ElRadioButton>
    <ElRadioButton value="slide">滑动</ElRadioButton>
    <ElRadioButton value="flip">翻转</ElRadioButton>
  </ElRadioGroup>

  <ElxInplace v-model="text" :effect="effect" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { InplaceEffect } from 'elx-vue'

const effect = ref<InplaceEffect>('fade')
const text = ref('切换左侧效果后点击编辑我')
<\/script>`

const textareaCode = `<ElxInplace
  v-model="remark"
  type="textarea"
  effect="slide"
  :maxlength="200"
  show-word-limit
/>`

const asyncCode = `<template>
  <ElxInplace v-model="text" :before-change="beforeSave" effect="zoom" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const text = ref('这段内容会模拟提交到服务器')

// 返回 false（或 resolve false / 抛异常）时中断提交并播放抖动动画
function beforeSave(value: string) {
  return new Promise<boolean>((resolve) => {
    setTimeout(() => {
      if (!value.trim()) {
        ElMessage.error('内容不能为空，提交被拦截')
        resolve(false)
        return
      }
      if (value.includes('敏感')) {
        ElMessage.error('内容包含敏感词「敏感」，提交被拦截')
        resolve(false)
        return
      }
      ElMessage.success('已保存到服务器')
      resolve(true)
    }, 800)
  })
}
<\/script>`

const triggerCode = `<div class="demo-row">
  <!-- 双击触发 -->
  <ElxInplace v-model="dblValue" trigger="dblclick" effect="zoom" />
  <!-- 禁用 -->
  <ElxInplace model-value="只读内容，不可编辑" disabled />
  <!-- 空值占位 -->
  <ElxInplace v-model="emptyValue" empty-text="点击补充描述" effect="slide" />
</div>`

const customCode = `<template>
  <ElxInplace v-model="status" effect="flip">
    <template #default="{ value }">
      <ElTag :type="statusMeta[value].type" effect="light" round>
        {{ statusMeta[value].label }}
      </ElTag>
    </template>
    <template #editor="{ value, update }">
      <ElSelect
        :model-value="value"
        style="width: 160px"
        @update:model-value="update"
      >
        <ElOption label="在线" value="online" />
        <ElOption label="忙碌" value="busy" />
        <ElOption label="离线" value="offline" />
      </ElSelect>
    </template>
  </ElxInplace>
</template>`

/* ---------- API 表 ---------- */

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '220px' },
  { key: 'default', label: '默认值', code: true, width: '150px' },
]

const attrRows = [
  { name: 'model-value / v-model', desc: '当前文本值', type: 'string', default: "''" },
  { name: 'type', desc: '内置编辑器类型', type: "'text' | 'textarea'", default: "'text'" },
  {
    name: 'trigger',
    desc: '进入编辑态的触发方式',
    type: "'click' | 'dblclick'",
    default: "'click'",
  },
  {
    name: 'effect',
    desc: '展示态与编辑态切换动画',
    type: "'fade' | 'zoom' | 'slide' | 'flip'",
    default: "'fade'",
  },
  { name: 'disabled', desc: '是否禁用（禁用后不可进入编辑）', type: 'boolean', default: 'false' },
  { name: 'placeholder', desc: '编辑器占位文字', type: 'string', default: '请输入内容' },
  { name: 'empty-text', desc: '值为空时展示态的占位文字', type: 'string', default: '暂无内容' },
  {
    name: 'maxlength',
    desc: '最大输入长度，透传给 ElInput',
    type: 'number / string',
    default: '—',
  },
  {
    name: 'show-word-limit',
    desc: '是否显示字数统计（需配合 maxlength）',
    type: 'boolean',
    default: 'false',
  },
  {
    name: 'autosize',
    desc: 'textarea 自适应高度，透传给 ElInput',
    type: 'boolean / object',
    default: '{ minRows: 2, maxRows: 6 }',
  },
  {
    name: 'size',
    desc: '编辑器尺寸，透传给 ElInput',
    type: "'small' | 'default' | 'large'",
    default: "'default'",
  },
  {
    name: 'before-change',
    desc: '提交前钩子，返回 false 中断提交并抖动提示，支持异步',
    type: '(value: string) => boolean | Promise<boolean>',
    default: '—',
  },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  {
    name: 'change',
    desc: '提交成功且值发生变化时触发',
    params: '(value: string, oldValue: string)',
  },
  { name: 'edit', desc: '进入编辑态时触发', params: '—' },
  { name: 'cancel', desc: '点击取消按钮或按 Esc 退出编辑时触发', params: '—' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '作用域参数', code: true },
]

const slotRows = [
  { name: 'default', desc: '自定义展示态内容，缺省渲染文本值', params: '{ value: string }' },
  {
    name: 'editor',
    desc: '自定义编辑器，通过 update 回写草稿值',
    params: '{ value: string, update: (value: string) => void }',
  },
]
</script>

<template>
  <div>
    <h1>Inplace 就地编辑</h1>
    <p class="docs-lead">
      点击文本直接在原位切换为编辑器，确认后提交、取消则还原，适用于标题、备注等轻量字段的快速修改。
      内置 <code>fade</code> / <code>zoom</code> / <code>slide</code> /
      <code>flip</code> 四种切换动画，并附带保存成功高亮脉冲、校验失败抖动、编辑图标 hover
      弹出等反馈动效； 支持异步 <code>before-change</code> 校验、多行文本与自定义展示 / 编辑器插槽。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="通过 <code>v-model</code> 绑定文本值，点击文本进入编辑，Enter 或 ✓ 提交、Esc 或 ✕ 取消；值变化时触发 <code>change</code> 事件并播放一次绿色高亮脉冲。"
      :code="basicCode"
    >
      <div class="demo-row">
        <span>会议主题：</span>
        <ElxInplace v-model="title" @change="onTitleChange" />
      </div>
    </DemoBlock>

    <h2>动画效果</h2>
    <DemoBlock
      title="动画效果"
      description="<code>effect</code> 提供四种切换动画：<code>fade</code> 淡入淡出、<code>zoom</code> 弹性缩放、<code>slide</code> 上下滑动、<code>flip</code> 3D 翻转。另内置保存成功高亮、校验失败抖动、编辑图标 hover 弹出，且遵循系统「减弱动态效果」设置。"
      :code="effectCode"
    >
      <div class="demo-row">
        <ElRadioGroup :model-value="effect" @change="onEffectChange">
          <ElRadioButton value="fade">淡入淡出</ElRadioButton>
          <ElRadioButton value="zoom">缩放</ElRadioButton>
          <ElRadioButton value="slide">滑动</ElRadioButton>
          <ElRadioButton value="flip">翻转</ElRadioButton>
        </ElRadioGroup>
        <ElxInplace v-model="effectText" :effect="effect" />
      </div>
    </DemoBlock>

    <h2>多行文本</h2>
    <DemoBlock
      title="多行文本"
      description='<code>type="textarea"</code> 切换为多行编辑器，高度随内容自适应；普通回车换行，<code>Ctrl / Cmd + Enter</code> 提交，配合 <code>maxlength</code> 与 <code>show-word-limit</code> 显示字数统计。'
      :code="textareaCode"
    >
      <ElxInplace
        v-model="remark"
        type="textarea"
        effect="slide"
        :maxlength="200"
        show-word-limit
      />
    </DemoBlock>

    <h2>异步校验</h2>
    <DemoBlock
      title="异步校验"
      description="<code>before-change</code> 返回 <code>false</code>（或 resolve false / 抛出异常）时中断提交、播放抖动动画并停留在编辑态；执行期间确认按钮显示 loading。试试清空内容或输入「敏感」后提交。"
      :code="asyncCode"
    >
      <ElxInplace v-model="serverText" :before-change="beforeSave" effect="zoom" />
    </DemoBlock>

    <h2>触发方式与禁用</h2>
    <DemoBlock
      title="触发方式与禁用"
      description='<code>trigger="dblclick"</code> 改为双击进入编辑，避免误触；<code>disabled</code> 完全禁用编辑；值为空时展示 <code>empty-text</code> 占位文字。'
      :code="triggerCode"
    >
      <div class="demo-row">
        <ElxInplace v-model="dblValue" trigger="dblclick" effect="zoom" />
        <ElxInplace model-value="只读内容，不可编辑" disabled />
        <ElxInplace v-model="emptyValue" empty-text="点击补充描述" effect="slide" />
      </div>
    </DemoBlock>

    <h2>自定义内容</h2>
    <DemoBlock
      title="自定义内容"
      description="<code>default</code> 插槽自定义展示态（如状态标签），<code>editor</code> 插槽替换内置输入框为任意编辑控件，通过作用域参数 <code>update</code> 回写草稿值，提交流程与动画保持不变。"
      :code="customCode"
    >
      <div class="demo-row">
        <span>当前状态：</span>
        <ElxInplace v-model="status" effect="flip">
          <template #default="{ value }">
            <ElTag :type="statusMeta[value as Status].type" effect="light" round>
              {{ statusMeta[value as Status].label }}
            </ElTag>
          </template>
          <template #editor="{ value, update }">
            <ElSelect :model-value="value" style="width: 160px" @update:model-value="update">
              <ElOption label="在线" value="online" />
              <ElOption label="忙碌" value="busy" />
              <ElOption label="离线" value="offline" />
            </ElSelect>
          </template>
        </ElxInplace>
      </div>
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
