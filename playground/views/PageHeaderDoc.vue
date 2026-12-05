<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElButton } from 'element-plus'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'
import { ElxPageHeader } from 'elx-vue'
import type { PageHeaderTag } from 'elx-vue'

/* ---------- 基础用法 ---------- */
const basicCode = `<template>
  <ElxPageHeader
    title="项目管理"
    subtitle="管理所有进行中的项目及其任务分配"
    :tabs="tabs"
    v-model="activeTab"
    @tab-change="onTabChange"
  >
    <p style="padding: 24px 0">当前激活的 Tab：{{ activeTab }}</p>
  </ElxPageHeader>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const tabs = [
  { label: '概览', name: 'overview' },
  { label: '任务', name: 'tasks' },
  { label: '成员', name: 'members' },
  { label: '设置', name: 'settings' },
]
const activeTab = ref('overview')

function onTabChange(name: string) {
  console.log('切换到', name)
}
<\/script>`

const tabs = [
  { label: '概览', name: 'overview' },
  { label: '任务', name: 'tasks' },
  { label: '成员', name: 'members' },
  { label: '设置', name: 'settings' },
]
const activeTab = ref('overview')
function onTabChange(name: string) {
  ElMessage.info(`切换到：${name}`)
}

/* ---------- 带返回与操作 ---------- */
const extraCode = `<template>
  <ElxPageHeader
    title="需求详情 #1024"
    subtitle="最后更新于 2026-11-30"
    show-back
    :tabs="tabs"
    v-model="activeTab"
    @back="onBack"
  >
    <template #extra>
      <ElButton type="primary">编辑</ElButton>
      <ElButton>删除</ElButton>
    </template>
    <template #breadcrumb>
      <span style="color: #909399; font-size: 13px">首页 / 需求管理 / 详情</span>
    </template>
    <div style="padding: 24px 0">当前 Tab：{{ activeTab }}</div>
  </ElxPageHeader>
</template>`

const detailTabs = [
  { label: '基本信息', name: 'info' },
  { label: '评论', name: 'comments' },
  { label: '关联任务', name: 'tasks' },
  { label: '附件', name: 'attachments', disabled: true },
]
const detailTab = ref('info')
function onBack() {
  ElMessage.success('返回上一页')
}

/* ---------- Card 样式 ---------- */
const cardCode = `<ElxPageHeader
  title="数据看板"
  tab-type="card"
  :tabs="tabs"
  v-model="active"
  sticky
>
  <div style="min-height: 120px; padding: 24px 0">{{ active }}</div>
</ElxPageHeader>`

const cardTabs = [
  { label: '日活', name: 'dau' },
  { label: '营收', name: 'revenue' },
  { label: '转化率', name: 'conversion' },
]
const cardTab = ref('dau')

/* ---------- Auto 路由驱动 ---------- */
const autoCode = `<!-- 路由配置示例 -->
<router-view />

<!-- 业务页面中使用 -->
<template>
  <ElxPageHeader auto show-back>
    <router-view />
  </ElxPageHeader>
</template>

<script setup lang="ts">
// 无需手动传 tabs、面包屑
// 只需在路由定义中给子路由标记 meta: { showAs: 'tab', title: '基本信息' }
// 组件自动推导：
//   - 面包屑：useBreadcrumbs(route)
//   - Tab：父路由下所有 meta.showAs==='tab' 的兄弟
//   - 标题：route.meta.title
//   - 激活态：当前 route.name
<\/script>`

/* ---------- Tags 标签展示 ---------- */
const tagsCode = `<template>
  <ElxPageHeader
    title="订单 #2048001"
    subtitle="2026-12-01 创建"
    :tags="tags"
  >
    <p style="padding: 24px 0">订单内容区域</p>
  </ElxPageHeader>
</template>

<script setup lang="ts">
const tags = [
  { text: '待发货', type: 'warning' },
  { text: 'VIP', type: 'danger' },
  { text: '已支付', type: 'success' },
]
<\/script>`

const demoTags: PageHeaderTag[] = [
  { text: '待发货', type: 'warning' },
  { text: 'VIP', type: 'danger' },
  { text: '已支付', type: 'success' },
]

/* ---------- API ---------- */
const propsColumns: ApiColumn[] = [
  { key: 'name', label: '属性', width: '160px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', width: '200px' },
  { key: 'default', label: '默认值', width: '100px' },
]
const propsRows = [
  { name: 'title', desc: '页面主标题', type: 'string', default: "''" },
  { name: 'subtitle', desc: '副标题 / 描述文字', type: 'string', default: "''" },
  { name: 'tags', desc: '标题旁展示的标签列表', type: 'PageHeaderTag[]', default: '[]' },
  { name: 'tabs', desc: '选项卡列表', type: 'PageHeaderTab[]', default: '[]' },
  { name: 'model-value', desc: '当前激活选项卡 name（v-model）', type: 'string', default: "''" },
  { name: 'show-back', desc: '是否显示返回按钮', type: 'boolean', default: 'false' },
  { name: 'sticky', desc: '是否吸顶', type: 'boolean', default: 'false' },
  { name: 'tab-type', desc: '选项卡风格', type: "'' | 'card' | 'border-card'", default: "''" },
  {
    name: 'auto',
    desc: '自动模式：从路由 meta 推导面包屑、Tab、标题，Tab 切换走 router.push',
    type: 'boolean',
    default: 'false',
  },
]

const eventsColumns: ApiColumn[] = [
  { key: 'name', label: '事件', width: '180px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '参数', width: '160px' },
]
const eventsRows = [
  { name: 'update:modelValue', desc: '选项卡切换时触发', params: 'name: string' },
  { name: 'tab-change', desc: '选项卡切换后触发', params: 'name: string' },
  { name: 'back', desc: '点击返回按钮时触发', params: '—' },
]

const slotsColumns: ApiColumn[] = [
  { key: 'name', label: '插槽', width: '140px' },
  { key: 'desc', label: '说明' },
]
const slotsRows = [
  { name: 'breadcrumb', desc: '面包屑区域，显示在标题上方' },
  { name: 'tags', desc: '标签区域（若未传 tags prop 可用插槽自定义）' },
  { name: 'extra', desc: '标题右侧操作区（按钮等）' },
  { name: 'default', desc: '选项卡下方的主体内容' },
]
</script>

<template>
  <h1>PageHeader 页头</h1>
  <p class="doc-desc">带选项卡导航的页面头部组件，适用于详情页、管理后台等场景。</p>

  <h2>基础用法</h2>
  <DemoBlock title="基础用法" :code="basicCode">
    <ElxPageHeader
      v-model="activeTab"
      title="项目管理"
      subtitle="管理所有进行中的项目及其任务分配"
      :tabs="tabs"
      @tab-change="onTabChange"
    >
      <p style="padding: 24px 0; color: #606266">
        当前激活的 Tab：<strong>{{ activeTab }}</strong>
      </p>
    </ElxPageHeader>
  </DemoBlock>

  <h2>带返回与操作</h2>
  <DemoBlock title="带返回与操作" :code="extraCode">
    <ElxPageHeader
      v-model="detailTab"
      title="需求详情 #1024"
      subtitle="最后更新于 2026-11-30"
      show-back
      :tabs="detailTabs"
      @back="onBack"
    >
      <template #extra>
        <ElButton type="primary" size="small">编辑</ElButton>
        <ElButton size="small">删除</ElButton>
      </template>
      <template #breadcrumb>
        <span style="color: #909399; font-size: 13px">首页 / 需求管理 / 详情</span>
      </template>
      <div style="padding: 24px 0; color: #606266">
        当前 Tab：<strong>{{ detailTab }}</strong>
      </div>
    </ElxPageHeader>
  </DemoBlock>

  <h2>Card 样式 + 吸顶</h2>
  <DemoBlock title="Card 样式 + 吸顶" :code="cardCode">
    <ElxPageHeader v-model="cardTab" title="数据看板" tab-type="card" :tabs="cardTabs" sticky>
      <div style="min-height: 80px; padding: 16px 0; color: #606266">{{ cardTab }}</div>
    </ElxPageHeader>
  </DemoBlock>

  <h2>Tags 标签展示</h2>
  <DemoBlock title="Tags 标签展示" :code="tagsCode">
    <ElxPageHeader title="订单 #2048001" subtitle="2026-12-01 创建" :tags="demoTags">
      <p style="padding: 24px 0; color: #606266">订单内容区域</p>
    </ElxPageHeader>
  </DemoBlock>

  <h2>Auto 路由驱动模式</h2>
  <p class="doc-desc">
    设置 <code>auto</code> 后，组件自动集成核心路由模块：面包屑取 <code>useBreadcrumbs()</code>，Tab
    取父路由下 <code>meta.showAs === 'tab'</code> 的兄弟路由，标题取
    <code>route.meta.title</code>，切换走 <code>router.push()</code>。
  </p>
  <DemoBlock title="Auto 模式（仅代码示例）" :code="autoCode">
    <div style="padding: 16px 0; color: #909399; font-size: 13px">
      此模式需配合业务路由表使用，playground 无嵌套 tab 路由，仅展示写法。
    </div>
  </DemoBlock>

  <h2>API</h2>
  <h3>Props</h3>
  <ApiTable :columns="propsColumns" :rows="propsRows" />
  <h3>Events</h3>
  <ApiTable :columns="eventsColumns" :rows="eventsRows" />
  <h3>Slots</h3>
  <ApiTable :columns="slotsColumns" :rows="slotsRows" />
</template>
