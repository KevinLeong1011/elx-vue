<script setup lang="ts">
import { ref } from 'vue'
import {
  ElButton,
  ElColorPicker,
  ElMessage,
  ElRadioButton,
  ElRadioGroup,
  ElSlider,
  ElSwitch,
  ElTag,
} from 'element-plus'
import type { DivideGroupAlign, DivideGroupDirection, DivideGroupLine } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

function onAction(name: string) {
  ElMessage.info(`点击了「${name}」`)
}

/* ---------- 样式调节 ---------- */

const direction = ref<DivideGroupDirection>('horizontal')
const line = ref<DivideGroupLine>('solid')
const thickness = ref(1)
const gap = ref(16)
const align = ref<DivideGroupAlign>('center')
const color = ref('')

const alignOptions: Array<{ value: DivideGroupAlign; label: string }> = [
  { value: 'start', label: 'start' },
  { value: 'center', label: 'center' },
  { value: 'end', label: 'end' },
  { value: 'stretch', label: 'stretch' },
]

/* ---------- 动态子项 ---------- */

const tags = ref(['已提交', '待审核', '已通过'])

function addTag() {
  if (tags.value.length >= 6) {
    ElMessage.warning('最多 6 个标签')
    return
  }
  tags.value.push(`标签 ${tags.value.length + 1}`)
}

function removeTag() {
  if (!tags.value.length) {
    ElMessage.info('已经没有标签了')
    return
  }
  tags.value.pop()
}

/* ---------- 统计栏与分组 ---------- */

const stats = [
  { label: '总工时', value: 1286 },
  { label: '进行中', value: 18 },
  { label: '已交付', value: 94 },
  { label: '逾期', value: 3 },
]

const notify = ref(true)
const archive = ref(false)

/* ---------- 示例源码 ---------- */

const basicCode = `<template>
  <ElxDivideGroup>
    <ElButton text @click="onAction('编辑')">编辑</ElButton>
    <ElButton text @click="onAction('复制')">复制</ElButton>
    <ElButton text type="danger" @click="onAction('删除')">删除</ElButton>
  </ElxDivideGroup>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'

function onAction(name: string) {
  ElMessage.info(\`点击了「\${name}」\`)
}
<\/script>`

const styleCode = `<template>
  <ElxDivideGroup
    :direction="direction"
    :line="line"
    :thickness="thickness"
    :gap="gap"
    :align="align"
    :color="color"
  >
    <div class="demo-cell">内容块 A</div>
    <div class="demo-cell is-tall">内容块 B<br />两行高度</div>
    <div class="demo-cell">内容块 C</div>
  </ElxDivideGroup>
<\/script>`

const equalCode = `<template>
  <ElxDivideGroup equal :gap="20">
    <div v-for="stat in stats" :key="stat.label" class="demo-stat">
      <div class="demo-stat__value">{{ stat.value }}</div>
      <div class="demo-stat__label">{{ stat.label }}</div>
    </div>
  </ElxDivideGroup>
</template>

<script setup lang="ts">
const stats = [
  { label: '总工时', value: 1286 },
  { label: '进行中', value: 18 },
  { label: '已交付', value: 94 },
  { label: '逾期', value: 3 },
]
<\/script>`

const dynamicCode = `<template>
  <ElxDivideGroup>
    <!-- v-for 产生的 Fragment 会被展开，每个子项之间才插入分隔线 -->
    <ElTag v-for="tag in tags" :key="tag" type="info" effect="plain">{{ tag }}</ElTag>
  </ElxDivideGroup>

  <ElButton size="small" @click="addTag">增加一项</ElButton>
  <ElButton size="small" @click="removeTag">减少一项</ElButton>
<\/script>`

const groupCode = `<template>
  <ElxDivideGroup direction="vertical" :gap="20">
    <div class="row">
      <span>通知方式</span>
      <ElSwitch v-model="notify" />
    </div>
    <div class="row">
      <span>自动归档</span>
      <ElSwitch v-model="archive" />
    </div>
    <div class="row">
      <span>当前状态</span>
      <ElTag>{{ notify && archive ? '全部启用' : '部分关闭' }}</ElTag>
    </div>
  </ElxDivideGroup>
<\/script>`

/* ---------- API ---------- */

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '180px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '150px' },
]

const attrRows = [
  {
    name: 'direction',
    desc: '子项排列方向，horizontal 用竖线分隔，vertical 用横线分隔',
    type: "'horizontal' | 'vertical'",
    default: 'horizontal',
  },
  {
    name: 'line',
    desc: '分隔线线型，映射到 ElDivider 的 border-style',
    type: "'solid' | 'dashed'",
    default: 'solid',
  },
  { name: 'thickness', desc: '分隔线粗细（px）', type: 'number', default: '1' },
  { name: 'gap', desc: '分隔线与相邻子项的间距（px）', type: 'number', default: '16' },
  { name: 'color', desc: '分隔线颜色，留空则继承 --el-border-color', type: 'string', default: '—' },
  {
    name: 'align',
    desc: '交叉轴对齐，未设置时横排为 center、纵排为 stretch',
    type: "'start' | 'center' | 'end' | 'stretch'",
    default: '—',
  },
  { name: 'equal', desc: '是否让各子项等分剩余空间', type: 'boolean', default: 'false' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '180px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [
  { name: 'default', desc: '需要被分隔的子项，每个根节点视为一项（v-for 的 Fragment 会被展开）' },
]
</script>

<template>
  <div>
    <h1>DivideGroup 分隔线组</h1>
    <p class="docs-lead">
      自动在默认插槽的相邻子项之间插入
      <code>ElDivider</code>，省去手写分隔线、还要记得删掉末尾那一条的琐碎。
      横排时得到竖线、纵排时得到横线，粗细 / 间距 / 线型 /
      颜色全部由属性控制，子项数量变化时分隔线数量自动跟随。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="横向操作项"
      description="默认横排，相邻子项之间插入一条竖线；最后一个子项后面不会出现多余的分隔线。"
      :code="basicCode"
    >
      <ElxDivideGroup>
        <ElButton text @click="onAction('编辑')">编辑</ElButton>
        <ElButton text @click="onAction('复制')">复制</ElButton>
        <ElButton text type="danger" @click="onAction('删除')">删除</ElButton>
      </ElxDivideGroup>

      <ElxDivideGroup :gap="12" style="margin-top: 16px">
        <ElTag type="success" effect="plain">已提交</ElTag>
        <ElTag type="warning" effect="plain">待审核</ElTag>
        <ElTag type="info" effect="plain">已通过</ElTag>
      </ElxDivideGroup>
    </DemoBlock>

    <h2>样式调节</h2>
    <DemoBlock
      title="方向 / 线型 / 粗细 / 间距"
      description="分隔线会被拉满整行高度（横排）或整行宽度（纵排），因此高低不齐的子项也能被一条完整的线隔开，而不是 EP 原生的 1em 短线。"
      :code="styleCode"
    >
      <div class="demo-col">
        <div class="demo-row">
          <ElRadioGroup v-model="direction" size="small">
            <ElRadioButton value="horizontal">横排</ElRadioButton>
            <ElRadioButton value="vertical">纵排</ElRadioButton>
          </ElRadioGroup>
          <ElRadioGroup v-model="line" size="small">
            <ElRadioButton value="solid">实线</ElRadioButton>
            <ElRadioButton value="dashed">虚线</ElRadioButton>
          </ElRadioGroup>
        </div>
        <div class="demo-row">
          <span class="demo-field">
            粗细
            <ElSlider v-model="thickness" :min="1" :max="6" class="demo-field__slider" />
          </span>
          <span class="demo-field">
            间距
            <ElSlider v-model="gap" :min="0" :max="48" class="demo-field__slider" />
          </span>
          <span class="demo-field">
            颜色
            <ElColorPicker v-model="color" size="small" />
          </span>
        </div>
        <div class="demo-row">
          <ElRadioGroup v-model="align" size="small">
            <ElRadioButton v-for="opt in alignOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </ElRadioButton>
          </ElRadioGroup>
        </div>
      </div>

      <ElxDivideGroup
        class="demo-stage"
        :direction="direction"
        :line="line"
        :thickness="thickness"
        :gap="gap"
        :align="align"
        :color="color"
      >
        <div class="demo-cell">内容块 A</div>
        <div class="demo-cell is-tall">内容块 B<br />两行高度</div>
        <div class="demo-cell">内容块 C</div>
      </ElxDivideGroup>
    </DemoBlock>

    <h2>等分内容块</h2>
    <DemoBlock
      title="equal 统计栏"
      description="开启 <code>equal</code> 后每个子项 <code>flex: 1</code> 平分剩余空间（分隔线不参与伸缩），适合做统计栏、卡片横排这类等宽布局。"
      :code="equalCode"
    >
      <ElxDivideGroup equal :gap="20">
        <div v-for="stat in stats" :key="stat.label" class="demo-stat">
          <div class="demo-stat__value">{{ stat.value }}</div>
          <div class="demo-stat__label">{{ stat.label }}</div>
        </div>
      </ElxDivideGroup>
    </DemoBlock>

    <h2>动态子项</h2>
    <DemoBlock
      title="数量变化时分隔线跟随"
      description="插槽内容每次渲染重新求值，增删子项后分隔线条数同步刷新；只剩一项时不会出现任何线。"
      :code="dynamicCode"
    >
      <div class="demo-col">
        <ElxDivideGroup style="min-height: 24px">
          <ElTag v-for="tag in tags" :key="tag" type="info" effect="plain">{{ tag }}</ElTag>
        </ElxDivideGroup>
        <div class="demo-row">
          <ElButton size="small" @click="addTag">增加一项</ElButton>
          <ElButton size="small" @click="removeTag">减少一项</ElButton>
        </div>
      </div>
    </DemoBlock>

    <h2>搭配开关与提示</h2>
    <DemoBlock
      title="作为信息分组容器"
      description="纵排模式下用横线分组，等价于一个自带分隔的区块容器，无需为每组内容手写 border-bottom 与末项去线。"
      :code="groupCode"
    >
      <ElxDivideGroup direction="vertical" :gap="20" class="demo-stage">
        <div class="demo-group">
          <span class="demo-group__label">通知方式</span>
          <ElSwitch v-model="notify" inline-prompt active-text="开" inactive-text="关" />
        </div>
        <div class="demo-group">
          <span class="demo-group__label">自动归档</span>
          <ElSwitch v-model="archive" inline-prompt active-text="开" inactive-text="关" />
        </div>
        <div class="demo-group">
          <span class="demo-group__label">当前状态</span>
          <ElTag :type="notify && archive ? 'success' : 'warning'" effect="plain">
            {{ notify && archive ? '全部启用' : '部分关闭' }}
          </ElTag>
        </div>
      </ElxDivideGroup>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>
      其余属性（如 <code>class</code>、<code>style</code>）透传给根容器。分隔线本身由
      <code>ElDivider</code> 渲染，如需更多定制可参考 Element Plus Divider 文档。
    </p>

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />
  </div>
</template>

<style scoped>
.demo-cell {
  flex: none;
  padding: 12px 16px;
  border-radius: 6px;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-regular);
  font-size: 14px;
  line-height: 22px;
  text-align: center;
}

.demo-stage {
  margin-top: 16px;
  padding: 16px;
  border: 1px dashed var(--el-border-color);
  border-radius: 8px;
}

.demo-field {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.demo-field__slider {
  width: 120px;
}

.demo-stat {
  text-align: center;
}

.demo-stat__value {
  font-size: 24px;
  font-weight: 600;
  line-height: 32px;
  color: var(--el-color-primary);
}

.demo-stat__label {
  margin-top: 4px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.demo-group {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.demo-group__label {
  font-size: 14px;
  color: var(--el-text-color-primary);
}
</style>
