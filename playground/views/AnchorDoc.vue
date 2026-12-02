<script setup lang="ts">
import { ref } from 'vue'
import { ElButton } from 'element-plus'
import { ElxAnchor } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

/* ---------- 基础用法 ---------- */

const basicCode = `<template>
  <div class="wrap">
    <!-- 内容侧只管声明锚点，不写 id、不配 href -->
    <div class="stage">
      <section v-anchor:basic="'intro'">
        <h4>介绍</h4>
        <p>ElxAnchor 通过 v-anchor 指令自动收集锚点...</p>
      </section>
      <section v-anchor:basic="{ key: 'install', title: '安装' }">...</section>
      <section v-anchor:basic="{ key: 'install-npm', title: 'npm 安装', level: 2 }">...</section>
      <section v-anchor:basic="{ key: 'concept', title: '核心概念' }">...</section>
      <section v-anchor:basic="{ key: 'faq', title: '常见问题', order: 10 }">...</section>
    </div>

    <!-- 导航侧零配置：容器自动探测，滚动高亮自动计算 -->
    <ElxAnchor ns="basic" />
  </div>
</template>

<script setup lang="ts">
import { ElxAnchor } from 'elx-vue'
<\/script>`

/* ---------- 吸顶修正 ---------- */

const stickyCode = `<template>
  <div class="stage">
    <!-- 容器内有一个 48px 高的吸顶头部 -->
    <div class="sticky-header">帮助中心（吸顶）</div>
    <section v-anchor:sticky="'hot'">...</section>
    <section v-anchor:sticky="'order'">...</section>
    <section v-anchor:sticky="'pay'">...</section>
  </div>

  <!-- offset 让定位与高亮基准线整体下移，避开吸顶头部 -->
  <ElxAnchor ns="sticky" :offset="48" @change="onActive" />
</template>`

const stickyActive = ref('')

/* ---------- 动态目标 ---------- */

interface DynSection {
  key: string
  title: string
}

const dynSections = ref<DynSection[]>([
  { key: 'd1', title: '第一章' },
  { key: 'd2', title: '第二章' },
])
const dynShowExtra = ref(false)
let dynSeq = 2

function addSection() {
  dynSeq += 1
  dynSections.value.push({ key: `d${dynSeq}`, title: `第${dynSeq}章` })
}

function removeSection() {
  dynSections.value.pop()
}

const dynamicCode = `<template>
  <ElButton @click="add">追加章节</ElButton>
  <ElButton @click="remove">移除末尾章节</ElButton>
  <ElButton @click="extra = !extra">切换附录</ElButton>

  <div class="stage">
    <section
      v-for="sec in sections"
      :key="sec.key"
      v-anchor:dyn="{ key: sec.key, title: sec.title }"
    >{{ sec.title }}</section>
    <section v-if="extra" v-anchor:dyn="{ key: 'appendix', title: '附录' }">附录</section>
  </div>

  <ElxAnchor ns="dyn" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const sections = ref([
  { key: 'd1', title: '第一章' },
  { key: 'd2', title: '第二章' },
])
const extra = ref(false)
<\/script>`

/* ---------- useAnchor ---------- */

const hookCode = `<script setup lang="ts">
import { useAnchor } from 'elx-vue'

const { links, active, scrollTo } = useAnchor({ ns: 'basic', offset: 56 })

// 自由渲染：横向面包屑、侧栏分组菜单等
<\/script>`

/* ---------- API ---------- */

const propsColumns: ApiColumn[] = [
  { key: 'name', label: '参数', code: true, width: '180px' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '110px' },
  { key: 'desc', label: '说明' },
]
const propsRows = [
  { name: 'ns', desc: '命名空间，对应 v-anchor 的指令参数', type: 'string', default: "'default'" },
  {
    name: 'container',
    desc: '滚动容器（元素或选择器）；缺省时从锚点向上自动探测最近的可滚动祖先，兜底页面根滚动器',
    type: 'HTMLElement | string',
    default: '—',
  },
  {
    name: 'offset',
    desc: '吸顶修正：容器顶部被固定头部遮挡的高度（px），同时作用于高亮基准线与点击定位',
    type: 'number',
    default: '0',
  },
  {
    name: 'active',
    desc: '受控激活项（v-model:active），不传时由内部 scroll-spy 驱动',
    type: 'string',
    default: '—',
  },
]

const eventsColumns: ApiColumn[] = [
  { key: 'name', label: '事件', width: '180px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '参数', width: '140px' },
]
const eventsRows = [
  { name: 'change', desc: '激活锚点变化时触发（点击与滚动监听均会）', params: 'key: string' },
  { name: 'update:active', desc: 'v-model:active 写回', params: 'key: string' },
]

const slotsColumns: ApiColumn[] = [
  { key: 'name', label: '插槽', width: '140px' },
  { key: 'desc', label: '说明' },
]
const slotsRows = [
  { name: 'item', desc: '自定义导航项内容，作用域参数为 { link }（key/title/level）' },
]

const directiveColumns: ApiColumn[] = [
  { key: 'name', label: '写法', code: true, width: '280px' },
  { key: 'desc', label: '说明' },
]
const directiveRows = [
  { name: "v-anchor:ns='key'", desc: '字符串简写，导航标题回退为 key' },
  {
    name: 'v-anchor:ns="{ key, title, order, level }"',
    desc: '对象写法：title 为导航标题，order 排序权重（默认 0），level 取 1/2 表示二级缩进项',
  },
  { name: '指令参数 ns', desc: '命名空间，同一页面多套锚点导航互不干扰；缺省为 default' },
]

const hookColumns: ApiColumn[] = [
  { key: 'name', label: '返回值', code: true, width: '180px' },
  { key: 'desc', label: '说明' },
]
const hookRows = [
  { name: 'links', desc: '归一化后的导航项列表（按 order → 注册序号），可直接渲染自定义导航' },
  { name: 'active', desc: '当前激活的锚点 key（ref）' },
  { name: 'containerEl', desc: '实际生效的滚动容器（自动探测或显式传入）' },
  { name: 'scrollTo(key)', desc: '滚动到指定锚点，自动应用 offset 修正' },
  { name: 'refresh()', desc: '手动重算高亮（容器内容尺寸变化后调用）' },
  { name: 'registry()', desc: '取得命名空间注册表，可直接 add/remove 锚点（如属性选择器场景）' },
]
</script>

<template>
  <h1>Anchor 锚点导航</h1>
  <p class="doc-desc">
    基于
    <code>v-anchor</code>
    指令的锚点导航：目标区块声明式登记，导航列表、滚动容器与高亮态全部自动推导， 无需手写
    <code>id</code> / <code>href</code> 配对，也不要求把导航放进特定的滚动容器。
  </p>

  <h2>基础用法</h2>
  <p class="doc-desc">
    指令标记目标区块，<code>ElxAnchor</code> 放在任意位置即可——它会自动从锚点向上探测
    <code>.anchor-stage</code> 这个滚动容器，并用 IntersectionObserver + 滚动位置计算高亮。
  </p>
  <DemoBlock title="基础用法" :code="basicCode">
    <div class="anchor-flex">
      <div class="anchor-stage">
        <section v-anchor:basic="'intro'" class="anchor-sec">
          <h4>介绍</h4>
          <p>
            ElxAnchor 通过 v-anchor 指令自动收集锚点注册表（与 ElxTour 同构的命名空间 + revision
            机制），导航项按注册顺序生成。
          </p>
        </section>
        <section v-anchor:basic="{ key: 'install', title: '安装' }" class="anchor-sec">
          <h4>安装</h4>
          <p>pnpm add elx-vue，随后按需引入组件与指令。</p>
        </section>
        <section
          v-anchor:basic="{ key: 'install-npm', title: 'npm 安装', level: 2 }"
          class="anchor-sec"
        >
          <h4>npm 安装</h4>
          <p>npm install elx-vue 亦可，包发布为 es / umd 双格式。</p>
        </section>
        <section v-anchor:basic="{ key: 'concept', title: '核心概念' }" class="anchor-sec">
          <h4>核心概念</h4>
          <p>命名空间隔离多套导航；目标后挂载（v-if、异步组件）时导航自动补上，卸载后自动移除。</p>
        </section>
        <section v-anchor:basic="{ key: 'faq', title: '常见问题', order: 10 }" class="anchor-sec">
          <h4>常见问题</h4>
          <p>order 权重可打乱注册顺序排列导航，同权重仍按注册先后。</p>
        </section>
      </div>
      <ElxAnchor ns="basic" class="anchor-nav" />
    </div>
  </DemoBlock>

  <h2>吸顶修正</h2>
  <p class="doc-desc">
    滚动容器顶部存在固定头部时，用
    <code>offset</code> 下移高亮基准线与定位落点，避免目标标题被遮挡或高亮晚一拍。
  </p>
  <DemoBlock title="吸顶修正" :code="stickyCode">
    <div class="anchor-flex">
      <div class="anchor-stage">
        <div class="anchor-sticky">帮助中心（吸顶）</div>
        <section v-anchor:sticky="'hot'" class="anchor-sec">
          <h4>热门问题</h4>
          <p>吸顶头部高 48px，offset 设为 48 后，滚动到本节上沿时才会点亮导航项。</p>
        </section>
        <section v-anchor:sticky="{ key: 'order', title: '订单问题' }" class="anchor-sec">
          <h4>订单问题</h4>
          <p>点击导航定位同样会预留 48px，标题恰好停在吸顶头下方。</p>
        </section>
        <section v-anchor:sticky="{ key: 'pay', title: '支付问题' }" class="anchor-sec">
          <h4>支付问题</h4>
          <p>平滑滚动期间高亮锁定在点击项，不会中途掠过其他条目。</p>
        </section>
      </div>
      <div class="anchor-side">
        <ElxAnchor ns="sticky" :offset="48" @change="stickyActive = $event" />
        <p class="anchor-active-hint">当前：{{ stickyActive || '—' }}</p>
      </div>
    </div>
  </DemoBlock>

  <h2>动态目标</h2>
  <p class="doc-desc">
    目标区块来自 <code>v-for</code>、<code>v-if</code> 或异步渲染时，注册表的 revision
    机制会让导航列表自动增删，无需手动同步。
  </p>
  <DemoBlock title="动态目标" :code="dynamicCode">
    <div class="anchor-flex">
      <div>
        <div class="anchor-tools">
          <ElButton size="small" @click="addSection">追加章节</ElButton>
          <ElButton size="small" @click="removeSection">移除末尾章节</ElButton>
          <ElButton
            size="small"
            :type="dynShowExtra ? 'primary' : 'default'"
            @click="dynShowExtra = !dynShowExtra"
          >
            切换附录
          </ElButton>
        </div>
        <div class="anchor-stage anchor-stage--short">
          <section
            v-for="sec in dynSections"
            :key="sec.key"
            v-anchor:dyn="{ key: sec.key, title: sec.title }"
            class="anchor-sec"
          >
            <h4>{{ sec.title }}</h4>
            <p>该区块由 v-for 渲染，增删后右侧导航即时更新。</p>
          </section>
          <section
            v-if="dynShowExtra"
            v-anchor:dyn="{ key: 'appendix', title: '附录' }"
            class="anchor-sec"
          >
            <h4>附录</h4>
            <p>v-if 控制的区块，隐藏期间不会出现在导航里。</p>
          </section>
        </div>
      </div>
      <ElxAnchor ns="dyn" class="anchor-nav" />
    </div>
  </DemoBlock>

  <h2>搭配 useAnchor</h2>
  <p class="doc-desc">
    不想用内置导航时，<code>useAnchor</code>
    暴露链接列表与激活态，可自由渲染（如横向面包屑、侧栏分组菜单）。
  </p>
  <DemoBlock title="useAnchor（仅代码示例）" :code="hookCode" lang="ts">
    <div style="padding: 8px 0; color: #909399; font-size: 13px">
      基础用法的导航即由该组合式函数驱动，此处仅展示写法。
    </div>
  </DemoBlock>

  <h2>API</h2>
  <h3>Props</h3>
  <ApiTable :columns="propsColumns" :rows="propsRows" />
  <h3>Events</h3>
  <ApiTable :columns="eventsColumns" :rows="eventsRows" />
  <h3>Slots</h3>
  <ApiTable :columns="slotsColumns" :rows="slotsRows" />
  <h3>v-anchor 指令</h3>
  <ApiTable :columns="directiveColumns" :rows="directiveRows" />
  <h3>useAnchor</h3>
  <ApiTable :columns="hookColumns" :rows="hookRows" />
</template>

<style scoped>
.anchor-flex {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.anchor-stage {
  flex: 1;
  min-width: 0;
  height: 320px;
  overflow-y: auto;
  padding: 0 16px 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  overscroll-behavior: contain;
}

.anchor-stage--short {
  height: 260px;
}

.anchor-sec {
  min-height: 170px;
  padding-top: 4px;
}

.anchor-sec h4 {
  margin: 12px 0 8px;
  font-size: 15px;
  color: var(--el-text-color-primary);
}

.anchor-sec p {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--el-text-color-secondary);
}

.anchor-nav,
.anchor-side {
  width: 150px;
  flex-shrink: 0;
}

.anchor-side {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.anchor-active-hint {
  margin: 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.anchor-sticky {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  height: 48px;
  margin: 0 -16px;
  padding: 0 16px;
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  font-size: 14px;
  font-weight: 600;
}

.anchor-tools {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}
</style>
