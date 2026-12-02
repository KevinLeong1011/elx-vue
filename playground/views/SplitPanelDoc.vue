<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'
import type { SplitPanelSide } from 'elx-vue'

const showBasic = ref(true)
const basicSize = ref(40)

const showVertical = ref(true)

const showCollapse = ref(true)
const collapseSize = ref(35)
const collapseState = ref('未折叠')

function onCollapse(side: SplitPanelSide) {
  collapseState.value = side === 'start' ? '左侧已折叠' : '右侧已折叠'
}

function onExpand(side: SplitPanelSide) {
  collapseState.value = side === 'start' ? '左侧已展开' : '右侧已展开'
}

const showLimit = ref(true)
const limitSize = ref(50)

const basicCode = `<template>
  <div style="height: 260px">
    <ElxSplitPanel v-model:size="size">
      <div class="pane">左侧面板</div>
      <template #second>
        <div class="pane">右侧面板</div>
      </template>
    </ElxSplitPanel>
  </div>
  <p>当前占比：{{ size }}%</p>
</template>

<script setup lang="ts">
const size = ref(40)
<\/script>`

const verticalCode = `<template>
  <ElxSplitPanel direction="vertical" :default-size="60" :divider-size="10">
    <div class="pane">上部面板</div>
    <template #second>
      <div class="pane">下部面板</div>
    </template>
  </ElxSplitPanel>
</template>`

const collapseCode = `<template>
  <ElxSplitPanel
    v-model:size="size"
    collapsible
    @collapse="onCollapse"
    @expand="onExpand"
  >
    <div class="pane">文件树</div>
    <template #second>
      <div class="pane">编辑器</div>
    </template>
  </ElxSplitPanel>
</template>

<script setup lang="ts">
import type { SplitPanelSide } from 'elx-vue'

const size = ref(35)

function onCollapse(side: SplitPanelSide) { /* ... */ }
function onExpand(side: SplitPanelSide) { /* ... */ }
<\/script>`

const limitCode = `<template>
  <ElxSplitPanel v-model:size="size" :min="25" :max="75" storage-key="elx-doc-split-panel">
    <div class="pane">拖不出 25% ~ 75% 范围，刷新后记忆尺寸（双击分隔条复位）</div>
    <template #second>
      <div class="pane">第二面板</div>
    </template>
  </ElxSplitPanel>
</template>

<script setup lang="ts">
const size = ref(50)
<\/script>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '190px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '130px' },
]

const attrRows = [
  {
    name: 'direction',
    desc: "分栏方向：'horizontal' 左右分栏，'vertical' 上下分栏",
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
  },
  {
    name: 'size (v-model)',
    desc: '第一面板占比（百分比），折叠时对外同步 0 / 100',
    type: 'number',
    default: '—',
  },
  { name: 'default-size', desc: '初始占比，双击分隔条也复位到该值', type: 'number', default: '50' },
  { name: 'min', desc: '拖动时第一面板的最小占比（百分比）', type: 'number', default: '0' },
  { name: 'max', desc: '拖动时第一面板的最大占比（百分比）', type: 'number', default: '100' },
  {
    name: 'step',
    desc: '分隔条获得焦点后，方向键每次调整的步进（百分比）',
    type: 'number',
    default: '2',
  },
  {
    name: 'draggable',
    desc: '是否允许拖动分隔条（禁用后双击、键盘也无效）',
    type: 'boolean',
    default: 'true',
  },
  {
    name: 'collapsible',
    desc: '是否在分隔条上显示两侧折叠按钮',
    type: 'boolean',
    default: 'false',
  },
  { name: 'divider-size', desc: '分隔条粗细（px）', type: 'number', default: '6' },
  {
    name: 'storage-key',
    desc: '传入后将分栏尺寸与折叠态持久化到 localStorage，刷新后恢复',
    type: 'string',
    default: '—',
  },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '190px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  { name: 'update:size', desc: '占比变化时触发（拖动中持续触发）', params: '(size: number)' },
  { name: 'resize-start', desc: '开始拖动分隔条时触发', params: '—' },
  { name: 'resize', desc: '拖动结束时触发', params: '(size: number)' },
  { name: 'collapse', desc: '某一侧被折叠时触发', params: "(side: 'start' | 'end')" },
  { name: 'expand', desc: '某一侧从折叠恢复时触发', params: "(side: 'start' | 'end')" },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '190px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [
  { name: 'default', desc: '第一面板内容' },
  { name: 'second', desc: '第二面板内容' },
]
</script>

<template>
  <div>
    <h1>SplitPanel 分栏面板</h1>
    <p class="docs-lead">
      两面板可拖拽分栏布局：分隔条支持鼠标/触屏拖动、双击复位与键盘调整，
      可设置占比上下限、折叠两侧面板，并可通过 <code>storage-key</code> 记忆用户布局。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="默认左右分栏，<code>v-model:size</code> 双向绑定第一面板的占比（百分比），拖动时实时同步。"
      :code="basicCode"
    >
      <div class="demo-row">
        <ElSwitch v-model="showBasic" inline-prompt active-text="显" inactive-text="隐" />
        <span>当前占比：{{ basicSize }}%</span>
      </div>
      <div v-if="showBasic" class="demo-frame">
        <ElxSplitPanel v-model:size="basicSize">
          <div class="pane is-a">左侧面板</div>
          <template #second>
            <div class="pane is-b">右侧面板</div>
          </template>
        </ElxSplitPanel>
      </div>
    </DemoBlock>

    <h2>垂直分栏</h2>
    <DemoBlock
      title="垂直分栏"
      description='<code>direction="vertical"</code> 切换为上下分栏，<code>divider-size</code> 可加粗分隔条。'
      :code="verticalCode"
    >
      <div class="demo-row">
        <ElSwitch v-model="showVertical" inline-prompt active-text="显" inactive-text="隐" />
      </div>
      <div v-if="showVertical" class="demo-frame">
        <ElxSplitPanel direction="vertical" :default-size="60" :divider-size="10">
          <div class="pane is-a">上部面板</div>
          <template #second>
            <div class="pane is-b">下部面板</div>
          </template>
        </ElxSplitPanel>
      </div>
    </DemoBlock>

    <h2>折叠面板</h2>
    <DemoBlock
      title="折叠面板"
      description="<code>collapsible</code> 在分隔条上显示两个折叠按钮：折叠后另一侧仍可见内容，再次点击恢复折叠前占比；拖动或双击分隔条也会解除折叠。"
      :code="collapseCode"
    >
      <div class="demo-row">
        <ElSwitch v-model="showCollapse" inline-prompt active-text="显" inactive-text="隐" />
        <span>状态：{{ collapseState }}（占比 {{ collapseSize }}%）</span>
      </div>
      <div v-if="showCollapse" class="demo-frame">
        <ElxSplitPanel
          v-model:size="collapseSize"
          collapsible
          @collapse="onCollapse"
          @expand="onExpand"
        >
          <div class="pane is-a">文件树</div>
          <template #second>
            <div class="pane is-b">编辑器</div>
          </template>
        </ElxSplitPanel>
      </div>
    </DemoBlock>

    <h2>范围限制与布局记忆</h2>
    <DemoBlock
      title="范围限制与布局记忆"
      description="<code>min</code> / <code>max</code> 限制拖动范围；<code>storage-key</code> 将尺寸与折叠态存入 localStorage，刷新后恢复；双击分隔条复位到默认占比。分隔条聚焦后还可使用方向键 / Home / End 调整。"
      :code="limitCode"
    >
      <div class="demo-row">
        <ElSwitch v-model="showLimit" inline-prompt active-text="显" inactive-text="隐" />
        <ElButton size="small" @click="ElMessage.info('刷新页面后尺寸保持不变')">试试刷新</ElButton>
        <span>当前占比：{{ limitSize }}%</span>
      </div>
      <div v-if="showLimit" class="demo-frame">
        <ElxSplitPanel
          v-model:size="limitSize"
          :min="25"
          :max="75"
          storage-key="elx-doc-split-panel"
        >
          <div class="pane is-a">拖动范围被限制在 25% ~ 75%</div>
          <template #second>
            <div class="pane is-b">第二面板</div>
          </template>
        </ElxSplitPanel>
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

<style scoped>
.demo-frame {
  height: 260px;
  overflow: hidden;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.pane {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 14px;
}

.pane.is-a {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}

.pane.is-b {
  color: var(--el-text-color-regular);
  background: var(--el-fill-color-light);
}
</style>
