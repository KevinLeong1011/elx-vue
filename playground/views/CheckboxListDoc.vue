<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { CheckboxListOption, CheckboxListSortInfo } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

const basicOptions: CheckboxListOption[] = [
  { label: '创建时间', value: 'created' },
  { label: '更新时间', value: 'updated' },
  { label: '负责人', value: 'owner' },
  { label: '状态', value: 'status' },
]
const basicValue = ref(['created', 'status'])
const showBorder = ref(true)

function onSortChange(info: CheckboxListSortInfo) {
  const moved = info.data[info.newIndex]
  ElMessage.success(`「${moved.label}」从第 ${info.oldIndex + 1} 位移到第 ${info.newIndex + 1} 位`)
}

const controlledOptions = ref<CheckboxListOption[]>([
  { label: '需求评审', value: 'review' },
  { label: '视觉设计', value: 'design' },
  { label: '前端开发', value: 'develop' },
  { label: '测试验收', value: 'test' },
])
const controlledValue = ref(['review'])
const initialOrder = controlledOptions.value.map((o) => o.value)

function resetOrder() {
  controlledOptions.value = [...controlledOptions.value].sort(
    (a, b) => initialOrder.indexOf(a.value) - initialOrder.indexOf(b.value),
  )
}

const objectOptions: CheckboxListOption[] = [
  { label: '周一', value: 'mon' },
  { label: '周二', value: 'tue' },
  { label: '周三', value: 'wed' },
  { label: '周四', value: 'thu' },
  { label: '周五', value: 'fri' },
]
const objectSelected = ref<CheckboxListOption[]>([objectOptions[0], objectOptions[2]])

interface ChannelOption extends CheckboxListOption {
  desc: string
}

const customOptions: ChannelOption[] = [
  { label: '邮件通知', value: 'email', desc: '重要动态发送至邮箱 · 每日汇总' },
  { label: '短信通知', value: 'sms', desc: '仅紧急事件 · 可能产生费用' },
  { label: '站内信', value: 'inbox', desc: '全部动态实时推送' },
]
const customValue = ref(['email', 'inbox'])

const disabledOptions: CheckboxListOption[] = [
  { label: '基础报表', value: 'report' },
  { label: '数据导出', value: 'export' },
  { label: '高级分析（暂未开放）', value: 'analysis', disabled: true },
]
const disabledValue = ref(['report'])
const groupDisabled = ref(false)
const sortEnabled = ref(true)

const scrollOptions: CheckboxListOption[] = Array.from({ length: 12 }, (_, i) => ({
  label: `显示字段 ${i + 1}`,
  value: `f${i + 1}`
}))
const scrollValue = ref(['f1', 'f3'])

const basicCode = `<template>
  <ElSwitch v-model="showBorder" active-text="显示外边框" />
  <ElxCheckboxList
    v-model="value"
    :data="options"
    :border="showBorder"
    @sort-change="onSortChange"
  />
  <p>当前显示字段：{{ value.join('、') }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { CheckboxListOption, CheckboxListSortInfo } from 'elx-vue'

const options: CheckboxListOption[] = [
  { label: '创建时间', value: 'created' },
  { label: '更新时间', value: 'updated' },
  { label: '负责人', value: 'owner' },
  { label: '状态', value: 'status' },
]
const value = ref(['created', 'status'])
const showBorder = ref(true)

function onSortChange(info: CheckboxListSortInfo) {
  const moved = info.data[info.newIndex]
  ElMessage.success(\`「\${moved.label}」从第 \${info.oldIndex + 1} 位移到第 \${info.newIndex + 1} 位\`)
}
<\/script>`

const controlledCode = `<template>
  <ElxCheckboxList
    v-model="value"
    v-model:data="options"
  />
  <p>当前顺序：{{ options.map((o) => o.label).join(' → ') }}</p>
  <ElButton size="small" @click="resetOrder">重置顺序</ElButton>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CheckboxListOption } from 'elx-vue'

const options = ref<CheckboxListOption[]>([
  { label: '需求评审', value: 'review' },
  { label: '视觉设计', value: 'design' },
  { label: '前端开发', value: 'develop' },
  { label: '测试验收', value: 'test' },
])
const value = ref(['review'])
<\/script>`

const objectCode = `<template>
  <ElxCheckboxList
    v-model:selected-items="selected"
    :data="options"
  />
  <p>选中选项：{{ selected.map((o) => o.label).join('、') }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CheckboxListOption } from 'elx-vue'

const options: CheckboxListOption[] = [
  { label: '周一', value: 'mon' },
  { label: '周二', value: 'tue' },
  { label: '周三', value: 'wed' },
  { label: '周四', value: 'thu' },
  { label: '周五', value: 'fri' },
]
const selected = ref<CheckboxListOption[]>([options[0], options[2]])
<\/script>`

const customCode = `<ElxCheckboxList v-model="value" :data="options">
  <template #renderItem="{ item }">
    <div class="channel-option">
      <strong>{{ item.label }}</strong>
      <small>{{ item.desc }}</small>
    </div>
  </template>
</ElxCheckboxList>`

const disabledCode = `<ElSwitch v-model="sortEnabled" active-text="允许拖拽" />
<ElSwitch v-model="groupDisabled" active-text="禁用整组" />

<ElxCheckboxList
  v-model="value"
  :data="options"
  :draggable="sortEnabled"
  :disabled="groupDisabled"
/>`

const scrollCode = `<template>
  <ElxCheckboxList v-model="value" :data="options" :max-height="200" width="280px" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CheckboxListOption } from 'elx-vue'

const options: CheckboxListOption[] = Array.from({ length: 12 }, (_, i) => ({
  label: \`显示字段 \${i + 1}\`,
  value: \`f\${i + 1}\`,
}))
const value = ref(['f1', 'f3'])
<\/script>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '120px' },
]

const attrRows = [
  {
    name: 'model-value / v-model',
    desc: '当前选中值数组',
    type: '(string / number)[]',
    default: '—',
  },
  {
    name: 'selected-items / v-model:selected-items',
    desc: '当前选中的选项对象数组；绑定后优先于 model-value 驱动选中态',
    type: 'CheckboxListOption[]',
    default: '—',
  },
  {
    name: 'value-key',
    desc: '用作唯一值的字段名',
    type: 'string',
    default: "'value'",
  },
  {
    name: 'data',
    desc: '数据数组，顺序即渲染顺序；支持 v-model:data 接收排序结果',
    type: 'CheckboxListOption[]',
    default: '必填',
  },
  { name: 'draggable', desc: '是否允许拖拽排序', type: 'boolean', default: 'true' },
  {
    name: 'border',
    desc: '是否显示外边框与行分隔线，关闭后为无边框形态',
    type: 'boolean',
    default: 'true',
  },
  {
    name: 'disabled',
    desc: '是否禁用整组（禁用后不可选择、不可拖拽）',
    type: 'boolean',
    default: 'false',
  },
  {
    name: 'max-height',
    desc: '外层滚动容器最大高度，超出后内部滚动且外边框固定；数字按 px，字符串原样（支持 calc 等）',
    type: 'string / number',
    default: '—',
  },
  {
    name: 'width',
    desc: '外层滚动容器宽度，缺省撑满父级；数字按 px，字符串原样（支持 calc 等）',
    type: 'string / number',
    default: '—',
  },
]

const optionColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
]

const optionRows = [
  { name: 'value', desc: '选项值，同时作为渲染 key，需唯一', type: 'string / number' },
  { name: 'label', desc: '选项文字，缺省时展示 value', type: 'string' },
  { name: 'disabled', desc: '是否禁用该选项（不影响拖拽）', type: 'boolean' },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  { name: 'change', desc: '选中值变化时触发', params: '(value: CheckboxListValue[])' },
  {
    name: 'update:selectedItems',
    desc: '选中变化时触发，配合 v-model:selectedItems 使用',
    params: '(items: CheckboxListOption[])',
  },
  {
    name: 'update:data',
    desc: '排序变化时触发，配合 v-model:data 使用',
    params: '(data: CheckboxListOption[])',
  },
  { name: 'sort-change', desc: '拖拽排序完成后触发', params: '({ oldIndex, newIndex, data })' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '200px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [{ name: 'renderItem', desc: '自定义选项内容，作用域参数为 { item, index }' }]
</script>

<template>
  <div>
    <h1>CheckboxList 多选列表</h1>
    <p class="docs-lead">
      基于 <code>ElCheckboxGroup</code> + <code>ElCheckbox</code> 封装的勾选框式竖排多选列表，
      直接按住选项行即可拖拽排序（原生 HTML5 Drag &amp; Drop，零额外依赖）。 未封装的属性（如
      <code>min</code>、<code>max</code>、<code>size</code> 等）会透传给内部的 ElCheckboxGroup。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="传入 <code>data</code> 与 <code>v-model</code>（数组）即可使用。按住选项直接拖动调整顺序，松开后触发 <code>sort-change</code>；普通点击（未拖动）正常勾选/取消，两者互不干扰。<code>border</code> 控制外边框与行分隔线显示。"
      :code="basicCode"
    >
      <div class="demo-checkbox-list">
        <ElSwitch v-model="showBorder" active-text="显示外边框" style="margin-bottom: 12px" />
        <ElxCheckboxList
          v-model="basicValue"
          :data="basicOptions"
          :border="showBorder"
          @sort-change="onSortChange"
        />
        <p class="demo-tip">当前显示字段：{{ basicValue.join('、') || '无' }}</p>
      </div>
    </DemoBlock>

    <h2>受控顺序</h2>
    <DemoBlock
      title="受控顺序（v-model:data）"
      description="使用 <code>v-model:data</code> 将排序结果同步回外部数组，便于持久化或联动其他视图；不使用 v-model 时组件内部也会自行维护顺序。"
      :code="controlledCode"
    >
      <div class="demo-checkbox-list">
        <ElxCheckboxList v-model="controlledValue" v-model:data="controlledOptions" />
        <p class="demo-tip">当前顺序：{{ controlledOptions.map((o) => o.label).join(' → ') }}</p>
        <ElButton size="small" @click="resetOrder">重置顺序</ElButton>
      </div>
    </DemoBlock>

    <h2>选中选项对象</h2>
    <DemoBlock
      title="选中选项对象（v-model:selectedItems）"
      description="使用 <code>v-model:selectedItems</code> 直接绑定选中的选项对象数组，无需再按 value 回查；可与 <code>v-model</code> 同时绑定，两者保持同步。绑定后选中态以 selectedItems 为准。"
      :code="objectCode"
    >
      <div class="demo-checkbox-list">
        <ElxCheckboxList v-model:selected-items="objectSelected" :data="objectOptions" />
        <p class="demo-tip">
          选中选项：{{ objectSelected.map((o) => `${o.label}(${o.value})`).join('、') || '无' }}
        </p>
      </div>
    </DemoBlock>

    <h2>自定义选项内容</h2>
    <DemoBlock
      title="自定义选项内容"
      description="通过 <code>renderItem</code> 作用域插槽自定义每个选项的展示内容，插槽参数为 <code>{ item, index }</code>，item 上可携带任意扩展字段。"
      :code="customCode"
    >
      <div class="demo-checkbox-list">
        <ElxCheckboxList v-model="customValue" :data="customOptions">
          <template #renderItem="{ item }">
            <div class="channel-option">
              <strong>{{ item.label }}</strong>
              <small>{{ (item as ChannelOption).desc }}</small>
            </div>
          </template>
        </ElxCheckboxList>
      </div>
    </DemoBlock>

    <h2>禁用状态</h2>
    <DemoBlock
      title="禁用状态"
      description="<code>draggable=false</code> 关闭拖拽退化为普通多选组；<code>disabled</code> 禁用整组；单个选项可通过 <code>item.disabled</code> 禁用（仍可参与排序）。"
      :code="disabledCode"
    >
      <div class="demo-checkbox-list">
        <div class="demo-row" style="margin-bottom: 12px">
          <ElSwitch v-model="sortEnabled" active-text="允许拖拽" />
          <ElSwitch v-model="groupDisabled" active-text="禁用整组" />
        </div>
        <ElxCheckboxList
          v-model="disabledValue"
          :data="disabledOptions"
          :draggable="sortEnabled"
          :disabled="groupDisabled"
        />
      </div>
    </DemoBlock>

    <h2>滚动容器</h2>
    <DemoBlock
      title="限制高度滚动"
      description="通过 <code>max-height</code> 限制外层容器高度，选项超出后在容器内部滚动；外边框与行分隔线固定在容器上，不随内容滚走。<code>width</code> 控制容器宽度，缺省撑满父级。二者数字按 px 处理，字符串原样生效（如 <code>'calc(100% - 40px)'</code>）。"
      :code="scrollCode"
    >
      <div class="demo-checkbox-list">
        <ElxCheckboxList
          v-model="scrollValue"
          :data="scrollOptions"
          :max-height="200"
          width="280px"
        />
        <p class="demo-tip">当前显示字段：{{ scrollValue.join('、') || '无' }}</p>
      </div>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>
      其余属性透传给 <code>ElCheckboxGroup</code>，完整列表参见 Element Plus Checkbox 文档。
      拖拽基于原生 HTML5 Drag &amp; Drop，移动端触屏暂不支持。
    </p>

    <h3>CheckboxListOption</h3>
    <ApiTable :columns="optionColumns" :rows="optionRows" />

    <h3>Events</h3>
    <ApiTable :columns="eventColumns" :rows="eventRows" />

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />
  </div>
</template>

<style scoped lang="scss">
.demo-checkbox-list {
  max-width: 420px;
}

.demo-tip {
  margin: 12px 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.channel-option {
  display: flex;
  flex-direction: column;
  line-height: 1.5;

  strong {
    font-weight: 500;
    color: inherit;
  }

  small {
    font-size: 12px;
    color: inherit;
    opacity: 0.75;
  }
}
</style>
