<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { RadioListOption, RadioListSortInfo } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

const basicOptions: RadioListOption[] = [
  { label: '按创建时间排序', value: 'created' },
  { label: '按更新时间排序', value: 'updated' },
  { label: '按名称排序', value: 'name' },
  { label: '按热度排序', value: 'hot' },
]
const basicValue = ref('created')
const showBorder = ref(true)

function onSortChange(info: RadioListSortInfo) {
  const moved = info.options[info.newIndex]
  ElMessage.success(`「${moved.label}」从第 ${info.oldIndex + 1} 位移到第 ${info.newIndex + 1} 位`)
}

const controlledOptions = ref<RadioListOption[]>([
  { label: '待处理', value: 'pending' },
  { label: '进行中', value: 'processing' },
  { label: '已完成', value: 'done' },
  { label: '已关闭', value: 'closed' },
])
const controlledValue = ref('pending')
const initialOrder = controlledOptions.value.map((o) => o.value)

function resetOrder() {
  controlledOptions.value = [...controlledOptions.value].sort(
    (a, b) => initialOrder.indexOf(a.value) - initialOrder.indexOf(b.value),
  )
}

const objectOptions: RadioListOption[] = [
  { label: '日视图', value: 'day' },
  { label: '周视图', value: 'week' },
  { label: '月视图', value: 'month' },
  { label: '年视图', value: 'year' },
]
const objectSelected = ref<RadioListOption | null>(objectOptions[1])

interface DeliveryOption extends RadioListOption {
  desc: string
}

const customOptions: DeliveryOption[] = [
  { label: '标准配送', value: 'standard', desc: '3-5 天送达 · 免运费' },
  { label: '加急配送', value: 'express', desc: '次日达 · ¥12' },
  { label: '门店自提', value: 'pickup', desc: '今日可取 · 距您 1.2km' },
]
const customValue = ref('standard')

const disabledOptions: RadioListOption[] = [
  { label: '免费版', value: 'free' },
  { label: '专业版', value: 'pro' },
  { label: '企业版（暂未开放）', value: 'enterprise', disabled: true },
]
const disabledValue = ref('pro')
const groupDisabled = ref(false)
const sortEnabled = ref(true)

const basicCode = `<template>
  <ElSwitch v-model="showBorder" active-text="显示外边框" />
  <ElxRadioList
    v-model="value"
    :options="options"
    :border="showBorder"
    @sort-change="onSortChange"
  />
  <p>当前排序依据：{{ value }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { RadioListOption, RadioListSortInfo } from 'elx-vue'

const options: RadioListOption[] = [
  { label: '按创建时间排序', value: 'created' },
  { label: '按更新时间排序', value: 'updated' },
  { label: '按名称排序', value: 'name' },
  { label: '按热度排序', value: 'hot' },
]
const value = ref('created')
const showBorder = ref(true)

function onSortChange(info: RadioListSortInfo) {
  const moved = info.options[info.newIndex]
  ElMessage.success(\`「\${moved.label}」从第 \${info.oldIndex + 1} 位移到第 \${info.newIndex + 1} 位\`)
}
<\/script>`

const controlledCode = `<template>
  <ElxRadioList
    v-model="value"
    v-model:options="options"
  />
  <p>当前顺序：{{ options.map((o) => o.label).join(' → ') }}</p>
  <ElButton size="small" @click="resetOrder">重置顺序</ElButton>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { RadioListOption } from 'elx-vue'

const options = ref<RadioListOption[]>([
  { label: '待处理', value: 'pending' },
  { label: '进行中', value: 'processing' },
  { label: '已完成', value: 'done' },
  { label: '已关闭', value: 'closed' },
])
const value = ref('pending')
<\/script>`

const objectCode = `<template>
  <ElxRadioList
    v-model:selected-option="selected"
    :options="options"
  />
  <p>选中选项：{{ selected?.label }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { RadioListOption } from 'elx-vue'

const options: RadioListOption[] = [
  { label: '日视图', value: 'day' },
  { label: '周视图', value: 'week' },
  { label: '月视图', value: 'month' },
  { label: '年视图', value: 'year' },
]
const selected = ref<RadioListOption | null>(options[1])
<\/script>`

const customCode = `<ElxRadioList v-model="value" :options="options">
  <template #option="{ option }">
    <div class="delivery-option">
      <strong>{{ option.label }}</strong>
      <small>{{ option.desc }}</small>
    </div>
  </template>
</ElxRadioList>`

const disabledCode = `<ElxSwitch v-model="sortEnabled" active-text="允许拖拽" />
<ElxSwitch v-model="groupDisabled" active-text="禁用整组" />

<ElxRadioList
  v-model="value"
  :options="options"
  :draggable="sortEnabled"
  :disabled="groupDisabled"
/>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '120px' },
]

const attrRows = [
  {
    name: 'model-value / v-model',
    desc: '当前选中值',
    type: 'string / number / boolean',
    default: '—',
  },
  {
    name: 'selected-option / v-model:selected-option',
    desc: '当前选中的选项对象（null 表示未选）；绑定后优先于 model-value 驱动选中态',
    type: 'RadioListOption | null',
    default: '—',
  },
  {
    name: 'options',
    desc: '选项数组，顺序即渲染顺序；支持 v-model:options 接收排序结果',
    type: 'RadioListOption[]',
    default: '必填',
  },
  { name: 'draggable', desc: '是否允许拖拽排序', type: 'boolean', default: 'true' },
  { name: 'border', desc: '是否显示外边框，关闭后为无边框形态', type: 'boolean', default: 'true' },
  {
    name: 'disabled',
    desc: '是否禁用整组（禁用后不可选择、不可拖拽）',
    type: 'boolean',
    default: 'false',
  },
]

const optionColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
]

const optionRows = [
  { name: 'value', desc: '选项值，同时作为渲染 key，需唯一', type: 'string / number / boolean' },
  { name: 'label', desc: '选项文字，缺省时展示 value', type: 'string' },
  { name: 'disabled', desc: '是否禁用该选项（不影响拖拽）', type: 'boolean' },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  { name: 'change', desc: '选中值变化时触发', params: '(value: RadioListValue)' },
  {
    name: 'update:selectedOption',
    desc: '选中变化时触发，配合 v-model:selectedOption 使用',
    params: '(option: RadioListOption | null)',
  },
  {
    name: 'update:options',
    desc: '排序变化时触发，配合 v-model:options 使用',
    params: '(options: RadioListOption[])',
  },
  { name: 'sort-change', desc: '拖拽排序完成后触发', params: '({ oldIndex, newIndex, options })' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '200px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [{ name: 'option', desc: '自定义选项内容，作用域参数为 { option, index }' }]
</script>

<template>
  <div>
    <h1>RadioList 单选列表</h1>
    <p class="docs-lead">
      基于 <code>ElRadioGroup</code> + <code>ElRadioButton</code> 封装的按钮式竖排单选列表，
      直接按住选项按钮即可拖拽排序（原生 HTML5 Drag &amp; Drop，零额外依赖）。 未封装的属性（如
      <code>size</code>、<code>text-color</code> 等）会透传给内部的 ElRadioGroup。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="传入 <code>options</code> 与 <code>v-model</code> 即可使用。按住选项直接拖动调整顺序，松开后触发 <code>sort-change</code>；普通点击（未拖动）正常切换选中值，两者互不干扰。<code>border</code> 控制外边框显示。"
      :code="basicCode"
    >
      <div class="demo-radio-list">
        <ElSwitch v-model="showBorder" active-text="显示外边框" style="margin-bottom: 12px" />
        <ElxRadioList
          v-model="basicValue"
          :options="basicOptions"
          :border="showBorder"
          @sort-change="onSortChange"
        />
        <p class="demo-tip">当前排序依据：{{ basicValue }}</p>
      </div>
    </DemoBlock>

    <h2>受控顺序</h2>
    <DemoBlock
      title="受控顺序（v-model:options）"
      description="使用 <code>v-model:options</code> 将排序结果同步回外部数组，便于持久化或联动其他视图；不使用 v-model 时组件内部也会自行维护顺序。"
      :code="controlledCode"
    >
      <div class="demo-radio-list">
        <ElxRadioList v-model="controlledValue" v-model:options="controlledOptions" />
        <p class="demo-tip">当前顺序：{{ controlledOptions.map((o) => o.label).join(' → ') }}</p>
        <ElButton size="small" @click="resetOrder">重置顺序</ElButton>
      </div>
    </DemoBlock>

    <h2>选中选项对象</h2>
    <DemoBlock
      title="选中选项对象（v-model:selectedOption）"
      description="使用 <code>v-model:selectedOption</code> 直接绑定选中的选项对象，无需再按 value 回查；可与 <code>v-model</code> 同时绑定，两者保持同步。绑定后选中态以 selectedOption 为准，null 表示未选。"
      :code="objectCode"
    >
      <div class="demo-radio-list">
        <ElxRadioList v-model:selected-option="objectSelected" :options="objectOptions" />
        <p class="demo-tip">
          选中选项：{{ objectSelected ? `${objectSelected.label}(${objectSelected.value})` : '无' }}
        </p>
      </div>
    </DemoBlock>

    <h2>自定义选项内容</h2>
    <DemoBlock
      title="自定义选项内容"
      description="通过 <code>option</code> 作用域插槽自定义每个选项的展示内容，插槽参数为 <code>{ option, index }</code>，option 上可携带任意扩展字段。"
      :code="customCode"
    >
      <div class="demo-radio-list">
        <ElxRadioList v-model="customValue" :options="customOptions">
          <template #option="{ option }">
            <div class="delivery-option">
              <strong>{{ option.label }}</strong>
              <small>{{ (option as DeliveryOption).desc }}</small>
            </div>
          </template>
        </ElxRadioList>
      </div>
    </DemoBlock>

    <h2>禁用状态</h2>
    <DemoBlock
      title="禁用状态"
      description="<code>draggable=false</code> 关闭拖拽退化为普通单选组；<code>disabled</code> 禁用整组；单个选项可通过 <code>option.disabled</code> 禁用（仍可参与排序）。"
      :code="disabledCode"
    >
      <div class="demo-radio-list">
        <div class="demo-row" style="margin-bottom: 12px">
          <ElSwitch v-model="sortEnabled" active-text="允许拖拽" />
          <ElSwitch v-model="groupDisabled" active-text="禁用整组" />
        </div>
        <ElxRadioList
          v-model="disabledValue"
          :options="disabledOptions"
          :draggable="sortEnabled"
          :disabled="groupDisabled"
        />
      </div>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>
      其余属性透传给 <code>ElRadioGroup</code>，完整列表参见 Element Plus Radio 文档。 拖拽基于原生
      HTML5 Drag &amp; Drop，移动端触屏暂不支持。
    </p>

    <h3>RadioListOption</h3>
    <ApiTable :columns="optionColumns" :rows="optionRows" />

    <h3>Events</h3>
    <ApiTable :columns="eventColumns" :rows="eventRows" />

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />
  </div>
</template>

<style scoped lang="scss">
.demo-radio-list {
  max-width: 420px;
}

.demo-tip {
  margin: 12px 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.delivery-option {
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
