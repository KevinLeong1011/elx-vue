<script setup lang="ts">
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

const basicCode = `<ElxCard header="个人信息">
  <p>基于 ElCard 封装，额外增加 size 与 border 两个能力。</p>
  <p>未列出的属性会透传给内部的 ElCard。</p>
</ElxCard>

<!-- 自定义头部与底部 -->
<ElxCard>
  <template #header>
    <div class="card-head">
      <span>订单详情</span>
      <ElTag type="success" size="small">已完成</ElTag>
    </div>
  </template>
  <p>订单号：20261203001</p>
  <template #footer>
    <span>合计：¥ 299.00</span>
  </template>
</ElxCard>`

const sizeCode = `<div class="demo-card-grid">
  <ElxCard header="Large" size="large">头部与底部更高</ElxCard>
  <ElxCard header="Default" size="default">默认高度</ElxCard>
  <ElxCard header="Small" size="small">头部与底部更紧凑</ElxCard>
</div>`

const borderCode = `<div class="demo-card-grid">
  <ElxCard header="有边框" :border="true">默认显示 1px 边框</ElxCard>
  <ElxCard header="无边框" :border="false" shadow="never">去掉外边框，仅保留圆角</ElxCard>
  <ElxCard header="无边框 + 阴影" :border="false">隐藏边框但保留阴影</ElxCard>
</div>`

const variantCode = `<ElxCard header="elevated（默认）">
  卡片浮于页面之上，依靠外阴影 / 边框与背景区分。
</ElxCard>

<ElxCard header="sunken（凹进）" variant="sunken">
  <pre class="sunken-log">[12:03:01] build start
[12:03:04] 177 modules transformed
[12:03:06] built in 26.44s</pre>
</ElxCard>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '180px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '220px' },
  { key: 'default', label: '默认值', code: true, width: '140px' },
]

const attrRows = [
  {
    name: 'size',
    desc: '尺寸，控制头部与底部的高度',
    type: 'large / default / small',
    default: 'default',
  },
  { name: 'border', desc: '是否显示外边框', type: 'boolean', default: 'true' },
  {
    name: 'variant',
    desc: '视觉层次，sunken 为凹进页面效果（忽略 shadow）',
    type: 'elevated / sunken',
    default: 'elevated',
  },
  { name: 'header', desc: '头部标题（透传 ElCard）', type: 'string', default: '—' },
  { name: 'footer', desc: '底部内容（透传 ElCard）', type: 'string', default: '—' },
  {
    name: 'shadow',
    desc: '阴影显示时机（透传 ElCard）',
    type: 'always / hover / never',
    default: 'always',
  },
  { name: 'body-style', desc: '正文内联样式（透传 ElCard）', type: 'CSSProperties', default: '—' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '180px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [
  { name: 'default', desc: '卡片正文内容' },
  { name: 'header', desc: '自定义头部，优先于 header 属性' },
  { name: 'footer', desc: '自定义底部，优先于 footer 属性' },
]
</script>

<template>
  <div>
    <h1>Card 卡片容器</h1>
    <p class="docs-lead">
      基于 <code>ElCard</code> 封装，额外增加 <code>size</code> 控制头部与底部的高度、<code
        >border</code
      >
      控制外边框是否显示。其余属性与插槽透传给内部的 ElCard。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="header 属性设置标题，也可通过 header / footer 插槽自定义区块内容。"
      :code="basicCode"
    >
      <div class="demo-col">
        <ElxCard header="个人信息">
          <p>基于 ElCard 封装，额外增加 size 与 border 两个能力。</p>
          <p>未列出的属性会透传给内部的 ElCard。</p>
        </ElxCard>
        <ElxCard>
          <template #header>
            <div class="card-head">
              <span>订单详情</span>
              <ElTag type="success" size="small">已完成</ElTag>
            </div>
          </template>
          <p>订单号：20261203001</p>
          <template #footer>
            <span>合计：¥ 299.00</span>
          </template>
        </ElxCard>
      </div>
    </DemoBlock>

    <h2>尺寸</h2>
    <DemoBlock
      title="尺寸"
      description="size 只改变头部与底部的上下内边距（即区块高度），正文保持不变。"
      :code="sizeCode"
    >
      <div class="demo-card-grid">
        <ElxCard header="Large" size="large">头部与底部更高</ElxCard>
        <ElxCard header="Default" size="default">默认高度</ElxCard>
        <ElxCard header="Small" size="small">头部与底部更紧凑</ElxCard>
      </div>
    </DemoBlock>

    <h2>边框</h2>
    <DemoBlock
      title="边框"
      description="border 设为 false 可去掉外边框，配合 shadow 得到纯阴影或无边界的卡片。"
      :code="borderCode"
    >
      <div class="demo-card-grid">
        <ElxCard header="有边框" :border="true">默认显示 1px 边框</ElxCard>
        <ElxCard header="无边框" :border="false" shadow="never">去掉外边框，仅保留圆角</ElxCard>
        <ElxCard header="无边框 + 阴影" :border="false">隐藏边框但保留阴影</ElxCard>
      </div>
    </DemoBlock>

    <h2>凹进页面</h2>
    <DemoBlock
      title="凹进页面"
      description="variant 设为 sunken 得到内阴影 + 略深底色的凹陷效果，适合只读信息区、代码/日志预览、禁用态容器等“嵌在页面里”的场景。"
      :code="variantCode"
    >
      <div class="demo-col">
        <ElxCard header="elevated（默认）">
          卡片浮于页面之上，依靠外阴影 / 边框与背景区分。
        </ElxCard>
        <!-- prettier-ignore -->
        <ElxCard header="sunken（凹进）" variant="sunken">
          <pre class="sunken-log">[12:03:01] build start
[12:03:04] 177 modules transformed
[12:03:06] built in 26.44s</pre>
        </ElxCard>
      </div>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>其余属性透传给 <code>ElCard</code>，完整列表参见 Element Plus Card 文档。</p>

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />
  </div>
</template>

<style scoped>
.demo-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sunken-log {
  margin: 0;
  font-family: var(--el-font-family-mono, monospace);
  font-size: var(--el-font-size-small, 13px);
  line-height: 1.7;
  color: var(--el-text-color-regular);
  white-space: pre-wrap;
}
</style>
