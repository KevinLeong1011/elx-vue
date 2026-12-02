<script setup lang="ts">
import { ref } from 'vue'
import type { CascaderOption } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

interface AreaOption extends CascaderOption {
  value: string
  label: string
  children?: AreaOption[]
}

const areaOptions: AreaOption[] = [
  {
    value: 'zhejiang',
    label: '浙江',
    children: [
      {
        value: 'hangzhou',
        label: '杭州',
        children: [
          { value: 'xihu', label: '西湖区' },
          { value: 'yuhang', label: '余杭区' },
        ],
      },
      {
        value: 'ningbo',
        label: '宁波',
        children: [
          { value: 'jiangbei', label: '江北区' },
          { value: 'zhenhai', label: '镇海区' },
        ],
      },
    ],
  },
  {
    value: 'jiangsu',
    label: '江苏',
    children: [
      {
        value: 'nanjing',
        label: '南京',
        children: [
          { value: 'xuanwu', label: '玄武区' },
          { value: 'gulou', label: '鼓楼区' },
        ],
      },
      {
        value: 'suzhou',
        label: '苏州',
        children: [
          { value: 'gusu', label: '姑苏区' },
          { value: 'wujiang', label: '吴江区' },
          { value: 'kunshan', label: '昆山市', disabled: true },
        ],
      },
    ],
  },
]

const basicValue = ref<string[]>(['zhejiang', 'hangzhou', 'xihu'])

const searchValue = ref<string[]>([])

interface DeptOption extends CascaderOption {
  deptId: number
  deptName: string
  subDepts?: DeptOption[]
}

const deptOptions: DeptOption[] = [
  {
    deptId: 1,
    deptName: '研发中心',
    subDepts: [
      { deptId: 11, deptName: '基础架构组' },
      { deptId: 12, deptName: '业务研发组' },
    ],
  },
  {
    deptId: 2,
    deptName: '市场中心',
    subDepts: [
      { deptId: 21, deptName: '品牌组' },
      { deptId: 22, deptName: '渠道组', disabled: true },
    ],
  },
]
const deptValue = ref<number[]>([1, 12])

const objectPath = ref<CascaderOption[]>([
  areaOptions[1],
  areaOptions[1].children![0],
  areaOptions[1].children![0].children![0],
])
const objectPathValue = ref<(string | number)[]>(['jiangsu', 'nanjing', 'xuanwu'])

const lazyOptions = ref<CascaderOption[]>([
  { value: 'category-1', label: '分类一' },
  { value: 'category-2', label: '分类二（叶子）', leaf: true },
  { value: 'category-3', label: '分类三' },
])

const displayValue = ref<string[]>(['jiangsu', 'suzhou', 'gusu'])

const disabledValue = ref<string[]>(['zhejiang', 'ningbo', 'zhenhai'])
const groupDisabled = ref(false)

function loadLazy(option: CascaderOption | null) {
  if (!option) return
  const target = option as { value: string; label?: string; children?: CascaderOption[] }
  if (target.children?.length) return
  setTimeout(() => {
    target.children = Array.from({ length: 3 }, (_, index) => ({
      value: `${target.value}-${index + 1}`,
      label: `${target.label} 子项 ${index + 1}`,
      leaf: true,
    }))
  }, 400)
}

const basicCode = `<template>
  <ElxCascader v-model="value" :options="options" clearable />
  <p>当前路径：{{ value.join(' / ') }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CascaderOption } from 'elx-vue'

const options: CascaderOption[] = [
  {
    value: 'zhejiang',
    label: '浙江',
    children: [
      {
        value: 'hangzhou',
        label: '杭州',
        children: [
          { value: 'xihu', label: '西湖区' },
          { value: 'yuhang', label: '余杭区' },
        ],
      },
    ],
  },
]
const value = ref<string[]>(['zhejiang', 'hangzhou', 'xihu'])
<\/script>`

const searchCode = `<template>
  <ElxCascader
    v-model="value"
    :options="options"
    filterable
    placeholder="试试搜索 浙江 / 苏州 / 区"
    clearable
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CascaderOption } from 'elx-vue'

const options: CascaderOption[] = [
  {
    value: 'zhejiang',
    label: '浙江',
    children: [
      {
        value: 'hangzhou',
        label: '杭州',
        children: [
          { value: 'xihu', label: '西湖区' },
          { value: 'yuhang', label: '余杭区' },
        ],
      },
    ],
  },
]
const value = ref<string[]>([])
<\/script>`

const fieldCode = `<template>
  <ElxCascader
    v-model="value"
    :options="options"
    :field-names="{ value: 'deptId', label: 'deptName', children: 'subDepts' }"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const options = [
  {
    deptId: 1,
    deptName: '研发中心',
    subDepts: [
      { deptId: 11, deptName: '基础架构组' },
      { deptId: 12, deptName: '业务研发组' },
    ],
  },
]
const value = ref<number[]>([1, 12])
<\/script>`

const objectCode = `<template>
  <ElxCascader v-model="value" v-model:selected-options="path" :options="options" />
  <p>末级名称：{{ path[path.length - 1]?.label }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CascaderOption } from 'elx-vue'

const options: CascaderOption[] = [
  {
    value: 'zhejiang',
    label: '浙江',
    children: [
      {
        value: 'hangzhou',
        label: '杭州',
        children: [{ value: 'xihu', label: '西湖区' }],
      },
    ],
  },
]
const value = ref<string[]>(['zhejiang', 'hangzhou', 'xihu'])
const path = ref<CascaderOption[]>([options[0], options[0].children![0], options[0].children![0].children![0]])
<\/script>`

const lazyCode = `<template>
  <ElxCascader :options="options" :load-data="loadData" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CascaderOption } from 'elx-vue'

const options = ref<CascaderOption[]>([
  { value: 'category-1', label: '分类一' },
  { value: 'category-2', label: '分类二（叶子）', leaf: true },
  { value: 'category-3', label: '分类三' },
])

function loadData(option: CascaderOption | null) {
  if (!option) return
  if (option.children?.length) return
  setTimeout(() => {
    option.children = Array.from({ length: 3 }, (_, i) => ({
      value: option.value + '-' + (i + 1),
      label: option.label + ' 子项 ' + (i + 1),
      leaf: true,
    }))
  }, 400)
}
<\/script>`

const displayCode = `<template>
  <ElxCascader v-model="value" :options="options">
    <template #display-render="{ options: path }">
      {{ path.slice(-2).map((o) => o.label).join(' / ') }}
    </template>
  </ElxCascader>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CascaderOption } from 'elx-vue'

const options: CascaderOption[] = [
  {
    value: 'jiangsu',
    label: '江苏',
    children: [
      {
        value: 'suzhou',
        label: '苏州',
        children: [{ value: 'gusu', label: '姑苏区' }],
      },
    ],
  },
]
const value = ref<string[]>(['jiangsu', 'suzhou', 'gusu'])
<\/script>`

const disabledCode = `<template>
  <ElSwitch v-model="disabled" active-text="禁用选择器" />
  <ElxCascader v-model="value" :options="options" :disabled="disabled" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CascaderOption } from 'elx-vue'

const options: CascaderOption[] = [
  {
    value: 'zhejiang',
    label: '浙江',
    children: [
      {
        value: 'ningbo',
        label: '宁波',
        children: [{ value: 'zhenhai', label: '镇海区' }],
      },
    ],
  },
]
const value = ref<string[]>(['zhejiang', 'ningbo', 'zhenhai'])
const disabled = ref(false)
<\/script>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '220px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '220px' },
  { key: 'default', label: '默认值', code: true, width: '110px' },
]

const attrRows = [
  {
    name: 'model-value / v-model',
    desc: '选中路径的值数组（多选为路径二维数组）',
    type: 'CascaderValue | null',
    default: '—',
  },
  {
    name: 'selected-options / v-model:selected-options',
    desc: '选中路径上的选项对象；绑定后优先于 model-value 驱动选中态',
    type: 'CascaderOption[]',
    default: '—',
  },
  { name: 'options', desc: '级联选项数据', type: 'CascaderOption[]', default: '[]' },
  {
    name: 'field-names',
    desc: '字段映射，对齐 ant-design fieldNames',
    type: '{ value, label, children }',
    default: "'value' / 'label' / 'children'",
  },
  {
    name: 'filterable',
    desc: '是否可搜索，按整条路径匹配并高亮命中文字',
    type: 'boolean',
    default: 'false',
  },
  {
    name: 'filter-option',
    desc: '自定义过滤，缺省按 label 忽略大小写包含匹配',
    type: '(option, keyword) => boolean',
    default: '—',
  },
  {
    name: 'load-data',
    desc: '懒加载回调，展开无子级且未标记 leaf 的节点时触发',
    type: '(option: CascaderOption | null) => void',
    default: '—',
  },
  { name: 'separator', desc: '选中结果展示分隔符', type: 'string', default: "' / '" },
  { name: 'disabled', desc: '是否禁用', type: 'boolean', default: 'false' },
]

const optionColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '220px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '220px' },
]

const optionRows = [
  { name: 'value', desc: '选项值（可由 fieldNames 映射），同级内需唯一', type: 'string / number' },
  { name: 'label', desc: '选项文字，缺省时展示 value', type: 'string' },
  { name: 'children', desc: '子选项数组', type: 'CascaderOption[]' },
  { name: 'disabled', desc: '是否禁用该选项', type: 'boolean' },
  { name: 'leaf', desc: '是否叶子节点，懒加载场景下用于停止触发 load-data', type: 'boolean' },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '220px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  {
    name: 'change',
    desc: '选中值变化时触发',
    params: '(value: CascaderValue | null, options: CascaderOption[])',
  },
  {
    name: 'update:selectedOptions',
    desc: '选中变化时触发，配合 v-model:selected-options 使用',
    params: '(options: CascaderOption[])',
  },
  { name: 'clear', desc: '清空时触发', params: '—' },
  { name: 'visible-change', desc: '下拉面板显示/隐藏时触发', params: '(visible: boolean)' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '220px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [
  {
    name: 'default',
    desc: '节点文字自定义渲染，作用域参数为 { node, data }，data 为映射回原始字段的选项对象',
  },
  {
    name: 'display-render',
    desc: '自定义选中态输入框展示（对齐 ant-design displayRender），作用域参数为 { options, separator }',
  },
  { name: 'suggestion-item', desc: '搜索结果项自定义渲染，作用域参数为 { item }' },
  { name: 'prefix / tag / header / footer / empty', desc: '透传给 ElCascader 的同名插槽' },
]

const exposeColumns: ApiColumn[] = [
  { key: 'name', label: '名称', width: '220px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '220px' },
]

const exposeRows = [
  { name: 'cascaderRef', desc: '底层 ElCascader 实例', type: 'Ref<CascaderInstance | undefined>' },
  { name: 'focus', desc: '使输入框获得焦点', type: '() => void' },
  { name: 'blur', desc: '使输入框失去焦点', type: '() => void' },
  {
    name: 'togglePopperVisible',
    desc: '展开/收起下拉面板',
    type: '(visible?: boolean) => void',
  },
]
</script>

<template>
  <div>
    <h1>Cascader 级联选择</h1>
    <p class="docs-lead">
      基于 <code>ElCascader</code> 封装，借鉴 Ant Design Cascader 的几项能力：<code
        >fieldNames</code
      >
      字段映射、按整条路径搜索并高亮命中文字、<code>display-render</code> 自定义选中展示，以及
      <code>v-model:selectedOptions</code> 双绑定直接拿到路径上的选项对象。未封装的属性（如
      <code>props</code>、<code>placeholder</code>、<code>clearable</code> 等）透传给内部的
      ElCascader。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="传入 <code>options</code> 与 <code>v-model</code> 即可，<code>v-model</code> 为选中路径的值数组。"
      :code="basicCode"
    >
      <div class="demo-cascader">
        <ElxCascader v-model="basicValue" :options="areaOptions" clearable />
        <p class="demo-tip">当前路径：{{ basicValue.join(' / ') }}</p>
      </div>
    </DemoBlock>

    <h2>搜索选项</h2>
    <DemoBlock
      title="搜索选项"
      description="<code>filterable</code> 开启后按整条路径匹配（父级命中也会带出其下子项），并对命中文字高亮；可通过 <code>filter-option</code> 自定义匹配规则。"
      :code="searchCode"
    >
      <div class="demo-cascader">
        <ElxCascader
          v-model="searchValue"
          :options="areaOptions"
          filterable
          placeholder="试试搜索 浙江 / 苏州 / 区"
          clearable
        />
      </div>
    </DemoBlock>

    <h2>字段映射</h2>
    <DemoBlock
      title="字段映射"
      description="后端字段名与组件约定不一致时，用 <code>field-names</code> 指定 <code>value / label / children</code> 对应的字段，无需再转换数据。"
      :code="fieldCode"
    >
      <div class="demo-cascader">
        <ElxCascader
          v-model="deptValue"
          :options="deptOptions"
          :field-names="{ value: 'deptId', label: 'deptName', children: 'subDepts' }"
          clearable
        />
        <p class="demo-tip">当前部门 ID：{{ deptValue.join(' → ') || '未选择' }}</p>
      </div>
    </DemoBlock>

    <h2>绑定选项对象</h2>
    <DemoBlock
      title="绑定选项对象"
      description="同时绑定 <code>v-model</code> 与 <code>v-model:selected-options</code>，后者直接给出路径上的选项对象，业务可读取扩展字段而不必回查数据源。"
      :code="objectCode"
    >
      <div class="demo-cascader">
        <ElxCascader
          v-model="objectPathValue"
          v-model:selected-options="objectPath"
          :options="areaOptions"
        />
        <p class="demo-tip">
          末级名称：{{ objectPath[objectPath.length - 1]?.label }} · 值：{{
            objectPath[objectPath.length - 1]?.value
          }}
        </p>
      </div>
    </DemoBlock>

    <h2>懒加载子级</h2>
    <DemoBlock
      title="懒加载子级"
      description="<code>load-data</code> 在展开无子级且未标记 <code>leaf</code> 的节点时触发，业务给原对象补上 <code>children</code> 即刷新下一列（与 Ant Design 一致）。"
      :code="lazyCode"
    >
      <div class="demo-cascader">
        <ElxCascader
          :options="lazyOptions"
          :load-data="loadLazy"
          placeholder="展开分类试试"
          clearable
        />
      </div>
    </DemoBlock>

    <h2>自定义选中展示</h2>
    <DemoBlock
      title="自定义选中展示"
      description="<code>display-render</code> 插槽接收路径上的选项对象，可只显示省 + 市，或加上图标、标签等富内容。"
      :code="displayCode"
    >
      <div class="demo-cascader">
        <ElxCascader v-model="displayValue" :options="areaOptions">
          <template #display-render="{ options }: { options: CascaderOption[] }">
            <span class="demo-display">
              {{
                options
                  .slice(-2)
                  .map((o) => o.label)
                  .join(' / ')
              }}
              <ElTag size="small" type="success" effect="plain">共 {{ options.length }} 级</ElTag>
            </span>
          </template>
        </ElxCascader>
      </div>
    </DemoBlock>

    <h2>禁用状态</h2>
    <DemoBlock
      title="禁用状态"
      description="<code>disabled</code> 禁用整个选择器；单个选项通过 <code>option.disabled</code> 禁用（搜索建议列表中也会隐藏禁用项）。"
      :code="disabledCode"
    >
      <div class="demo-cascader">
        <ElSwitch v-model="groupDisabled" active-text="禁用选择器" style="margin-bottom: 12px" />
        <ElxCascader
          v-model="disabledValue"
          :options="areaOptions"
          :disabled="groupDisabled"
          clearable
        />
      </div>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>
      其余属性透传给 <code>ElCascader</code>，完整列表参见 Element Plus Cascader 文档。多选请通过
      <code>:props="{ multiple: true }"</code> 开启。
    </p>

    <h3>CascaderOption</h3>
    <ApiTable :columns="optionColumns" :rows="optionRows" />

    <h3>Events</h3>
    <ApiTable :columns="eventColumns" :rows="eventRows" />

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />

    <h3>Exposes</h3>
    <ApiTable :columns="exposeColumns" :rows="exposeRows" />
  </div>
</template>

<style scoped lang="scss">
.demo-cascader {
  max-width: 360px;
}

.demo-tip {
  margin: 12px 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.demo-display {
  display: inline-flex;
  gap: 6px;
  align-items: center;
}
</style>
