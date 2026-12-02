<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ElAlert, ElRadioButton, ElRadioGroup, ElTag } from 'element-plus'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

/* ---------- 跨行合并 ---------- */

const cardColumns = 4
const cardRows = 3

/* ---------- 模板写法 ---------- */

interface TemplatePreset {
  value: string
  label: string
  desc: string
}

const templatePresets: TemplatePreset[] = [
  { value: '1fr 2fr auto', label: '1fr 2fr auto', desc: '侧栏 + 主内容 + 自适应操作列' },
  {
    value: 'repeat(auto-fill, minmax(140px, 1fr))',
    label: 'auto-fill',
    desc: '按最小 140px 自动填充列数',
  },
  { value: '180px 1fr 1fr', label: '180px 1fr 1fr', desc: '固定首列 + 两列等分' },
]

const tracks = ref(templatePresets[0].value)

const tracksPreset = computed(
  () => templatePresets.find((item) => item.value === tracks.value) ?? templatePresets[0],
)

const tracksBlocks = ['首列轨道', '第二轨道', '第三轨道', '第四轨道', '第五轨道', '第六轨道']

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

const responsiveColumns = computed(() => {
  if (viewport.value >= 1200) return 6
  if (viewport.value >= 992) return 4
  if (viewport.value >= 768) return 3
  return 2
})

/* ---------- 自动布局流 ---------- */

const dense = ref(true)

const flowSpans = [4, 1, 1, 2, 5, 3, 1, 2]

const flowValue = computed(() => (dense.value ? 'row dense' : 'row'))

/* ---------- 示例源码 ---------- */

const basicCode = `<template>
  <ElxGrid :cols="12" :gap="8">
    <ElxGridItem :col-span="12"><div class="cell">colSpan 12</div></ElxGridItem>
    <ElxGridItem :col-span="6"><div class="cell">colSpan 6</div></ElxGridItem>
    <ElxGridItem :col-span="6"><div class="cell">colSpan 6</div></ElxGridItem>
    <ElxGridItem :col-span="4"><div class="cell">colSpan 4</div></ElxGridItem>
    <ElxGridItem :col-span="4"><div class="cell">colSpan 4</div></ElxGridItem>
    <ElxGridItem :col-span="4"><div class="cell">colSpan 4</div></ElxGridItem>
    <ElxGridItem :col-span="3" v-for="n in 4" :key="n">
      <div class="cell">colSpan 3</div>
    </ElxGridItem>
  </ElxGrid>
</template>

<script setup lang="ts">
import { ElxGrid, ElxGridItem } from 'elx-vue'
<\/script>`

const spanCode = `<template>
  <!-- 4 列 3 行，靠 col-span / row-span 合并出仪表盘布局 -->
  <ElxGrid :cols="4" :rows="3" :gap="10">
    <ElxGridItem :col-span="2" :row-span="2"><div class="cell">主指标 2 × 2</div></ElxGridItem>
    <ElxGridItem :col-span="2"><div class="cell">横向卡片 2 × 1</div></ElxGridItem>
    <ElxGridItem :row-span="2"><div class="cell">纵向卡片 1 × 2</div></ElxGridItem>
    <ElxGridItem :row-span="2"><div class="cell">纵向卡片 1 × 2</div></ElxGridItem>
    <ElxGridItem :col-span="2"><div class="cell">横向卡片 2 × 1</div></ElxGridItem>
  </ElxGrid>

  <!-- 跨列数超过母网格列数时自动夹取为整行 -->
  <ElxGrid :cols="3" :gap="10" style="margin-top: 10px">
    <ElxGridItem :col-span="5"><div class="cell">colSpan 5 越界 → 占满整行</div></ElxGridItem>
    <ElxGridItem><div class="cell">1</div></ElxGridItem>
    <ElxGridItem><div class="cell">2</div></ElxGridItem>
  </ElxGrid>
</template>

<script setup lang="ts">
import { ElxGrid, ElxGridItem } from 'elx-vue'
<\/script>`

const tracksCode = `<template>
  <ElxRadioGroup v-model="tracks">
    <ElRadioButton value="1fr 2fr auto">1fr 2fr auto</ElRadioButton>
    <ElRadioButton value="repeat(auto-fill, minmax(140px, 1fr))">auto-fill</ElRadioButton>
    <ElRadioButton value="180px 1fr 1fr">180px 1fr 1fr</ElRadioButton>
  </ElxRadioGroup>

  <!-- 字符串原样作为 grid-template-columns，支持 fr / px / auto / minmax 混排 -->
  <ElxGrid :cols="tracks" :gap="10">
    <ElxGridItem v-for="name in blocks" :key="name">
      <div class="cell">{{ name }}</div>
    </ElxGridItem>
  </ElxGrid>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElxGrid, ElxGridItem } from 'elx-vue'

const tracks = ref('1fr 2fr auto')
const blocks = ['首列轨道', '第二轨道', '第三轨道', '第四轨道', '第五轨道', '第六轨道']
<\/script>`

const responsiveCode = `<template>
  <p>当前视口 {{ viewport }}px，命中 {{ breakpoint }} 断点，实际 {{ columns }} 列</p>

  <!-- 断点属性同样是列数或模板；生效范围延续到更高一级断点覆盖 -->
  <ElxGrid :cols="2" :sm="3" :md="4" :lg="6" :gap="8">
    <ElxGridItem v-for="n in 6" :key="n">
      <div class="cell">{{ n }}</div>
    </ElxGridItem>
  </ElxGrid>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElxGrid, ElxGridItem } from 'elx-vue'

const viewport = ref(0)
onMounted(() => {
  const update = () => (viewport.value = window.innerWidth)
  update()
  window.addEventListener('resize', update)
})

const columns = computed(() => {
  if (viewport.value >= 1200) return 6
  if (viewport.value >= 992) return 4
  if (viewport.value >= 768) return 3
  return 2
})
<\/script>`

const flowCode = `<template>
  <ElxRadioGroup v-model="denseLabel">
    <ElRadioButton value="row">默认流</ElRadioButton>
    <ElRadioButton value="row dense">dense 回填</ElRadioButton>
  </ElxRadioGroup>

  <ElxGrid :cols="6" :gap="8" :flow="denseLabel">
    <ElxGridItem v-for="(span, index) in spans" :key="index" :col-span="span">
      <div class="cell">占 {{ span }} 列</div>
    </ElxGridItem>
  </ElxGrid>

  <!-- 显式定位：从第 2 列第 2 行起放置，跨 3 列 2 行 -->
  <ElxGrid :cols="6" :rows="3" :gap="8" style="margin-top: 10px">
    <ElxGridItem><div class="cell">自动放置</div></ElxGridItem>
    <ElxGridItem :col-start="2" :row-start="2" :col-span="3" :row-span="2">
      <div class="cell">colStart 2 / rowStart 2</div>
    </ElxGridItem>
    <ElxGridItem :col-start="6" :row-start="1" :row-span="3">
      <div class="cell">固定末列</div>
    </ElxGridItem>
  </ElxGrid>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElxGrid, ElxGridItem } from 'elx-vue'

const denseLabel = ref('row dense')
const spans = [4, 1, 1, 2, 5, 3, 1, 2]
<\/script>`

/* ---------- API 表 ---------- */

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '180px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '190px' },
  { key: 'default', label: '默认值', code: true, width: '130px' },
]

const gridAttrRows = [
  {
    name: 'cols',
    desc: '列数（生成 repeat(n, minmax(0, 1fr))），或原样作为 grid-template-columns 的轨道模板',
    type: 'number / string',
    default: '12',
  },
  {
    name: 'rows',
    desc: '行数或行模板，不设置则行数随内容自动增长',
    type: 'number / string',
    default: '—',
  },
  {
    name: 'gap',
    desc: '网格间距，数字按 px 处理，字符串原样输出（如 "8px 16px"）',
    type: 'number / string',
    default: '8',
  },
  {
    name: 'flow',
    desc: 'grid-auto-flow 取值，如 row、column、row dense',
    type: 'string',
    default: '—',
  },
  {
    name: 'sm / md / lg',
    desc: '对应断点起的列数或模板，媒体查询实现，未声明时沿用低一级取值',
    type: 'number / string',
    default: '—',
  },
]

const itemAttrRows = [
  {
    name: 'col-span',
    desc: '占几列，超过母网格列数时自动改为占满整行（1 / -1）',
    type: 'number',
    default: '1',
  },
  { name: 'row-span', desc: '占几行，超过 rows 时同样占满全部行', type: 'number', default: '1' },
  {
    name: 'col-start',
    desc: '起始列（1 基），不设置则按自动布局流放置',
    type: 'number',
    default: '—',
  },
  {
    name: 'row-start',
    desc: '起始行（1 基），不设置则按自动布局流放置',
    type: 'number',
    default: '—',
  },
]

const bpColumns: ApiColumn[] = [
  { key: 'name', label: '断点', width: '180px' },
  { key: 'range', label: '生效宽度', width: '190px' },
  { key: 'desc', label: '说明' },
]

const bpRows = [
  { name: 'cols', range: '—', desc: '基础列轨，未命中任何断点时生效' },
  { name: 'sm', range: '≥ 768px', desc: '至 md 起效前一直沿用' },
  { name: 'md', range: '≥ 992px', desc: '覆盖 sm，至 lg 起效前一直沿用' },
  { name: 'lg', range: '≥ 1200px', desc: '覆盖 md，宽屏最终取值' },
]
</script>

<template>
  <div>
    <h1>Grid 网格布局</h1>
    <p class="docs-lead">
      基于原生 CSS Grid 的二维布局容器，补齐 <code>ElRow</code> /
      <code>ElCol</code> 覆盖不到的能力： 子项可同时<strong>跨列与跨行</strong>合并、列轨可直接书写
      <code>1fr 2fr auto</code> 等模板、 支持 <code>grid-auto-flow</code> 自动回填，且
      <code>gap</code> 一次管住横竖两个方向的间距。 只做「一行里分几列」时仍推荐原版
      <code>ElRow</code> / <code>ElCol</code>； 需要仪表盘、图文混排、跨行卡片墙时才用
      <code>ElxGrid</code>。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="默认 <code>cols=12</code>，子项用 <code>col-span</code> 声明占几列，<code>gap</code> 控制横竖间距（数字按 px）。写法接近 <code>ElRow</code> + <code>ElCol</code>，方便按同一套心智模型使用。"
      :code="basicCode"
    >
      <ElxGrid :cols="12" :gap="8">
        <ElxGridItem :col-span="12"><div class="demo-grid__cell">colSpan 12</div></ElxGridItem>
        <ElxGridItem :col-span="6"><div class="demo-grid__cell">colSpan 6</div></ElxGridItem>
        <ElxGridItem :col-span="6"><div class="demo-grid__cell is-alt">colSpan 6</div></ElxGridItem>
        <ElxGridItem :col-span="4"><div class="demo-grid__cell">colSpan 4</div></ElxGridItem>
        <ElxGridItem :col-span="4"><div class="demo-grid__cell is-alt">colSpan 4</div></ElxGridItem>
        <ElxGridItem :col-span="4"><div class="demo-grid__cell">colSpan 4</div></ElxGridItem>
        <ElxGridItem v-for="n in 4" :key="n" :col-span="3">
          <div class="demo-grid__cell" :class="{ 'is-alt': n % 2 === 0 }">colSpan 3</div>
        </ElxGridItem>
      </ElxGrid>
    </DemoBlock>

    <h2>跨行合并</h2>
    <DemoBlock
      title="跨行 / 跨列合并"
      description="这是 <code>ElRow</code> / <code>ElCol</code> 做不到的部分：母网格给出 <code>cols</code> 与 <code>rows</code>，子项用 <code>col-span</code> + <code>row-span</code> 合并单元格，自动布局流会绕开已占用的位置继续排布。跨列数超过母网格列数时自动收敛为占满整行，不会撑出隐式轨道。"
      :code="spanCode"
    >
      <ElxGrid :cols="cardColumns" :rows="cardRows" :gap="10">
        <ElxGridItem :col-span="2" :row-span="2">
          <div class="demo-grid__cell is-primary">主指标<br />2 列 × 2 行</div>
        </ElxGridItem>
        <ElxGridItem :col-span="2"><div class="demo-grid__cell">横向卡片 2 × 1</div></ElxGridItem>
        <ElxGridItem :row-span="2"
          ><div class="demo-grid__cell is-alt">纵向<br />1 × 2</div></ElxGridItem
        >
        <ElxGridItem :row-span="2"
          ><div class="demo-grid__cell is-alt">纵向<br />1 × 2</div></ElxGridItem
        >
        <ElxGridItem :col-span="2"><div class="demo-grid__cell">横向卡片 2 × 1</div></ElxGridItem>
      </ElxGrid>

      <p class="demo-grid__hint">
        共 {{ cardColumns }} 列 × {{ cardRows }} 行，五块正好填满不留空隙
      </p>

      <ElxGrid :cols="3" :gap="10">
        <ElxGridItem :col-span="5">
          <div class="demo-grid__cell is-primary">colSpan 5 越界 → 自动占满整行</div>
        </ElxGridItem>
        <ElxGridItem><div class="demo-grid__cell">1</div></ElxGridItem>
        <ElxGridItem><div class="demo-grid__cell is-alt">2</div></ElxGridItem>
      </ElxGrid>
    </DemoBlock>

    <h2>轨道模板写法</h2>
    <DemoBlock
      title="cols 书写轨道模板"
      description="<code>cols</code> 传字符串时原样作为 <code>grid-template-columns</code>，可混排 <code>fr</code> / <code>px</code> / <code>auto</code> / <code>minmax()</code>，表达不等分与内容自适应轨道——固定侧栏加弹性主区这类布局无需再写额外样式。切换下方按钮观察同一组子项在不同轨道下的宽度。"
      :code="tracksCode"
    >
      <div class="demo-row">
        <ElRadioGroup v-model="tracks">
          <ElRadioButton v-for="item in templatePresets" :key="item.value" :value="item.value">
            {{ item.label }}
          </ElRadioButton>
        </ElRadioGroup>
        <ElTag size="small" type="primary" effect="light" round>{{ tracksPreset.desc }}</ElTag>
      </div>
      <ElxGrid :cols="tracks" :gap="10">
        <ElxGridItem v-for="(name, index) in tracksBlocks" :key="name">
          <div class="demo-grid__cell" :class="{ 'is-alt': index % 2 === 1 }">{{ name }}</div>
        </ElxGridItem>
      </ElxGrid>
    </DemoBlock>

    <h2>响应式断点</h2>
    <DemoBlock
      title="sm / md / lg 断点"
      description="<code>sm</code>、<code>md</code>、<code>lg</code> 分别是各断点起的列数（也接受轨道模板），由样式表里的媒体查询级联实现，阈值与 Element Plus 栅格一致。取值一旦生效会延续到更高一级断点被覆盖为止。缩放浏览器窗口即可看到列数切换，此时子项跨列数按最窄断点夹取，不会溢出。"
      :code="responsiveCode"
    >
      <p class="demo-grid__hint">
        当前视口宽度 <strong>{{ viewport }}px</strong>
        <ElTag size="small" effect="plain" round>{{ breakpoint }}</ElTag>
        实际列数 <strong>{{ responsiveColumns }}</strong>
      </p>
      <ElxGrid :cols="2" :sm="3" :md="4" :lg="6" :gap="8">
        <ElxGridItem v-for="n in 6" :key="n">
          <div class="demo-grid__cell" :class="{ 'is-alt': n % 2 === 0 }">{{ n }}</div>
        </ElxGridItem>
      </ElxGrid>
      <ElAlert
        type="info"
        :closable="false"
        show-icon
        title="断点属性按视口宽度而非容器宽度生效"
        description="与 ElCol 的 xs / sm / md / lg / xl 一致，基于媒体查询。若需要按容器宽度自适应，改用 cols 的 minmax() + auto-fill 模板写法。"
        style="margin-top: 12px"
      />
    </DemoBlock>

    <h2>自动布局流与显式定位</h2>
    <DemoBlock
      title="flow 与 col-start / row-start"
      description="<code>flow</code> 透传 <code>grid-auto-flow</code>，取 <code>row dense</code> 时后面的小块会回填前面留下的空洞。子项也可用 <code>col-start</code> / <code>row-start</code> 钉在指定轨道上，其余子项自动绕开。"
      :code="flowCode"
    >
      <div class="demo-row">
        <ElRadioGroup v-model="dense">
          <ElRadioButton :value="false">默认流</ElRadioButton>
          <ElRadioButton :value="true">dense 回填</ElRadioButton>
        </ElRadioGroup>
        <ElTag size="small" effect="plain" round>grid-auto-flow: {{ flowValue }}</ElTag>
      </div>
      <ElxGrid :cols="6" :gap="8" :flow="flowValue">
        <ElxGridItem v-for="(span, index) in flowSpans" :key="index" :col-span="span">
          <div class="demo-grid__cell" :class="{ 'is-alt': span > 2 }">占 {{ span }} 列</div>
        </ElxGridItem>
      </ElxGrid>

      <ElxGrid :cols="6" :rows="3" :gap="8" style="margin-top: 10px">
        <ElxGridItem><div class="demo-grid__cell">自动放置</div></ElxGridItem>
        <ElxGridItem :col-start="2" :row-start="2" :col-span="3" :row-span="2">
          <div class="demo-grid__cell is-primary">colStart 2 / rowStart 2<br />跨 3 列 2 行</div>
        </ElxGridItem>
        <ElxGridItem :col-start="6" :row-start="1" :row-span="3">
          <div class="demo-grid__cell is-alt">固定末列<br />跨 3 行</div>
        </ElxGridItem>
      </ElxGrid>
    </DemoBlock>

    <h2>API</h2>

    <h3>ElxGrid Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="gridAttrRows" />

    <h3>ElxGridItem Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="itemAttrRows" />

    <h3>响应式断点</h3>
    <ApiTable :columns="bpColumns" :rows="bpRows" />
  </div>
</template>

<style scoped>
.demo-grid__cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 52px;
  padding: 8px 10px;
  border-radius: 6px;
  background-color: var(--el-color-primary-light-9);
  border: 1px solid var(--el-color-primary-light-7);
  color: var(--el-color-primary);
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
}

.demo-grid__cell.is-alt {
  background-color: var(--el-color-success-light-9);
  border-color: var(--el-color-success-light-7);
  color: var(--el-color-success);
}

.demo-grid__cell.is-primary {
  background-color: var(--el-color-primary);
  border-color: var(--el-color-primary);
  color: var(--el-color-white);
}

.demo-grid__hint {
  margin: 10px 0 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}
</style>
