<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import {
  ElButton,
  ElInput,
  ElOption,
  ElRadioButton,
  ElRadioGroup,
  ElSelect,
  ElTabPane,
  ElTabs,
  ElTag,
} from 'element-plus'
import { getTourRegistry } from 'elx-vue'
import type { ElxTourInstance, TourStep, TourStepMeta } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import CodeBlock from '../components/CodeBlock.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

/* ---------- 基础 ---------- */

const basicVisible = ref(false)

const basicSteps: Record<string, TourStepMeta> = {
  search: {
    title: '关键词搜索',
    description: '输入姓名或手机号即时过滤列表，回车开始查询。',
  },
  create: {
    title: '新建用户',
    description: '打开新增表单，保存后自动回到第 1 页。',
  },
  importBtn: {
    title: '批量导入',
    description: '支持 xlsx / csv 模板导入，导入结果可下载明细。',
  },
  export: {
    title: '导出当前查询',
    description: '按当前筛选条件导出，超过 1 万行走异步任务。',
  },
}

const basicCode = `<template>
  <!-- 元素只管声明自己是哪一步，不写 ref、不登记变量 -->
  <ElInput v-tour:basic="'search'" placeholder="搜索用户" />
  <ElButton v-tour:basic="'create'" type="primary">新建用户</ElButton>
  <ElButton v-tour:basic="'importBtn'">导入</ElButton>
  <ElButton v-tour:basic="'export'">导出</ElButton>

  <ElButton @click="visible = true">开始引导</ElButton>

  <ElxTour v-model="visible" ns="basic" :steps="steps" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const visible = ref(false)
const steps = {
  search: { title: '关键词搜索', description: '输入姓名或手机号即时过滤。' },
  create: { title: '新建用户', description: '打开新增表单。' },
  importBtn: { title: '批量导入', description: '支持 xlsx / csv 模板。' },
  export: { title: '导出当前查询', description: '按当前筛选条件导出。' },
}
<\/script>`

/* ---------- 后挂载元素 ---------- */

const lateVisible = ref(false)
const showAdvanced = ref(false)
const lateSteps: Record<string, TourStepMeta> = {
  list: { title: '数据列表', description: '当前查询结果，支持排序与行内编辑。' },
  advanced: { title: '高级筛选', description: '这一步的目标元素在引导打开之后才挂载。' },
}

/** 重置目标元素状态并重新打开引导 */
function restartLate(): void {
  showAdvanced.value = false
  lateVisible.value = true
}

/** 先挂载目标，等指令登记后再前进（否则当前帧的步骤总数仍不包含新元素） */
async function expandLate(next: () => void): Promise<void> {
  showAdvanced.value = true
  await nextTick()
  next()
}

const lateCode = `<template>
  <div class="panel" v-tour:late="'list'">列表内容</div>
  <div v-if="showAdvanced" class="panel" v-tour:late="'advanced'">高级筛选表单</div>

  <ElxTour v-model="visible" ns="late" :steps="steps">
    <template #list="{ next }">
      <p class="elx-tour__text">数据列表：当前查询结果。</p>
      <div class="elx-tour__actions">
        <ElButton size="small" type="primary" @click="expand(next)">
          展开高级筛选并继续
        </ElButton>
      </div>
    </template>
  </ElxTour>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'

const visible = ref(false)
const showAdvanced = ref(false)

async function expand(next: () => void) {
  showAdvanced.value = true
  // 指令在元素挂载后才登记，下一帧步骤总数才是 2
  await nextTick()
  next()
}
<\/script>`

/* ---------- 具名插槽富内容 ---------- */

const richVisible = ref(false)
const richScope = ref('')
const richSteps: Record<string, TourStepMeta> = {
  scope: { title: '数据范围', placement: 'bottom' },
  actions: { title: '行内操作' },
}

const richCode = `<template>
  <ElSelect v-tour:rich="'scope'" v-model="scope" />
  <div v-tour:rich="{ key: 'actions', order: 2 }" class="row-actions">…</div>

  <ElxTour v-model="visible" ns="rich" :steps="steps">
    <!-- 插槽名即 v-tour 的 key，作用域回传步骤信息与导航方法 -->
    <template #scope="{ step, index, total, next, close }">
      <p class="elx-tour__text">{{ step.description }}</p>
      <p class="elx-tour__hint">{{ index + 1 }} / {{ total }} · key = {{ step.key }}</p>
      <div class="elx-tour__actions">
        <ElButton size="small" @click="close">跳过引导</ElButton>
        <ElButton size="small" type="primary" @click="next">下一步</ElButton>
      </div>
    </template>
  </ElxTour>
</template>`

/* ---------- 命名空间隔离 ---------- */

const alphaVisible = ref(false)
const betaVisible = ref(false)
const alphaSteps: Record<string, TourStepMeta> = {
  'alpha-title': { title: '页面标题', description: '命名空间 alpha 的第 1 步。' },
  'alpha-tab': { title: '页签切换', description: '命名空间 alpha 的第 2 步。' },
}
const betaSteps: Record<string, TourStepMeta> = {
  'beta-search': { title: '搜索框', description: '命名空间 beta 的第 1 步。' },
  'beta-refresh': { title: '刷新', description: 'beta 与 alpha 互不干扰。' },
  'beta-help': { title: '帮助', description: 'beta 的第 3 步。' },
}

const nsCode = `<template>
  <!-- 指令参数就是命名空间，同一页面可并行登记多套引导 -->
  <div v-tour:alpha="'alpha-title'">标题</div>
  <ElInput v-tour:beta="'beta-search'" placeholder="搜索" />

  <ElxTour v-model="alphaVisible" ns="alpha" :steps="alphaSteps" />
  <ElxTour v-model="betaVisible" ns="beta" :steps="betaSteps" />

  <!-- 命名空间也可以动态绑定，见下一个示例 -->
  <ElxTour v-model="visible" :ns="currentNs" />
</template>`

/* ---------- 动态命名空间 ---------- */

const dynNs = ref('team')
const dynVisible = ref(false)
const dynSteps: Record<string, TourStepMeta> = {
  'dyn-filter': { title: '筛选条件', description: '同一批元素，登记进当前选中的命名空间。' },
  'dyn-toolbar': { title: '工具栏', description: '切换上面的单选即可看到迁移结果。' },
}

/** 读取注册表实时内容，直观展示元素在两个命名空间之间迁移 */
function useRegistryKeys(ns: string) {
  return computed(() => {
    const registry = getTourRegistry(ns)
    void registry.revision.value
    return registry.getKeys()
  })
}

const dynTeamKeys = useRegistryKeys('team')
const dynProjectKeys = useRegistryKeys('project')

const dynCode = `<template>
  <ElRadioGroup v-model="ns">
    <ElRadioButton value="team">team</ElRadioButton>
    <ElRadioButton value="project">project</ElRadioButton>
  </ElRadioGroup>

  <!-- 参数用方括号绑定，值变化会触发指令 updated -->
  <ElInput v-tour:[ns]="'dyn-filter'" placeholder="筛选" />
  <ElButton v-tour:[ns]="'dyn-toolbar'">工具栏</ElButton>

  <ElxTour v-model="visible" :ns="ns" :steps="steps" />
</template>`

/* ---------- 隐藏目标与 refresh ---------- */

const tabVisible = ref(false)
const activeTab = ref('base')
const tourRef = ref<ElxTourInstance | null>(null)

const tabSteps: Record<string, TourStepMeta> = {
  baseField: { title: '基础信息', description: '必填项，决定记录能否提交。', order: 1 },
  advField: { title: '高级设置', description: '藏在第二个页签里，需要先切过去。', order: 2 },
  tabAction: { title: '保存', description: '提交当前页签的改动。', order: 3 },
}

/** 引导走到隐藏在非当前页签的步骤时：先激活页签，再让注册表重算 */
async function onTourChange(index: number) {
  const step = tourRef.value?.steps?.[index] as TourStep | undefined
  // 只在目标确实需要时切页签：切走会让当前页签内的目标被卸载，步骤总数随之缩小
  if (step?.key !== 'advField' || activeTab.value === 'adv') return
  activeTab.value = 'adv'
  await nextTick()
  tourRef.value?.refresh()
}

function startTabTour() {
  activeTab.value = 'base'
  tabVisible.value = true
}

const tabCode = `<template>
  <ElTabs v-model="activeTab">
    <ElTabPane label="基础" name="base">
      <ElInput v-tour:tab="'baseField'" />
    </ElTabPane>
    <ElTabPane label="高级" name="adv">
      <ElInput v-tour:tab="'advField'" />
    </ElTabPane>
  </ElTabs>
  <ElButton v-tour:tab="'tabAction'" type="primary">保存</ElButton>

  <ElxTour ref="tourRef" v-model="visible" ns="tab" :steps="steps" @change="onTourChange" />
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'

const visible = ref(false)
const activeTab = ref('base')
const tourRef = ref()

async function onTourChange(index: number) {
  const step = tourRef.value.steps[index]
  if (step?.key !== 'advField' || activeTab.value === 'adv') return
  activeTab.value = 'adv'
  await nextTick()
  // 目标由不可见变为可见，尺寸不再是 0，refresh 让 ElTour 重算遮罩
  tourRef.value.refresh()
}
<\/script>`

/* ---------- 裸用 useTour ---------- */

const rawCode = `<script setup lang="ts">
import { ElTour, ElTourStep } from 'element-plus'
import { useTour } from 'elx-vue'

// 不想要 ElxTour 时，直接拿注册表算出的 steps 驱动官方组件
const { steps, visible, current, start } = useTour({
  ns: 'raw',
  steps: { save: { title: '保存', description: '提交当前表单' } },
})
<\/script>

<template>
  <ElButton v-tour:raw="'save'" type="primary" @click="start()">开始引导</ElButton>

  <ElTour v-model="visible" v-model:current="current">
    <ElTourStep v-for="step in steps" :key="step.key" v-bind="step" />
  </ElTour>
</template>`

const registryCode = `import { getTourRegistry, removeTourRegistry, TOUR_ATTR } from 'elx-vue'

const registry = getTourRegistry('home')

registry.revision.value // 版本号：注册 / 注销 / 元信息变化都会自增
registry.getEl('save') // 当前可用的目标节点，隐藏或未注册时为 null
registry.getKeys() // 已注册 key，按步骤顺序
registry.list() // 完整锚点（含 el / order / meta）
registry.refresh() // 手动触发重算（目标可见性变化时使用）
registry.clear() // 清空，removeTourRegistry('home') 则连同注册表一起移除

// 指令同时在元素上写入属性，也可直接用属性选择器写 target
document.querySelector(\`[\${TOUR_ATTR}="save"]\`)`

/* ---------- API 表 ---------- */

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '170px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '110px' },
]

const directiveRows = [
  {
    name: 'v-tour',
    desc: '使用默认命名空间 default 登记元素，绑定值即步骤 key',
    type: 'v-tour="\'save\'"',
    default: '—',
  },
  {
    name: 'v-tour:home',
    desc: '指令参数作为命名空间，同页面可并行登记多套引导',
    type: 'v-tour:home="\'save\'"',
    default: '—',
  },
  {
    name: 'v-tour:[nsVar]',
    desc: '动态命名空间，参数变化时自动从旧注册表迁移',
    type: 'v-tour:[nsVar]="\'save\'"',
    default: '—',
  },
  {
    name: '对象写法',
    desc: '就地携带文案与排序，适合零配置页面',
    type: "v-tour:home=\"{ key: 'save', order: 2, title: '保存' }\"",
    default: '—',
  },
  {
    name: '绑定值清空',
    desc: '值变为空或非法时自动注销该元素，并输出告警',
    type: '—',
    default: '—',
  },
]

const tourAttrRows = [
  { name: 'model-value / v-model', desc: '引导是否显示', type: 'boolean', default: 'false' },
  {
    name: 'ns',
    desc: '读取哪个命名空间的注册表，对应指令参数',
    type: 'string',
    default: "'default'",
  },
  {
    name: 'steps',
    desc: '按 key 索引的步骤文案，优先级高于指令携带的同名字段',
    type: 'Record<string, TourStepMeta>',
    default: '—',
  },
  {
    name: 'keys',
    desc: '显式指定参与引导的 key 及其顺序，可用于排除与重排；未注册的 key 会在其挂载后自动补上目标',
    type: 'string[]',
    default: '—',
  },
  { name: 'current / v-model:current', desc: '当前步骤下标', type: 'number', default: '0' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '170px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '作用域参数', code: true, width: '230px' },
]

const slotRows = [
  {
    name: '[key]',
    desc: '插槽名即 v-tour 的 key，内容替换该步骤的描述文本；未提供该插槽时按 title / description 渲染官方默认结构',
    params: '{ step, index, total, next, prev, goto, close }',
  },
  {
    name: 'indicators',
    desc: '原样透传给 ElTour，用于自定义步骤指示器',
    params: '{ current, total }',
  },
]

const eventRows = [
  {
    name: 'update:model-value',
    desc: '显示状态变化（点击关闭、完成时由 ElTour 触发）',
    type: '(value: boolean) => void',
    default: '—',
  },
  { name: 'update:current', desc: '步骤下标变化', type: '(value: number) => void', default: '—' },
  {
    name: 'change',
    desc: '切换到新步骤，适合在此激活页签 / 展开面板后调用 refresh',
    type: '(value: number) => void',
    default: '—',
  },
  {
    name: 'close',
    desc: '引导关闭，参数为关闭时的下标',
    type: '(value: number) => void',
    default: '—',
  },
  { name: 'finish', desc: '走完最后一步结束引导', type: '() => void', default: '—' },
]

const exposeRows = [
  {
    name: 'steps',
    desc: '注册表归一化后的步骤（含 target 求值函数）',
    type: 'ComputedRef<TourStep[]>',
    default: '—',
  },
  { name: 'total', desc: '步骤总数', type: 'ComputedRef<number>', default: '—' },
  { name: 'current', desc: '当前步骤下标', type: 'Ref<number>', default: '—' },
  {
    name: 'missing',
    desc: '当前找不到可用目标的 key，打开引导时会输出告警',
    type: 'ComputedRef<string[]>',
    default: '—',
  },
  { name: 'refresh()', desc: '目标元素可见性变化后手动重算步骤', type: '() => void', default: '—' },
  {
    name: 'isReady(key?)',
    desc: '目标是否已就绪，不传 key 时判断全部步骤',
    type: '(key?: string) => boolean',
    default: '—',
  },
  {
    name: 'start / close / goto / next / prev',
    desc: '程序化控制引导',
    type: '(...)',
    default: '—',
  },
]

const useTourRows = [
  {
    name: 'ns',
    desc: '命名空间，可为 ref 以动态切换',
    type: 'string / Ref<string>',
    default: "'default'",
  },
  {
    name: 'steps',
    desc: '按 key 索引的文案配置，覆盖指令携带内容',
    type: 'Record<string, TourStepMeta>',
    default: '—',
  },
  { name: 'keys', desc: '显式指定参与的 key 与顺序', type: 'string[]', default: '—' },
  {
    name: '→ steps / total / missing',
    desc: '归一化步骤、总数、缺失目标',
    type: 'ComputedRef',
    default: '—',
  },
  {
    name: '→ visible / current',
    desc: '裸用 ElTour 时可直接绑定的状态',
    type: 'Ref',
    default: '—',
  },
  {
    name: '→ registry() / refresh() / isReady()',
    desc: '注册表访问与重算',
    type: 'Function',
    default: '—',
  },
  {
    name: '→ start / stop',
    desc: '打开与关闭引导（裸用场景）',
    type: '(index?: number) => void',
    default: '—',
  },
]

const metaColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '170px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
]

const metaRows = [
  { name: 'key', desc: '步骤标识，同命名空间内唯一，同时作为插槽名', type: 'string' },
  { name: 'title / description', desc: '卡片标题与描述', type: 'string' },
  { name: 'placement', desc: '卡片相对目标的位置', type: 'TourPlacement' },
  { name: 'order', desc: '排序权重，越小越靠前，默认 0；同权重按注册先后', type: 'number' },
  {
    name: 'stepProps',
    desc: '其余透传给 ElTourStep 的属性（mask / gap / showArrow / nextButtonProps 等）',
    type: 'Record<string, any>',
  },
]
</script>

<template>
  <div>
    <h1>Tour 自动引导</h1>
    <p class="docs-lead">
      <code>ElxTour</code> 与 <code>v-tour</code> 指令把 <code>ElTour</code> 的「为每个目标声明
      ref、再手写 steps 数组」收敛为：元素自证身份
      <code>v-tour:ns="'key'"</code>，步骤由注册表自动推导。命名空间让同一页面的多套引导、
      组件库与业务页的引导互不干扰；目标元素后挂载、被卸载、切换可见性都能自动跟随。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="元素打标 + 文案配置"
      description="指令参数 <code>home</code> / <code>basic</code> 是命名空间，绑定值是步骤 <code>key</code>；步骤顺序默认等于元素注册顺序。文案集中在 <code>steps</code> 配置里按 key 索引。"
      :code="basicCode"
    >
      <div class="demo-tour__bar">
        <ElInput
          v-tour:basic="'search'"
          placeholder="搜索用户"
          clearable
          class="demo-tour__input"
        />
        <ElButton v-tour:basic="'create'" type="primary">新建用户</ElButton>
        <ElButton v-tour:basic="'importBtn'">导入</ElButton>
        <ElButton v-tour:basic="'export'">导出</ElButton>
        <ElButton text type="primary" @click="basicVisible = true">开始引导</ElButton>
      </div>
      <ElxTour v-model="basicVisible" ns="basic" :steps="basicSteps" />
    </DemoBlock>

    <h2>目标元素后挂载</h2>
    <DemoBlock
      title="引导过程中新渲染的元素自动补为步骤"
      description="点第 1 步卡片里的按钮会 <code>v-if</code> 出高级筛选面板并前进——此时才触发指令登记，注册表版本号自增让 <code>target</code> 产出新函数实例，<code>ElTour</code> 内部的 <code>watch([open, target])</code> 随之重算遮罩位置，无需手工刷新。注意需 <code>await nextTick()</code> 再调 <code>next()</code>：登记发生在元素挂载后，同一帧内步骤总数仍是旧值。"
      :code="lateCode"
    >
      <div class="demo-tour__stack">
        <div v-tour:late="'list'" class="demo-tour__panel">
          <p class="demo-tour__title">数据列表</p>
          <ElButton v-if="!showAdvanced" size="small" @click="showAdvanced = true">
            展开高级筛选
          </ElButton>
        </div>
        <div v-if="showAdvanced" v-tour:late="'advanced'" class="demo-tour__panel is-alt">
          <p class="demo-tour__title">高级筛选</p>
          <p class="demo-tour__sub">这一步的目标刚刚才挂载</p>
        </div>
        <ElButton text type="primary" @click="restartLate()">重置并开始引导</ElButton>
      </div>
      <ElxTour v-model="lateVisible" ns="late" :steps="lateSteps">
        <template #list="{ next }">
          <p class="elx-tour__text">数据列表：当前查询结果，支持排序与行内编辑。</p>
          <div class="elx-tour__actions">
            <ElButton v-if="!showAdvanced" size="small" type="primary" @click="expandLate(next)">
              展开高级筛选并继续
            </ElButton>
            <ElButton v-else size="small" @click="next">下一步</ElButton>
          </div>
        </template>
      </ElxTour>
    </DemoBlock>

    <h2>具名插槽：富内容与自定义按钮</h2>
    <DemoBlock
      title="插槽名即步骤 key"
      description="需要放标签、代码、自定义操作按钮时，写一个与 key 同名的插槽；作用域回传 <code>step / index / total</code> 与 <code>next / prev / goto / close</code>。配合 <code>target-area-clickable</code>（默认开启）可直接操作被高亮的组件。"
      :code="richCode"
    >
      <div class="demo-tour__bar">
        <ElSelect
          v-model="richScope"
          v-tour:rich="'scope'"
          placeholder="数据范围"
          class="demo-tour__input"
        >
          <ElOption label="本人" value="self" />
          <ElOption label="本部门" value="dept" />
          <ElOption label="全公司" value="all" />
        </ElSelect>
        <div v-tour:rich="{ key: 'actions', order: 2 }" class="demo-tour__panel">
          <ElButton size="small" text>编辑</ElButton>
          <ElButton size="small" text type="danger">删除</ElButton>
        </div>
        <ElButton text type="primary" @click="richVisible = true">开始引导</ElButton>
      </div>
      <ElxTour v-model="richVisible" ns="rich" :steps="richSteps">
        <template #scope="{ step, index, total, close, next }">
          <p class="elx-tour__text">{{ step.description ?? '选择这条记录可见的数据范围。' }}</p>
          <p class="elx-tour__hint">
            第 {{ index + 1 }} / {{ total }} 步 · key：<span class="elx-tour__mark">{{
              step.key
            }}</span>
          </p>
          <div class="elx-tour__actions">
            <ElButton size="small" @click="close">跳过引导</ElButton>
            <ElButton size="small" type="primary" @click="next">下一步</ElButton>
          </div>
        </template>
        <template #actions="{ step }">
          <p class="elx-tour__text">
            行内操作直接可点（<code>target-area-clickable</code> 默认开启）。
          </p>
          <p class="elx-tour__hint">插槽内容可放任意组件，本步 key = {{ step.key }}</p>
        </template>
      </ElxTour>
    </DemoBlock>

    <h2>命名空间隔离</h2>
    <DemoBlock
      title="同页面并行多套引导"
      description="两套元素分别登记进 <code>alpha</code> 与 <code>beta</code>，两个 <code>ElxTour</code> 各自读取本命名空间的注册表，步骤互不串扰。指令参数变化（含动态 <code>v-tour:[ns]</code>）会自动从旧注册表迁移。"
      :code="nsCode"
    >
      <div class="demo-tour__stack">
        <div class="demo-tour__bar">
          <strong v-tour:alpha="'alpha-title'">用户管理</strong>
          <ElButton v-tour:alpha="'alpha-tab'" size="small">成员</ElButton>
          <ElButton text type="primary" @click="alphaVisible = true">
            引导 alpha（{{ Object.keys(alphaSteps).length }} 步）
          </ElButton>
        </div>
        <div class="demo-tour__bar">
          <ElInput
            v-tour:beta="'beta-search'"
            size="small"
            placeholder="搜索"
            class="demo-tour__input"
          />
          <ElButton v-tour:beta="'beta-refresh'" size="small">刷新</ElButton>
          <ElButton v-tour:beta="'beta-help'" size="small" circle>?</ElButton>
          <ElButton text type="primary" @click="betaVisible = true">
            引导 beta（{{ Object.keys(betaSteps).length }} 步）
          </ElButton>
        </div>
      </div>
      <ElxTour v-model="alphaVisible" ns="alpha" :steps="alphaSteps" />
      <ElxTour v-model="betaVisible" ns="beta" :steps="betaSteps" />
    </DemoBlock>

    <h2>动态命名空间</h2>
    <DemoBlock
      title="v-tour:[nsVar] 切换时自动迁移"
      description="指令参数用方括号绑定响应式变量。切换单选后 <code>updated</code> 会先从旧注册表摘除该元素再写入新命名空间，下方两个标签实时反映两侧注册表的 <code>getKeys()</code>，不会残留重复步骤。"
      :code="dynCode"
    >
      <div class="demo-tour__stack">
        <div class="demo-tour__bar">
          <ElRadioGroup v-model="dynNs" size="small">
            <ElRadioButton value="team">team</ElRadioButton>
            <ElRadioButton value="project">project</ElRadioButton>
          </ElRadioGroup>
          <ElInput
            v-tour:[dynNs]="'dyn-filter'"
            size="small"
            placeholder="筛选"
            class="demo-tour__input"
          />
          <ElButton v-tour:[dynNs]="'dyn-toolbar'" size="small">工具栏</ElButton>
          <ElButton text type="primary" @click="dynVisible = true">开始引导</ElButton>
        </div>
        <div class="demo-tour__bar">
          <ElTag size="small" effect="plain" round
            >team：{{ dynTeamKeys.join(' / ') || '空' }}</ElTag
          >
          <ElTag size="small" effect="plain" round>
            project：{{ dynProjectKeys.join(' / ') || '空' }}
          </ElTag>
        </div>
      </div>
      <ElxTour v-model="dynVisible" :ns="dynNs" :steps="dynSteps" />
    </DemoBlock>

    <h2>目标在隐藏容器内</h2>
    <DemoBlock
      title="@change 里激活页签再 refresh"
      description="被 <code>v-show</code> 隐藏的页签内元素尺寸为 0，<code>getEl</code> 会返回 <code>null</code>，该 key 进入 <code>missing</code> 并在打开时告警。正确做法是在 <code>change</code> 里先把目标所在页签激活，<code>nextTick</code> 后调实例的 <code>refresh()</code>——本例第 2 步就藏在「高级」页签里。"
      :code="tabCode"
    >
      <div class="demo-tour__stack">
        <ElTabs v-model="activeTab" class="demo-tour__tabs">
          <ElTabPane label="基础" name="base">
            <ElInput v-tour:tab="'baseField'" placeholder="姓名" class="demo-tour__input" />
          </ElTabPane>
          <ElTabPane label="高级" name="adv">
            <ElInput v-tour:tab="'advField'" placeholder="数据权限范围" class="demo-tour__input" />
          </ElTabPane>
        </ElTabs>
        <div class="demo-tour__bar">
          <ElButton v-tour:tab="'tabAction'" type="primary" size="small">保存</ElButton>
          <ElButton text type="primary" @click="startTabTour">开始引导</ElButton>
          <ElTag size="small" effect="plain" round>当前页签：{{ activeTab }}</ElTag>
        </div>
      </div>
      <ElxTour
        ref="tourRef"
        v-model="tabVisible"
        ns="tab"
        :steps="tabSteps"
        @change="onTourChange"
      />
    </DemoBlock>

    <h2>不用 ElxTour，直接驱动 ElTour</h2>
    <p>
      <code>useTour</code> 只负责把注册表算成 <code>steps</code>，你也可以保留官方组件写法，
      仅去掉手工 ref：
    </p>
    <CodeBlock :code="rawCode" lang="vue" label="VUE" />

    <h2>注册表 API</h2>
    <p>需要跨组件读取或彻底重置某套引导时，直接操作命名空间注册表：</p>
    <CodeBlock :code="registryCode" lang="ts" label="TS" />

    <h2>API</h2>

    <h3>v-tour 指令</h3>
    <ApiTable
      :columns="[
        { key: 'name', label: '写法', width: '230px' },
        { key: 'desc', label: '说明' },
        { key: 'type', label: '示例', code: true, width: '300px' },
      ]"
      :rows="directiveRows"
    />

    <h3>ElxTour Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="tourAttrRows" />
    <p>
      其余属性一律透传 <code>ElTour</code>（<code>mask</code>、<code>gap</code>、
      <code>placement</code>、<code>type</code>、<code>z-index</code>、
      <code>target-area-clickable</code>、<code>append-to</code>、
      <code>scroll-into-view-options</code>、<code>show-close</code> 等），步骤级同名属性写在
      <code>steps[key].stepProps</code> 中即可覆盖。
    </p>

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />

    <h3>Events</h3>
    <ApiTable :columns="attrColumns" :rows="eventRows" />

    <h3>Exposes</h3>
    <ApiTable :columns="attrColumns" :rows="exposeRows" />

    <h3>useTour(options)</h3>
    <ApiTable :columns="attrColumns" :rows="useTourRows" />

    <h3>TourStepMeta</h3>
    <ApiTable :columns="metaColumns" :rows="metaRows" />

    <h2>注意事项</h2>
    <ul>
      <li>
        <strong>顺序</strong>：默认按注册先后，<code>v-if</code> / 异步组件下未必等于视觉顺序，
        跨区块请显式写 <code>order</code>，或用 <code>keys</code> 直接钉死顺序与参与范围。
      </li>
      <li>
        <strong>隐藏目标</strong>：<code>getEl</code> 对尺寸为 0 的元素返回 <code>null</code>，
        卡片退化为居中显示（<code>ElTour</code> 既定行为）；这类 key 会出现在
        <code>missing</code> 里，先在 <code>change</code> 里让目标可见再 <code>refresh()</code>。
      </li>
      <li>
        <strong>同 key 多元素</strong>：<code>v-for</code> 里写同一个 key
        是合法的，取目标时返回首个可用节点。
      </li>
      <li>
        <strong>同帧挂载 + 前进</strong>：注册发生在元素挂载后，若先改 <code>v-if</code> 再直接调
        <code>next()</code>，当前帧的步骤总数仍不含新元素，会误判为末步而关闭，需
        <code>await nextTick()</code>。
      </li>
      <li>
        <strong>目标被卸载</strong>：元素卸载会同步撤销登记，步骤总数缩小；若当前下标越界，
        <code>ElxTour</code> 会把它收回到有效范围，因此不要在引导进行中删掉尚未讲到的目标。
      </li>
      <li>
        <strong>滚动跟随</strong>：<code>ElTour</code> 只在开关 / 目标变化与
        <code>resize</code> 时量一次坐标， 而它内置的
        <code>scrollIntoView</code> 默认平滑滚动，目标在首屏之外时会量到旧位置；
        <code>ElxTour</code> 在引导打开期间逐帧重算，页面与内部容器滚动时遮罩都会跟上。
      </li>
      <li>
        <strong>keep-alive</strong>：缓存页面 <code>deactivated</code> 时指令不会注销，
        因此目标按可见性过滤；离开页面再回来无需重新登记。
      </li>
      <li>
        <strong>DOM 模板大小写</strong>：直接写在 HTML 里的指令参数会被小写化，
        <code>v-tour:homePage</code> 需改为 <code>home-page</code> 或改用 SFC 模板。
      </li>
    </ul>
  </div>
</template>

<style scoped>
.demo-tour__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.demo-tour__stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.demo-tour__input {
  width: 180px;
}

.demo-tour__panel {
  padding: 12px;
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  background-color: var(--el-fill-color-lighter);
}

.demo-tour__panel.is-alt {
  border-color: var(--el-color-success-light-5);
  background-color: var(--el-color-success-light-9);
}

.demo-tour__title {
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.demo-tour__sub {
  margin: 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.demo-tour__tabs {
  margin-bottom: 4px;
}
</style>
