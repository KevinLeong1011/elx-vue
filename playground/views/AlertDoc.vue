<script setup lang="ts">
import { ElMessage } from 'element-plus'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

function onClose() {
  ElMessage.info('提示已关闭')
}

const basicCode = `<div class="demo-col">
  <ElxAlert title="这是一条信息提示" type="info" />
  <ElxAlert title="操作已成功完成" type="success" />
  <ElxAlert title="请注意潜在风险" type="warning" />
  <ElxAlert title="操作失败，请重试" type="error" />
</div>`

const descCode = `<ElxAlert
  type="success"
  title="提交成功"
  description="表单内容已保存，稍后可在记录列表中查看审核进度。"
/>`

const iconCode = `<div class="demo-col">
  <ElxAlert type="info" show-icon title="信息提示" />
  <ElxAlert type="success" show-icon title="成功提示" />
  <ElxAlert type="warning" show-icon title="警告提示" />
  <ElxAlert type="error" show-icon title="错误提示" />
</div>`

const closableCode = `<div class="demo-col">
  <ElxAlert type="warning" title="可关闭提示" @close="onClose" />
  <ElxAlert type="error" title="带文案的关闭按钮" close-text="知道了" />
  <ElxAlert type="info" title="不可关闭" :closable="false" />
</div>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '180px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '140px' },
]

const attrRows = [
  { name: 'title', desc: '警告标题', type: 'string', default: '—' },
  { name: 'description', desc: '描述正文', type: 'string', default: '—' },
  { name: 'type', desc: '警告类型，映射左侧边框语义色', type: 'success / info / warning / error', default: 'info' },
  { name: 'effect', desc: '主题样式', type: 'light / dark', default: 'light' },
  { name: 'closable', desc: '是否可关闭', type: 'boolean', default: 'true' },
  { name: 'close-text', desc: '关闭按钮文案', type: 'string', default: '—' },
  { name: 'show-icon', desc: '是否显示类型图标', type: 'boolean', default: 'false' },
  { name: 'center', desc: '内容是否居中', type: 'boolean', default: 'false' },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '180px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  { name: 'close', desc: '点击关闭按钮时触发', params: '—' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '180px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [
  { name: 'default', desc: '描述正文，优先于 description 属性' },
  { name: 'title', desc: '自定义标题，优先于 title 属性' },
  { name: 'icon', desc: '自定义图标，配合 show-icon 使用' },
]
</script>

<template>
  <div>
    <h1>Alert 警告提示</h1>
    <p class="docs-lead">
      基于 <code>ElAlert</code> 封装，将默认的整块彩色背景改为<strong>中性底色 + 左侧彩色边框</strong>，
      标题跟随强调色，视觉上更克制、层次更清晰。未列出的属性会透传给内部的 ElAlert。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="通过 type 设置语义类型，左侧边框与标题颜色随之变化。"
      :code="basicCode"
    >
      <div class="demo-col">
        <ElxAlert title="这是一条信息提示" type="info" />
        <ElxAlert title="操作已成功完成" type="success" />
        <ElxAlert title="请注意潜在风险" type="warning" />
        <ElxAlert title="操作失败，请重试" type="error" />
      </div>
    </DemoBlock>

    <h2>描述正文</h2>
    <DemoBlock
      title="描述正文"
      description="使用 description 属性补充详情说明。"
      :code="descCode"
    >
      <ElxAlert
        type="success"
        title="提交成功"
        description="表单内容已保存，稍后可在记录列表中查看审核进度。"
      />
    </DemoBlock>

    <h2>图标</h2>
    <DemoBlock
      title="图标"
      description="设置 show-icon 显示对应类型的语义图标。"
      :code="iconCode"
    >
      <div class="demo-col">
        <ElxAlert type="info" show-icon title="信息提示" />
        <ElxAlert type="success" show-icon title="成功提示" />
        <ElxAlert type="warning" show-icon title="警告提示" />
        <ElxAlert type="error" show-icon title="错误提示" />
      </div>
    </DemoBlock>

    <h2>关闭</h2>
    <DemoBlock
      title="关闭"
      description="closable 控制是否可关闭，close-text 可用文字替代关闭图标，监听 close 事件处理后续逻辑。"
      :code="closableCode"
    >
      <div class="demo-col">
        <ElxAlert type="warning" title="可关闭提示" @close="onClose" />
        <ElxAlert type="error" title="带文案的关闭按钮" close-text="知道了" />
        <ElxAlert type="info" title="不可关闭" :closable="false" />
      </div>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>
      其余属性透传给 <code>ElAlert</code>，完整列表参见 Element Plus Alert 文档。
    </p>

    <h3>Events</h3>
    <ApiTable :columns="eventColumns" :rows="eventRows" />

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />
  </div>
</template>
