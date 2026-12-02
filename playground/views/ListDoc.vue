<script setup lang="ts">
import { ref } from 'vue'
import type { ListOption } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

const basicOptions: ListOption[] = [
  { label: '选项一', value: 'one' },
  { label: '选项二', value: 'two' },
  { label: '选项三', value: 'three' },
  { label: '选项四', value: 'four' },
]
const selectedOption = ref<ListOption | null>(null)

const multipleOptions: ListOption[] = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai' },
  { label: '广州', value: 'guangzhou' },
  { label: '深圳', value: 'shenzhen' },
  { label: '杭州', value: 'hangzhou' },
]
const selectedOptions = ref<ListOption[]>([multipleOptions[0]])

interface CityOption extends ListOption {
  desc: string
}

const customOptions: CityOption[] = [
  { label: '标准配送', value: 'standard', desc: '3-5 天送达 · 免运费' },
  { label: '加急配送', value: 'express', desc: '次日达 · ¥12' },
  { label: '门店自提', value: 'pickup', desc: '今日可取 · 距您 1.2km' },
]
const customSelected = ref<ListOption | null>(null)

const disabledOptions: ListOption[] = [
  { label: '免费版', value: 'free' },
  { label: '专业版', value: 'pro' },
  { label: '企业版（暂未开放）', value: 'enterprise', disabled: true },
]
const disabledSelected = ref<ListOption | null>(disabledOptions[1])
const groupDisabled = ref(false)

const basicCode = `<template>
  <ElxList
    v-model:selected-option="selectedOption"
    :options="options"
    placeholder="请选择"
    clearable
  />
  <p>当前选中：{{ selectedOption?.label ?? '无' }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { ListOption } from 'elx-vue'

const options: ListOption[] = [
  { label: '选项一', value: 'one' },
  { label: '选项二', value: 'two' },
  { label: '选项三', value: 'three' },
  { label: '选项四', value: 'four' },
]
const selectedOption = ref<ListOption | null>(null)
<\/script>`

const multipleCode = `<template>
  <ElxList
    v-model:selected-options="selectedOptions"
    :options="options"
    multiple
    collapse-tags
    collapse-tags-tooltip
    placeholder="请选择城市"
  />
  <p>已选：{{ selectedOptions.map((o) => o.label).join('、') || '无' }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { ListOption } from 'elx-vue'

const options: ListOption[] = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai' },
  { label: '广州', value: 'guangzhou' },
  { label: '深圳', value: 'shenzhen' },
  { label: '杭州', value: 'hangzhou' },
]
const selectedOptions = ref<ListOption[]>([options[0]])
<\/script>`

const customCode = `<ElxList v-model:selected-option="selected" :options="options">
  <template #option="{ option }">
    <div class="delivery-option">
      <strong>{{ option.label }}</strong>
      <small>{{ option.desc }}</small>
    </div>
  </template>
</ElxList>`

const disabledCode = `<ElSwitch v-model="groupDisabled" active-text="禁用组件" />

<ElxList
  v-model:selected-option="selected"
  :options="options"
  :disabled="groupDisabled"
/>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '220px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '120px' },
]

const attrRows = [
  { name: 'options', desc: '选项数组', type: 'ListOption[]', default: '必填' },
  {
    name: 'selected-option / v-model:selected-option',
    desc: '单选模式下当前选中的选项对象，清空时为 null',
    type: 'ListOption / null',
    default: '—',
  },
  {
    name: 'selected-options / v-model:selected-options',
    desc: '多选模式下当前选中的选项对象数组',
    type: 'ListOption[]',
    default: '—',
  },
  {
    name: 'multiple',
    desc: '是否多选：true 走 selectedOptions，false 走 selectedOption',
    type: 'boolean',
    default: 'false',
  },
  { name: 'disabled', desc: '是否禁用', type: 'boolean', default: 'false' },
]

const optionColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
]

const optionRows = [
  { name: 'value', desc: '选项值，作为选项唯一标识，需唯一', type: 'string / number' },
  { name: 'label', desc: '选项文字，缺省时展示 value', type: 'string' },
  { name: 'disabled', desc: '是否禁用该选项', type: 'boolean' },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  {
    name: 'change',
    desc: '选中项变化时触发，单选抛出选项对象（清空为 null），多选抛出选项对象数组',
    params: '(option: ListOption / ListOption[] / null)',
  },
  { name: 'remove-tag', desc: '多选模式下移除某个已选标签时触发', params: '(option: ListOption)' },
  { name: 'clear', desc: '点击清空按钮时触发', params: '—' },
  { name: 'visible-change', desc: '下拉框出现/隐藏时触发', params: '(visible: boolean)' },
  { name: 'focus / blur', desc: '输入框聚焦 / 失焦时触发', params: '(event: FocusEvent)' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '200px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [
  { name: 'option', desc: '自定义选项内容，作用域参数为 { option, index }' },
  { name: 'empty', desc: '无选项时的空状态内容' },
  { name: 'header / footer', desc: '下拉列表头部 / 底部内容' },
  { name: 'prefix', desc: '输入框前置内容' },
]
</script>

<template>
  <div>
    <h1>List 下拉列表</h1>
    <p class="docs-lead">
      基于 <code>ElSelect</code> + <code>ElOption</code> 封装的下拉列表，选中态以完整选项对象承载：
      单选使用 <code>v-model:selected-option</code>，多选使用
      <code>v-model:selected-options</code>， 可直接读取
      <code>label</code> 及选项上携带的任意扩展字段。 未封装的属性（如
      <code>placeholder</code>、<code>clearable</code>、<code>filterable</code> 等）会透传给内部的
      ElSelect。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="单选（v-model:selected-option）"
      description="传入 <code>options</code> 并绑定 <code>v-model:selected-option</code> 即可使用，选中后拿到的是完整选项对象而非 value；配合 <code>clearable</code> 清空后回到 <code>null</code>。"
      :code="basicCode"
    >
      <div class="demo-list">
        <ElxList
          v-model:selected-option="selectedOption"
          :options="basicOptions"
          placeholder="请选择"
          clearable
        />
        <p class="demo-tip">当前选中：{{ selectedOption?.label ?? '无' }}</p>
      </div>
    </DemoBlock>

    <h2>多选</h2>
    <DemoBlock
      title="多选（v-model:selected-options）"
      description="设置 <code>multiple</code> 后改用 <code>v-model:selected-options</code> 绑定选项对象数组；<code>collapse-tags</code> 等 ElSelect 属性可直接透传使用。"
      :code="multipleCode"
    >
      <div class="demo-list">
        <ElxList
          v-model:selected-options="selectedOptions"
          :options="multipleOptions"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请选择城市"
        />
        <p class="demo-tip">已选：{{ selectedOptions.map((o) => o.label).join('、') || '无' }}</p>
      </div>
    </DemoBlock>

    <h2>自定义选项内容</h2>
    <DemoBlock
      title="自定义选项内容"
      description="通过 <code>option</code> 作用域插槽自定义每个选项的展示内容，插槽参数为 <code>{ option, index }</code>，option 上可携带任意扩展字段。"
      :code="customCode"
    >
      <div class="demo-list">
        <ElxList v-model:selected-option="customSelected" :options="customOptions">
          <template #option="{ option }">
            <div class="delivery-option">
              <strong>{{ option.label }}</strong>
              <small>{{ (option as CityOption).desc }}</small>
            </div>
          </template>
        </ElxList>
      </div>
    </DemoBlock>

    <h2>禁用状态</h2>
    <DemoBlock
      title="禁用状态"
      description="<code>disabled</code> 禁用整个组件；单个选项可通过 <code>option.disabled</code> 禁用。"
      :code="disabledCode"
    >
      <div class="demo-list">
        <ElSwitch v-model="groupDisabled" active-text="禁用组件" style="margin-bottom: 12px" />
        <ElxList
          v-model:selected-option="disabledSelected"
          :options="disabledOptions"
          :disabled="groupDisabled"
        />
      </div>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>其余属性透传给 <code>ElSelect</code>，完整列表参见 Element Plus Select 文档。</p>

    <h3>ListOption</h3>
    <ApiTable :columns="optionColumns" :rows="optionRows" />

    <h3>Events</h3>
    <ApiTable :columns="eventColumns" :rows="eventRows" />

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />
  </div>
</template>

<style scoped lang="scss">
.demo-list {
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
