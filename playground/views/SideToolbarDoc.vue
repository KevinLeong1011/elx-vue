<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'
import type { SideToolbarHideTrigger, SideToolbarSide } from 'elx-vue'

const showBasic = ref(true)
const expanded = ref(true)

const showPosition = ref(true)
const side = ref<SideToolbarSide>('left')
const offset = ref(120)

const showAutoHide = ref(true)
const autoHide = ref(true)
const hideTrigger = ref<SideToolbarHideTrigger>('hover')
const hideDelay = ref(800)
const autoHideExpanded = ref(false)

const showDrag = ref(true)
const dragPosition = ref('')

function onDragEnd(pos: { x: number; y: number }) {
  dragPosition.value = `x: ${Math.round(pos.x)}, y: ${Math.round(pos.y)}`
}

function onAction(name: string) {
  ElMessage.success(`点击了「${name}」`)
}

function toTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const basicCode = `<template>
  <ElxSideToolbar>
    <button class="demo-tool" @click="onAction('首页')">首页</button>
    <button class="demo-tool" @click="toTop">顶部</button>
    <button class="demo-tool" @click="onAction('帮助')">帮助</button>
  </ElxSideToolbar>
</template>`

const positionCode = `<template>
  <ElxRadioGroup v-model="side">
    <ElRadioButton value="left">左侧</ElRadioButton>
    <ElRadioButton value="right">右侧</ElRadioButton>
  </ElxRadioGroup>
  <ElSlider v-model="offset" :min="60" :max="400" style="width: 180px" />

  <ElxSideToolbar :side="side" :offset="offset">
    <!-- 工具栏内容完全自定义 -->
  </ElxSideToolbar>
</template>

<script setup lang="ts">
// offset 为距视口顶部的像素值，缺省 'center' 垂直居中
const side = ref<'left' | 'right'>('left')
const offset = ref(120)
<\/script>`

const autoHideCode = `<template>
  <ElSwitch v-model="autoHide" />
  <ElRadioGroup v-model="hideTrigger">
    <ElRadioButton value="hover">悬停展开</ElRadioButton>
    <ElRadioButton value="click">点击展开</ElRadioButton>
  </ElRadioGroup>

  <ElxSideToolbar
    v-model:expanded="expanded"
    :auto-hide="autoHide"
    :hide-trigger="hideTrigger"
    :hide-delay="800"
  >
    <!-- 内容 -->
  </ElxSideToolbar>
</template>

<script setup lang="ts">
const expanded = ref(false)
const autoHide = ref(true)
const hideTrigger = ref<'hover' | 'click'>('hover')
<\/script>`

const dragCode = `<template>
  <ElxSideToolbar storage-key="elx-doc-side-toolbar" @drag-end="onDragEnd">
    <!-- 内容 -->
  </ElxSideToolbar>
  <p>拖动后坐标：{{ dragPosition || '未拖动' }}</p>
</template>

<script setup lang="ts">
import type { SideToolbarPosition } from 'elx-vue'

const dragPosition = ref('')

function onDragEnd(pos: SideToolbarPosition) {
  dragPosition.value = \`x: \${Math.round(pos.x)}, y: \${Math.round(pos.y)}\`
}
<\/script>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '190px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '130px' },
]

const attrRows = [
  {
    name: 'side',
    desc: '默认停靠的视口边缘，变更后重新停靠（覆盖拖动位置）',
    type: "'left' | 'right'",
    default: "'right'",
  },
  {
    name: 'offset',
    desc: "纵向默认位置：'center' 垂直居中，或距视口顶部的像素值",
    type: 'number | string',
    default: "'center'",
  },
  { name: 'edge-gap', desc: '与视口边缘及上下边界的间距（px）', type: 'number', default: '16' },
  { name: 'draggable', desc: '是否显示拖动手柄并允许拖动位置', type: 'boolean', default: 'true' },
  {
    name: 'auto-hide',
    desc: '是否自动隐藏：闲置时收缩到边缘，仅露出展开手柄',
    type: 'boolean',
    default: 'false',
  },
  {
    name: 'hide-trigger',
    desc: "自动隐藏后重新展开的触发方式（'click' 时仅点击手柄展开）",
    type: "'hover' | 'click'",
    default: "'hover'",
  },
  { name: 'hide-delay', desc: '鼠标离开后收缩的延迟（ms）', type: 'number', default: '600' },
  {
    name: 'expanded (v-model)',
    desc: '展开状态，自动隐藏收缩时为 false',
    type: 'boolean',
    default: 'true',
  },
  {
    name: 'storage-key',
    desc: '传入后将用户拖动到的位置持久化到 localStorage，刷新后恢复',
    type: 'string',
    default: '—',
  },
  { name: 'z-index', desc: '层级', type: 'number', default: '2000' },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '190px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  { name: 'update:expanded', desc: '展开状态变化时触发', params: '(expanded: boolean)' },
  { name: 'drag-start', desc: '开始拖动时触发', params: '—' },
  { name: 'drag-end', desc: '拖动结束时触发（已钳制到视口内）', params: '(position: { x, y })' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '190px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [{ name: 'default', desc: '工具栏内容，纵向排列，可放置任意自定义节点' }]
</script>

<template>
  <div>
    <h1>SideToolbar 侧边工具栏</h1>
    <p class="docs-lead">
      固定在视口边缘的浮动工具栏：可设置默认停靠边缘与纵向位置、拖拽调整并记忆位置、
      闲置自动收缩到边缘，内部内容完全通过默认插槽自定义。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="默认停靠在视口右侧垂直居中，默认插槽内放任意自定义内容。当前文档页右侧即可看到效果。"
      :code="basicCode"
    >
      <div class="demo-row">
        <ElSwitch v-model="showBasic" inline-prompt active-text="显" inactive-text="隐" />
        <ElSwitch
          v-model="expanded"
          inline-prompt
          active-text="展"
          inactive-text="收"
          :disabled="!showBasic"
        />
      </div>
      <ElxSideToolbar v-if="showBasic" v-model:expanded="expanded">
        <button type="button" class="demo-tool" @click="onAction('首页')">首页</button>
        <button type="button" class="demo-tool" @click="toTop">顶部</button>
        <button type="button" class="demo-tool" @click="onAction('帮助')">帮助</button>
      </ElxSideToolbar>
    </DemoBlock>

    <h2>默认位置</h2>
    <DemoBlock
      title="默认位置"
      description="通过 <code>side</code> 设置停靠边缘，<code>offset</code> 设置纵向位置（像素值或默认的垂直居中）。切换 <code>side</code> 会重新停靠。"
      :code="positionCode"
    >
      <div class="demo-row">
        <ElRadioGroup v-model="side">
          <ElRadioButton value="left">左侧</ElRadioButton>
          <ElRadioButton value="right">右侧</ElRadioButton>
        </ElRadioGroup>
        <ElSlider v-model="offset" :min="60" :max="500" style="width: 180px" />
      </div>
      <ElxSideToolbar v-if="showPosition" :side="side" :offset="offset">
        <button type="button" class="demo-tool" @click="onAction('消息')">消息</button>
        <button type="button" class="demo-tool" @click="onAction('收藏')">收藏</button>
      </ElxSideToolbar>
    </DemoBlock>

    <h2>自动隐藏</h2>
    <DemoBlock
      title="自动隐藏"
      description="<code>auto-hide</code> 开启后工具栏收缩到边缘，仅露出带箭头的展开手柄；<code>hide-trigger</code> 决定悬停还是点击展开，<code>hide-delay</code> 控制离开后多久收回。"
      :code="autoHideCode"
    >
      <div class="demo-row">
        <ElSwitch v-model="showAutoHide" inline-prompt active-text="显" inactive-text="隐" />
        <ElSwitch v-model="autoHide" active-text="自动隐藏" />
        <ElRadioGroup v-model="hideTrigger">
          <ElRadioButton value="hover">悬停展开</ElRadioButton>
          <ElRadioButton value="click">点击展开</ElRadioButton>
        </ElRadioGroup>
        <span>当前状态：{{ autoHideExpanded ? '展开' : '已收缩' }}</span>
      </div>
      <ElxSideToolbar
        v-if="showAutoHide"
        v-model:expanded="autoHideExpanded"
        :auto-hide="autoHide"
        :hide-trigger="hideTrigger"
        :hide-delay="hideDelay"
        side="right"
        :offset="320"
      >
        <button type="button" class="demo-tool" @click="onAction('客服')">客服</button>
        <button type="button" class="demo-tool" @click="onAction('反馈')">反馈</button>
        <button type="button" class="demo-tool" @click="toTop">顶部</button>
      </ElxSideToolbar>
    </DemoBlock>

    <h2>拖动与位置记忆</h2>
    <DemoBlock
      title="拖动与位置记忆"
      description="按住顶部的六点和手柄可自由拖动，位置自动钳制在视口内；传入 <code>storage-key</code> 后刷新页面仍会恢复拖动后的位置。"
      :code="dragCode"
    >
      <div class="demo-row">
        <ElSwitch v-model="showDrag" inline-prompt active-text="显" inactive-text="隐" />
        <span>拖动后坐标：{{ dragPosition || '未拖动' }}</span>
      </div>
      <ElxSideToolbar
        v-if="showDrag"
        storage-key="elx-doc-side-toolbar"
        side="left"
        :offset="420"
        @drag-end="onDragEnd"
      >
        <button type="button" class="demo-tool" @click="onAction('画笔')">画笔</button>
        <button type="button" class="demo-tool" @click="onAction('橡皮')">橡皮</button>
      </ElxSideToolbar>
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
.demo-tool {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  font-size: 12px;
  color: var(--el-text-color-regular);
  cursor: pointer;
  background: transparent;
  border: none;
  border-radius: 10px;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
}

.demo-tool:hover {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}
</style>
