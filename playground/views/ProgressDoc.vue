<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { ElButton, ElSwitch } from 'element-plus'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'
import { ElxProgress } from 'elx-vue'
import type { ProgressStep } from 'elx-vue'

/* ---------- 1. 基础纯色 ---------- */
const basicCode = `<template>
  <ElxProgress :percentage="60" />
  <ElxProgress :percentage="30" :stroke-width="14" />
  <ElxProgress :percentage="90" color="success" />
</template>

<script setup lang="ts">
import { ElxProgress } from 'elx-vue'
<\/script>`

const basicPct = ref(60)

/* ---------- 2. 总进度 + 步骤条 ---------- */
const stepsCode = `<template>
  <ElxProgress
    :percentage="80"
    :steps="[
      { label: '上传', percentage: 25, color: 'success' },
      { label: '解析', percentage:25, color: 'success' },
      { label: '处理', percentage: 20, color: 'primary', animated: true },
      { label: '输出', percentage: 10, color: 'warning', animated: true },
    ]"
    :stroke-width="10"
    :step-stroke-width="6"
  />
</template>`

const fixedSteps: ProgressStep[] = [
  { label: '上传', percentage: 25, color: 'success' },
  { label: '解析', percentage: 25, color: 'success' },
  { label: '处理', percentage: 20, color: 'primary', animated: true },
  { label: '输出', percentage: 10, color: 'warning', animated: true },
]

/* ---------- 3. 持续动态更新 ---------- */
const dynamicCode = `<template>
  <ElxProgress
    :percentage="uploaded"
    :steps="dynamicSteps"
    :stroke-width="12"
    :step-stroke-width="6"
    :format="(p) => Math.round(p) + '%'"
  />
  <ElButton size="small" type="primary" @click="startSim">开始</ElButton>
  <ElButton size="small" @click="resetSim">重置</ElButton>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { ElxProgress, type ProgressStep } from 'elx-vue'

// uploaded：总进度（0-100）
// processed：已完成步骤进度（<= uploaded）
const uploaded = ref(0)
const processed = ref(0)
let t1: number; let t2: number

// 步骤 1：已完成部分（绿色，纯色）
// 步骤 2：正在处理部分（蓝色，条纹动画）
const dynamicSteps = computed<ProgressStep[]>(() => [
  { label: '已完成', percentage: processed.value, color: 'success' },
  { label: '处理中', percentage: uploaded.value - processed.value, color: 'primary', animated: true },
])

function startSim() {
  resetSim()
  t1 = window.setInterval(() => {
    uploaded.value = Math.min(100, uploaded.value + Math.floor(Math.random() * 3) + 1)
    if (uploaded.value >= 100) clearInterval(t1)
  }, 160)
  t2 = window.setInterval(() => {
    if (processed.value < uploaded.value)
      processed.value = Math.min(uploaded.value, processed.value + 1)
  }, 280)
}
function resetSim() {
  clearInterval(t1); clearInterval(t2)
  uploaded.value = 0; processed.value = 0
}
onUnmounted(resetSim)
<\/script>`

const uploaded = ref(0)
const processed = ref(0)
let t1: number
let t2: number

const dynamicSteps = computed<ProgressStep[]>(() => [
  { label: '已完成', percentage: processed.value, color: 'success' },
  {
    label: '处理中',
    percentage: uploaded.value - processed.value,
    color: 'primary',
    animated: true,
  },
])

function startSim() {
  resetSim()
  t1 = window.setInterval(() => {
    uploaded.value = Math.min(100, uploaded.value + Math.floor(Math.random() * 3) + 1)
    if (uploaded.value >= 100) clearInterval(t1)
  }, 160)
  t2 = window.setInterval(() => {
    if (processed.value < uploaded.value)
      processed.value = Math.min(uploaded.value, processed.value + 1)
  }, 280)
}
function resetSim() {
  clearInterval(t1)
  clearInterval(t2)
  uploaded.value = 0
  processed.value = 0
}
onUnmounted(resetSim)

/* ---------- 4. 五步流水线 ---------- */
const pipelineCode = `<template>
  <ElxProgress
    :percentage="75"
    :steps="[
      { label: '需求', percentage: 15, color: '#67c23a' },
      { label: '设计', percentage: 15, color: '#67c23a' },
      { label: '开发', percentage: 15, color: '#67c23a' },
      { label: '测试', percentage: 15, color: '#e6a23c', animated: true },
      { label: '部署', percentage: 15, color: '#909399' },
    ]"
    :stroke-width="14"
    :step-stroke-width="8"
  />
</template>`

const pipelineSteps: ProgressStep[] = [
  { label: '需求', percentage: 15, color: '#67c23a' },
  { label: '设计', percentage: 15, color: '#67c23a' },
  { label: '开发', percentage: 15, color: '#67c23a' },
  { label: '测试', percentage: 15, color: '#e6a23c', animated: true },
  { label: '部署', percentage: 15, color: '#909399' },
]

/* ---------- 5. 开关动画 ---------- */
const toggleCode = `<template>
  <ElxProgress
    :percentage="65"
    :steps="[
      { label: '阶段一', percentage: 35, color: 'success' },
      { label: '阶段二', percentage: 30, color: 'primary', animated: isAnimated },
    ]"
    :stroke-width="10"
    :step-stroke-width="6"
  />
  <ElSwitch v-model="isAnimated" /> 条纹动画
</template>

<script setup lang="ts">
import { ref } from 'vue'
<\/script>`

const isAnimated = ref(true)
const toggleSteps = computed<ProgressStep[]>(() => [
  { label: '阶段一', percentage: 35, color: 'success' },
  { label: '阶段二', percentage: 30, color: 'primary', animated: isAnimated.value },
])

/* ---------- API ---------- */
const propsCols: ApiColumn[] = [
  { key: 'prop', label: '属性', width: '160px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', width: '190px' },
  { key: 'default', label: '默认值', width: '100px' },
]
const propsRows = [
  {
    prop: 'percentage',
    desc: '总进度（0-100），渲染为下方纯色进度条',
    type: 'number',
    default: '0',
  },
  {
    prop: 'color',
    desc: '总进度条颜色，EP 主题名或 CSS 颜色',
    type: 'string',
    default: "'primary'",
  },
  {
    prop: 'steps',
    desc: '步骤定义，渲染为上方条纹分段进度条',
    type: 'ProgressStep[]',
    default: '—',
  },
  { prop: 'stroke-width', desc: '总进度条高度（px）', type: 'number', default: '8' },
  { prop: 'step-stroke-width', desc: '步骤条高度（px）', type: 'number', default: '6' },
  { prop: 'show-text', desc: '是否显示右侧总进度百分比文字', type: 'boolean', default: 'true' },
  {
    prop: 'format',
    desc: '右侧文字格式化函数，参数为总进度百分比',
    type: '(pct: number) => string',
    default: '—',
  },
  { prop: 'rounded', desc: '轨道两端是否圆角', type: 'boolean', default: 'true' },
  {
    prop: 'track-color',
    desc: '两条进度条轨道背景色',
    type: 'string',
    default: 'fill-color-light',
  },
]

const stepCols: ApiColumn[] = [
  { key: 'field', label: '字段', width: '110px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', width: '160px' },
  { key: 'default', label: '默认值', width: '100px' },
]
const stepRows = [
  {
    field: 'percentage',
    desc: '此步占总轨道宽度的比例（0-100），各步之和 ≤ 总进度',
    type: 'number',
    default: '—',
  },
  {
    field: 'label',
    desc: '步骤名称，显示在步骤段正上方；不传显示"步骤1""步骤2"',
    type: 'string',
    default: '—',
  },
  {
    field: 'color',
    desc: '步骤颜色，EP 主题名或任意 CSS 颜色值',
    type: 'string',
    default: '循环主题色',
  },
  {
    field: 'animated',
    desc: '是否叠加斜条纹流动动画，表示该步骤正在执行中',
    type: 'boolean',
    default: 'false',
  },
]
</script>

<template>
  <div>
    <h1>Progress 进度条</h1>
    <p class="docs-lead">
      双层进度条设计：下方<strong>纯色总进度条</strong>展示整体完成量，
      上方<strong>条纹分段步骤条</strong>展示各阶段分布，步骤名自动悬浮在对应段上方。 传入
      <code>steps</code> 则渲染步骤条，不传则退化为普通单色进度条。
    </p>

    <!-- 1 -->
    <DemoBlock title="基础纯色" :code="basicCode">
      <div style="display: flex; flex-direction: column; gap: 14px">
        <ElxProgress :percentage="basicPct" />
        <ElxProgress :percentage="basicPct" :stroke-width="14" />
        <ElxProgress :percentage="basicPct" color="success" />
        <div style="display: flex; gap: 8px">
          <ElButton size="small" @click="basicPct = Math.min(100, basicPct + 10)">+10%</ElButton>
          <ElButton size="small" @click="basicPct = Math.max(0, basicPct - 10)">-10%</ElButton>
        </div>
      </div>
    </DemoBlock>

    <!-- 2 -->
    <DemoBlock
      title="总进度 + 步骤条"
      description="总进度 80%，步骤条分四段（上传、解析已完成；处理、输出正在执行条纹动画），步骤名悬浮于段上方。"
      :code="stepsCode"
    >
      <div style="display: flex; flex-direction: column; gap: 16px">
        <ElxProgress
          :percentage="80"
          :steps="fixedSteps"
          :stroke-width="10"
          :step-stroke-width="6"
        />
        <ElxProgress
          :percentage="80"
          :steps="fixedSteps"
          :stroke-width="14"
          :step-stroke-width="8"
          color="success"
        />
      </div>
    </DemoBlock>

    <!-- 3 -->
    <DemoBlock
      title="持续动态更新"
      description="点击「开始」模拟下载——总进度纯色推进，步骤条中「处理中」段持续以条纹追赶，「已完成」段稳步增长。"
      :code="dynamicCode"
    >
      <div style="display: flex; flex-direction: column; gap: 12px">
        <ElxProgress
          :percentage="uploaded"
          :steps="dynamicSteps"
          :stroke-width="12"
          :step-stroke-width="6"
          :format="(p: number) => `${Math.round(p)}%`"
        />
        <div style="display: flex; gap: 8px">
          <ElButton type="primary" size="small" @click="startSim">开始</ElButton>
          <ElButton size="small" @click="resetSim">重置</ElButton>
        </div>
      </div>
    </DemoBlock>

    <!-- 4 -->
    <DemoBlock
      title="五步流水线"
      description="需求/设计/开发已完成（绿色），测试进行中（橙色条纹），部署待开始（灰色），总进度 75%。"
      :code="pipelineCode"
    >
      <ElxProgress
        :percentage="75"
        :steps="pipelineSteps"
        :stroke-width="14"
        :step-stroke-width="8"
      />
    </DemoBlock>

    <!-- 5 -->
    <DemoBlock
      title="动态开关条纹动画"
      description="通过响应式控制 steps[].animated 实时开启/关闭条纹流动效果。"
      :code="toggleCode"
    >
      <div style="display: flex; flex-direction: column; gap: 12px">
        <ElxProgress
          :percentage="65"
          :steps="toggleSteps"
          :stroke-width="10"
          :step-stroke-width="6"
        />
        <div style="display: flex; align-items: center; gap: 8px; font-size: 14px">
          <ElSwitch v-model="isAnimated" />
          <span>条纹动画：{{ isAnimated ? '开启' : '关闭' }}</span>
        </div>
      </div>
    </DemoBlock>

    <h2>Props</h2>
    <ApiTable :columns="propsCols" :rows="propsRows" />
    <h2>ProgressStep</h2>
    <ApiTable :columns="stepCols" :rows="stepRows" />
  </div>
</template>
