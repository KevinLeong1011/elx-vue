<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ElRadioButton, ElRadioGroup, ElSwitch, ElTag } from 'element-plus'
import type { FlexAlign, FlexDirection, FlexGap, FlexJustify, FlexResponsive } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

/* ---------- 对齐 ---------- */

const justify = ref<FlexJustify>('between')
const align = ref<FlexAlign>('center')

const justifyOptions: FlexJustify[] = ['start', 'end', 'center', 'between', 'around', 'evenly']
const alignOptions: FlexAlign[] = ['start', 'end', 'center', 'baseline', 'stretch']

/* ---------- 间距 ---------- */

const gap = ref<FlexGap>('middle')

const gapOptions: Array<{ value: FlexGap; label: string }> = [
  { value: 0, label: '0' },
  { value: 'small', label: 'small' },
  { value: 'middle', label: 'middle' },
  { value: 'large', label: 'large' },
  { value: '4px 20px', label: '4px 20px' },
]

const gapBlocks = ['区块 A', '区块 B', '区块 C', '区块 D', '区块 E', '区块 F', '区块 G']

/* ---------- 方向与换行 ---------- */

const direction = ref<FlexDirection>('row')
const wrap = ref(true)

const directionOptions: FlexDirection[] = ['row', 'row-reverse', 'column', 'column-reverse']

/* ---------- 子项伸缩 ---------- */

const fillMain = ref(true)
const asideBasis = ref(120)
const orderMode = ref(false)

/* ---------- 响应式断点 ---------- */

const viewport = ref(0)

function onResize() {
  viewport.value = window.innerWidth
}

onMounted(() => {
  onResize()
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
})

const breakpoint = computed(() => {
  if (viewport.value >= 1200) return 'lg'
  if (viewport.value >= 992) return 'md'
  if (viewport.value >= 768) return 'sm'
  return '默认（< 768px）'
})

const sm: FlexResponsive = { direction: 'column', gap: 'small' }
const md: FlexResponsive = { direction: 'row', gap: 'middle' }
const lg: FlexResponsive = { gap: 'large', align: 'center' }

/* ---------- 示例源码 ---------- */

const basicCode = `<template>
  <ElxRadioGroup v-model="justify">
    <ElRadioButton v-for="j in justifyOptions" :key="j" :value="j">{{ j }}</ElRadioButton>
  </ElxRadioGroup>

  <!-- 一行两端分布 + 垂直居中，无需再写 display:flex 与各类 align 样式 -->
  <ElxFlex justify="between" align="center" :gap="12">
    <span>用户管理</span>
    <div>
      <ElButton>导入</ElButton>
      <ElButton type="primary">新建</ElButton>
    </div>
  </ElxFlex>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElxFlex } from 'elx-vue'
const justify = ref('between')
<\/script>`

const gapCode = `<template>
  <ElxRadioGroup v-model="gap">
    <ElRadioButton v-for="item in options" :key="String(item.value)" :value="item.value">
      {{ item.label }}
    </ElRadioButton>
  </ElxRadioGroup>

  <!-- gap 支持预设名、数字（按 px）与 "行距 列距" 双值；双值在 wrap 换行时管住行间距 -->
  <ElxFlex :gap="gap" wrap>
    <div v-for="name in blocks" :key="name" class="box">{{ name }}</div>
  </ElxFlex>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElxFlex } from 'elx-vue'
const gap = ref('middle')
const blocks = ['区块 A', '区块 B', '区块 C', '区块 D', '区块 E', '区块 F', '区块 G']
<\/script>`

const directionCode = `<template>
  <ElxRadioGroup v-model="direction">
    <ElRadioButton v-for="d in directions" :key="d" :value="d">{{ d }}</ElRadioButton>
  </ElxRadioGroup>
  <ElxSwitch v-model="wrap" active-text="wrap" />

  <ElxFlex :direction="direction" :wrap="wrap" :gap="10" style="min-height: 160px">
    <div v-for="n in 3" :key="n" class="box">{{ n }}</div>
  </ElxFlex>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElxFlex } from 'elx-vue'
const direction = ref('row')
const wrap = ref(true)
const directions = ['row', 'row-reverse', 'column', 'column-reverse']
<\/script>`

const itemCode = `<template>
  <div class="demo-row">
    <ElxSwitch v-model="fillMain" active-text="主区 fill" />
    <span>侧栏 basis：</span>
    <ElInputNumber v-model="asideBasis" :min="60" :max="240" :step="20" />
    <ElxSwitch v-model="orderMode" active-text="order 重排" />
  </div>

  <ElxFlex :gap="10" align="stretch">
    <!-- 固定宽度标签：不参与伸缩 -->
    <ElxFlexItem :grow="0" :basis="90">
      <div class="box">标签</div>
    </ElxFlexItem>
    <!-- fill = flex: 1 1 0，吃掉全部剩余空间 -->
    <ElxFlexItem :fill="fillMain" :grow="fillMain ? 0 : 1">
      <div class="box">主区 {{ fillMain ? 'fill' : 'grow=1' }}</div>
    </ElxFlexItem>
    <ElxFlexItem :basis="asideBasis">
      <div class="box">侧栏 {{ asideBasis }}px</div>
    </ElxFlexItem>
    <!-- 仅视觉重排到最前，DOM 顺序不变 -->
    <ElxFlexItem :grow="0" :order="orderMode ? -1 : 0">
      <div class="box">{{ orderMode ? 'order:-1 置顶' : '按钮' }}</div>
    </ElxFlexItem>
  </ElxFlex>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElxFlex, ElxFlexItem } from 'elx-vue'
const fillMain = ref(true)
const asideBasis = ref(120)
const orderMode = ref(false)
<\/script>`

const responsiveCode = `<template>
  <p>当前视口 {{ viewport }}px，命中 {{ breakpoint }}</p>

  <ElxFlex
    direction="column"
    :gap="8"
    :sm="{ direction: 'column', gap: 'small' }"
    :md="{ direction: 'row', gap: 'middle' }"
    :lg="{ gap: 'large', align: 'center' }"
  >
    <ElxFlexItem v-for="n in 3" :key="n" fill>
      <div class="box">{{ n }}</div>
    </ElxFlexItem>
  </ElxFlex>
</template>

<!--
  逐级回落：md 起效后 lg 未声明 direction，故沿用 md 的 row；
  gap 则在 lg 被替换为 large，align 到 lg 才生效
-->

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElxFlex, ElxFlexItem } from 'elx-vue'
const viewport = ref(0)
onMounted(() => window.addEventListener('resize', () => (viewport.value = window.innerWidth)))
<\/script>`

const overflowCode = `<template>
  <!-- ElxFlexItem 自带 min-width: 0，长文本可正常收缩省略；裸 div 会被内容撑破 -->
  <ElxFlex :gap="10" align="center">
    <div class="box">固定</div>
    <ElxFlexItem grow>
      <p class="ellipsis">
        超长文本超长文本超长文本超长文本超长文本超长文本超长文本超长文本
      </p>
    </ElxFlexItem>
    <div class="box">操作</div>
  </ElxFlex>
</template>

<script setup lang="ts">
import { ElxFlex, ElxFlexItem } from 'elx-vue'
<\/script>

<style scoped>
.ellipsis {
  margin: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>`

/* ---------- API 表 ---------- */

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '170px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '210px' },
  { key: 'default', label: '默认值', code: true, width: '120px' },
]

const flexAttrRows = [
  {
    name: 'direction',
    desc: '主轴方向，直接对应 flex-direction',
    type: "'row' | 'row-reverse' | 'column' | 'column-reverse'",
    default: "'row'",
  },
  {
    name: 'wrap',
    desc: '换行，布尔值等价于 wrap / nowrap',
    type: "boolean / 'nowrap' | 'wrap' | 'wrap-reverse'",
    default: 'false',
  },
  {
    name: 'justify',
    desc: '主轴对齐（justify-content）；between / around / evenly 会自动转为 space-*，也可直接写完整 CSS 值',
    type: "'start' | 'end' | 'center' | 'between' | 'around' | 'evenly' | …",
    default: '—',
  },
  {
    name: 'align',
    desc: '交叉轴对齐（align-items）',
    type: "'start' | 'end' | 'center' | 'baseline' | 'stretch'",
    default: '—',
  },
  {
    name: 'content',
    desc: '多行整体对齐（align-content），配合 wrap 使用，同样支持 between / around / evenly 简写',
    type: "'start' | 'end' | 'center' | 'between' | 'around' | 'stretch'",
    default: '—',
  },
  {
    name: 'gap',
    desc: '间距：数字按 px，字符串原样（支持 "行距 列距" 双值），预设 small/middle/large 对应 8/16/24px',
    type: 'number / string',
    default: '0',
  },
  {
    name: 'inline',
    desc: '使用 inline-flex，容器宽度随内容收缩',
    type: 'boolean',
    default: 'false',
  },
  {
    name: 'sm / md / lg',
    desc: '对应断点起逐项覆盖的取值，未声明的属性沿用低一级结果',
    type: '{ direction, wrap, justify, align, content, gap }',
    default: '—',
  },
]

const itemAttrRows = [
  {
    name: 'grow',
    desc: 'flex-grow，不设置时保持原生 0；写 `grow` 布尔简写等价 grow=1',
    type: 'number / boolean',
    default: '—',
  },
  {
    name: 'shrink',
    desc: 'flex-shrink，不设置时保持原生 1；写 `shrink` 布尔简写等价 shrink=1',
    type: 'number / boolean',
    default: '—',
  },
  {
    name: 'basis',
    desc: 'flex-basis，数字按 px，可用 auto / 百分比',
    type: 'number / string',
    default: '—',
  },
  {
    name: 'fill',
    desc: '语法糖，等价 flex: 1 1 0，占满剩余空间',
    type: 'boolean',
    default: 'false',
  },
  { name: 'order', desc: '视觉排序，无需改动 DOM 顺序', type: 'number', default: '—' },
  {
    name: 'self',
    desc: '单项交叉轴对齐（align-self），覆盖容器 align',
    type: "'auto' | 'start' | 'end' | 'center' | 'baseline' | 'stretch'",
    default: '—',
  },
]

const bpColumns: ApiColumn[] = [
  { key: 'name', label: '属性', width: '170px' },
  { key: 'range', label: '生效宽度', width: '180px' },
  { key: 'desc', label: '说明' },
]

const bpRows = [
  { name: '基础属性', range: '—', desc: '未命中任何断点时生效' },
  { name: 'sm', range: '≥ 768px', desc: '覆盖基础取值，至 md 起效前一直沿用' },
  { name: 'md', range: '≥ 992px', desc: '逐属性覆盖 sm，未声明的沿用 sm' },
  { name: 'lg', range: '≥ 1200px', desc: '逐属性覆盖 md，宽屏最终取值' },
]
</script>

<template>
  <div>
    <h1>Flex 弹性布局</h1>
    <p class="docs-lead">
      Element Plus 没有提供 Flex 布局组件（只有管间距的 <code>ElSpace</code> 与百分比栅格
      <code>ElRow</code> / <code>ElCol</code>），<code>ElxFlex</code> 补齐这一段： 容器用
      <code>direction</code> / <code>justify</code> / <code>align</code> /
      <code>gap</code> 一行声明，子项 <code>ElxFlexItem</code> 直接书写 <code>grow</code> /
      <code>basis</code> / <code>fill</code> / <code>order</code>，并自带
      <code>min-width: 0</code> 解决 flex 子项被长内容撑破的高频问题。断点方案与
      <code>ElxGrid</code> 同构。
    </p>

    <h2>对齐</h2>
    <DemoBlock
      title="主轴与交叉轴对齐"
      description="<code>justify</code> 管主轴、<code>align</code> 管交叉轴，取值与 CSS 一致（<code>between</code> 自动补上 <code>space-between</code> 简写）。切换按钮观察同一组子项的排布变化。"
      :code="basicCode"
    >
      <div class="demo-flex__controls">
        <ElRadioGroup v-model="justify">
          <ElRadioButton v-for="item in justifyOptions" :key="item" :value="item">
            {{ item }}
          </ElRadioButton>
        </ElRadioGroup>
        <ElRadioGroup v-model="align">
          <ElRadioButton v-for="item in alignOptions" :key="item" :value="item">
            {{ item }}
          </ElRadioButton>
        </ElRadioGroup>
      </div>
      <ElxFlex class="demo-flex__stage" :justify="justify" :align="align" :gap="12">
        <div class="demo-flex__box is-tall">高块</div>
        <div class="demo-flex__box">中</div>
        <div class="demo-flex__box is-alt">矮</div>
      </ElxFlex>
    </DemoBlock>

    <h2>间距</h2>
    <DemoBlock
      title="gap 预设与双值"
      description='<code>gap</code> 接受数字（按 px）、<code>small</code> / <code>middle</code> / <code>large</code> 预设（8 / 16 / 24px）以及 <code>"4px 20px"</code> 这类「行距 列距」双值——换行时行间距由第一个值控制，这正是 <code>ElRow</code> 的 <code>gutter</code> 管不到的地方。'
      :code="gapCode"
    >
      <div class="demo-row">
        <ElRadioGroup v-model="gap">
          <ElRadioButton v-for="item in gapOptions" :key="String(item.value)" :value="item.value">
            {{ item.label }}
          </ElRadioButton>
        </ElRadioGroup>
      </div>
      <ElxFlex :gap="gap" wrap>
        <div v-for="name in gapBlocks" :key="name" class="demo-flex__box">{{ name }}</div>
      </ElxFlex>
    </DemoBlock>

    <h2>方向与换行</h2>
    <DemoBlock
      title="direction 与 wrap"
      description="<code>direction</code> 切换主轴，<code>wrap</code> 支持布尔简写与 <code>wrap-reverse</code>。纵向排布时子项天然撑满交叉轴宽度，无需额外样式。"
      :code="directionCode"
    >
      <div class="demo-row">
        <ElRadioGroup v-model="direction">
          <ElRadioButton v-for="item in directionOptions" :key="item" :value="item">
            {{ item }}
          </ElRadioButton>
        </ElRadioGroup>
        <ElSwitch v-model="wrap" active-text="wrap" inline-prompt />
      </div>
      <ElxFlex class="demo-flex__stage" :direction="direction" :wrap="wrap" :gap="10">
        <div v-for="n in 3" :key="n" class="demo-flex__box">{{ n }}</div>
      </ElxFlex>
    </DemoBlock>

    <h2>子项伸缩</h2>
    <DemoBlock
      title="ElxFlexItem：grow / basis / fill / order"
      description="容器只描述整体，子项用 <code>ElxFlexItem</code> 精确描述自己：<code>fill</code> 语法糖吃掉剩余空间、<code>basis</code> 钉住基准宽度（数字按 px）、<code>order</code> 不动 DOM 即可重排、<code>self</code> 单独改对齐。这是 <code>ElSpace</code> 与 <code>ElCol</code> 都提供不了的粒度。"
      :code="itemCode"
    >
      <div class="demo-row">
        <ElSwitch v-model="fillMain" active-text="主区 fill" inline-prompt />
        <ElSwitch v-model="orderMode" active-text="order 重排" inline-prompt />
      </div>
      <ElxFlex :gap="10">
        <ElxFlexItem :grow="0" :basis="90">
          <div class="demo-flex__box">标签 90</div>
        </ElxFlexItem>
        <ElxFlexItem :fill="fillMain" :grow="fillMain ? 0 : 1">
          <div class="demo-flex__box is-primary">主区 {{ fillMain ? 'fill' : 'grow=1' }}</div>
        </ElxFlexItem>
        <ElxFlexItem :basis="asideBasis">
          <div class="demo-flex__box is-alt">侧栏 {{ asideBasis }}px</div>
        </ElxFlexItem>
        <ElxFlexItem :grow="0" :order="orderMode ? -1 : 0">
          <div class="demo-flex__box">{{ orderMode ? 'order -1 置顶' : '操作' }}</div>
        </ElxFlexItem>
      </ElxFlex>
      <div class="demo-row" style="margin-top: 12px">
        <span class="demo-flex__hint">align="end" 时单块改对齐：</span>
        <ElxFlex align="end" :gap="10" class="demo-flex__stage">
          <div class="demo-flex__box is-tall">高块</div>
          <ElxFlexItem self="center">
            <div class="demo-flex__box is-alt">self: center</div>
          </ElxFlexItem>
          <ElxFlexItem self="start">
            <div class="demo-flex__box">self: start</div>
          </ElxFlexItem>
        </ElxFlex>
      </div>
    </DemoBlock>

    <h2>响应式断点</h2>
    <DemoBlock
      title="sm / md / lg 逐项覆盖"
      description="断点属性接收一个对象，只写需要变的属性即可：命中后逐属性回落，未声明的沿用低一级取值。下例窄屏纵向、≥992px 转横向，≥1200px 再把间距放大并垂直居中。缩放窗口观察。"
      :code="responsiveCode"
    >
      <p class="demo-flex__hint">
        当前视口宽度 <strong>{{ viewport }}px</strong>
        <ElTag size="small" effect="plain" round>{{ breakpoint }}</ElTag>
      </p>
      <ElxFlex direction="column" :gap="8" :sm="sm" :md="md" :lg="lg" class="demo-flex__stage">
        <ElxFlexItem v-for="n in 3" :key="n" fill>
          <div class="demo-flex__box" :class="{ 'is-alt': n === 2 }">{{ n }}</div>
        </ElxFlexItem>
      </ElxFlex>
    </DemoBlock>

    <h2>长内容防溢出</h2>
    <DemoBlock
      title="min-width: 0"
      description="flex 子项默认 <code>min-width: auto</code>，长文本会把容器撑破。<code>ElxFlexItem</code> 已内置 <code>min-width: 0</code> / <code>min-height: 0</code>，配合 <code>grow</code> 即可正常收缩省略，无需再手写这行样式。"
      :code="overflowCode"
    >
      <ElxFlex :gap="10" align="center">
        <div class="demo-flex__box">固定</div>
        <ElxFlexItem grow>
          <p class="demo-flex__ellipsis">
            超长文本超长文本超长文本超长文本超长文本超长文本超长文本超长文本超长文本超长文本超长文本超长文本
          </p>
        </ElxFlexItem>
        <div class="demo-flex__box is-alt">操作</div>
      </ElxFlex>
    </DemoBlock>

    <h2>与官方组件的取舍</h2>
    <p>
      需要「固定几等分 + 跨行合并」用 <code>ElxGrid</code>；只想要一条线上的间距且子项平铺用
      <code>ElSpace</code>；而「左标题右按钮」「输入框 + 前后置按钮」「侧栏 + 主区」这类
      <strong>按内容伸缩</strong>的排布，用 <code>ElxFlex</code> 最直接——它不需要
      <code>ElRow</code> 的 24 栏换算，也不会像 <code>ElSpace</code> 那样给每个子项套一层包裹节点。
    </p>

    <h2>API</h2>

    <h3>ElxFlex Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="flexAttrRows" />

    <h3>ElxFlexItem Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="itemAttrRows" />

    <h3>响应式断点</h3>
    <ApiTable :columns="bpColumns" :rows="bpRows" />
  </div>
</template>

<style scoped>
.demo-flex__controls {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.demo-flex__stage {
  min-height: 120px;
  padding: 10px;
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  background-color: var(--el-fill-color-lighter);
}

.demo-flex__box {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 64px;
  padding: 8px 12px;
  border-radius: 6px;
  background-color: var(--el-color-primary-light-9);
  border: 1px solid var(--el-color-primary-light-7);
  color: var(--el-color-primary);
  font-size: 12px;
  line-height: 1.5;
}

.demo-flex__box.is-alt {
  background-color: var(--el-color-success-light-9);
  border-color: var(--el-color-success-light-7);
  color: var(--el-color-success);
}

.demo-flex__box.is-primary {
  background-color: var(--el-color-primary);
  border-color: var(--el-color-primary);
  color: var(--el-color-white);
}

.demo-flex__box.is-tall {
  min-height: 72px;
}

.demo-flex__hint {
  margin: 0 0 10px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.demo-flex__ellipsis {
  margin: 0;
  padding: 8px 12px;
  border-radius: 6px;
  background-color: var(--el-color-warning-light-9);
  border: 1px solid var(--el-color-warning-light-7);
  color: var(--el-color-warning);
  font-size: 12px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
