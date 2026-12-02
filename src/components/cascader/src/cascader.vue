<script setup lang="ts">
import { ref, computed, useAttrs, useSlots, watch, h } from 'vue'
import { ElCascader, ElIcon } from 'element-plus'
import type { CascaderValue } from 'element-plus'
import type { CascaderFieldNames, CascaderFilter, CascaderOption } from './types'

defineOptions({
  name: 'ElxCascader',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 选中路径值数组（多选为路径二维数组） */
    modelValue?: CascaderValue | null
    /** 选中路径上的选项对象（多选按路径分组），支持 v-model:selectedOptions；绑定后优先于 modelValue 驱动选中态 */
    selectedOptions?: CascaderOption[] | CascaderOption[][]
    /** 级联选项数据 */
    options?: CascaderOption[]
    /** 字段映射（对齐 ant-design fieldNames），映射为 EP props 的 value/label/children */
    fieldNames?: CascaderFieldNames
    /** 是否搜索选项；开启后按整条路径匹配并高亮命中文字（对齐 ant-design showSearch） */
    filterable?: boolean
    /** 自定义匹配，缺省按 label 忽略大小写包含匹配（对齐 ant-design filterOption） */
    filterOption?: CascaderFilter
    /** 懒加载子节点：展开无子级的节点时触发，参数为当前节点选项；业务给原对象补 children 即出现下一列（对齐 ant-design loadData） */
    loadData?: (option: CascaderOption | null) => void
    /** 选中结果展示分隔符 */
    separator?: string
    /** 是否禁用 */
    disabled?: boolean
  }>(),
  {
    modelValue: undefined,
    selectedOptions: undefined,
    options: () => [],
    fieldNames: undefined,
    filterable: false,
    filterOption: undefined,
    loadData: undefined,
    separator: ' / ',
    disabled: undefined,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: CascaderValue | null): void
  (e: 'update:selectedOptions', value: CascaderOption[] | CascaderOption[][]): void
  (e: 'change', value: CascaderValue | null, options: CascaderOption[] | CascaderOption[][]): void
  (e: 'clear'): void
  (e: 'visible-change', visible: boolean): void
}>()

defineSlots<{
  /** 节点文字自定义渲染（透传 EP 默认插槽），作用域参数为 { node, data } */
  default?(props: { node: unknown; data: Record<string, unknown> }): any
  prefix?(): any
  /** 多选 tag 自定义渲染 */
  tag?(props: { data: unknown[]; deleteTag: (tag: unknown) => void }): any
  /** 搜索结果项自定义渲染 */
  'suggestion-item'?(props: { item: unknown }): any
  header?(): any
  footer?(): any
  empty?(): any
  /** 选中态输入框展示自定义（对齐 ant-design displayRender），入参为路径上的选项对象 */
  'display-render'?(props: { options: CascaderOption[]; separator: string }): any
  [name: string]: ((props: any) => any) | undefined
}>()

const slots = useSlots() as Record<string, ((props: any) => any) | undefined>
const attrs = useAttrs()

/** 除 display-render 外的插槽原样转发（含 default） */
const forwardedSlots = computed<string[]>(() =>
  Object.keys(slots).filter((name) => name !== 'display-render'),
)

const cascaderRef = ref<InstanceType<typeof ElCascader>>()

const valueKey = computed(() => props.fieldNames?.value ?? 'value')
const labelKey = computed(() => props.fieldNames?.label ?? 'label')
const childrenKey = computed(() => props.fieldNames?.children ?? 'children')

/**
 * 透传给 EP 的 props 配置：字段映射直接交给 EP 消费，
 * 使用方自己的 props 开关（multiple/checkStrictly/expandTrigger 等）保留。
 */
const cascaderConfig = computed<Record<string, unknown>>(() => {
  const config: Record<string, unknown> = {
    ...((attrs.props as Record<string, unknown> | undefined) ?? {}),
    value: valueKey.value,
    label: labelKey.value,
    children: childrenKey.value,
  }
  if (props.loadData) {
    config.lazy = true
    // EP 以 lazyLoad(node, resolve, reject) 形式调用，resolve 不在 node 上
    config.lazyLoad = (node: LazyNode, resolve: (children: CascaderOption[]) => void) => {
      loadChildren(node, resolve)
    }
  }
  return config
})

interface LazyNode {
  level: number
  data?: CascaderOption
}

/** 展开节点时触发 loadData：同步补的子级直接 resolve，异步补的监听原对象变化后接管 */
function loadChildren(node: LazyNode, resolve: (children: CascaderOption[]) => void) {
  const target = node.level === 0 ? null : (node.data ?? null)
  const existing = target?.[childrenKey.value] as CascaderOption[] | undefined
  if (existing?.length) {
    resolve(existing)
    return
  }
  props.loadData?.(target)
  const added = target?.[childrenKey.value] as CascaderOption[] | undefined
  if (added?.length) {
    resolve(added)
  } else if (target) {
    const stop = watch(
      () => target[childrenKey.value] as CascaderOption[] | undefined,
      (list) => {
        if (list?.length) {
          stop()
          resolve(list)
        }
      },
      { deep: true },
    )
  } else {
    resolve([])
  }
}

/** popper 挂载在 body 上，需带专属类名才能命中高亮等样式 */
const popperClass = computed(() => ['elx-cascader-popper', attrs.popperClass as string | undefined])

const searchKeyword = ref('')

function matchKeyword(option: CascaderOption | undefined, keyword: string): boolean {
  if (!option) return false
  if (props.filterOption) return props.filterOption(option, keyword)
  const label = option[labelKey.value] ?? option[valueKey.value]
  return String(label ?? '')
    .toLowerCase()
    .includes(keyword.toLowerCase())
}

/** EP 搜索态展示扁平建议列表，此处按整条路径匹配（任一层级命中即保留，对齐 ant-design） */
function handleFilterMethod(
  node: { data?: CascaderOption; pathNodes?: { data?: CascaderOption }[] },
  keyword: string,
) {
  searchKeyword.value = keyword
  const path = node.pathNodes?.length ? node.pathNodes : [node]
  return path.some((item) => matchKeyword(item.data, keyword))
}

function resolveOption(value: unknown): CascaderOption {
  let found: CascaderOption | undefined
  const walk = (list: CascaderOption[]) => {
    for (const option of list) {
      if (option[valueKey.value] === value) {
        found = option
        return
      }
      const children = option[childrenKey.value] as CascaderOption[] | undefined
      if (children?.length) walk(children)
      if (found) return
    }
  }
  walk(props.options)
  // 选项被外部移除时退化为仅含值对象，避免选中态丢失（与 radio-list 一致）
  return found ?? ({ [valueKey.value]: value } as CascaderOption)
}

function pathOptionsOf(
  value: CascaderValue | null | undefined,
): CascaderOption[] | CascaderOption[][] {
  if (!isMultiple.value) {
    const path = Array.isArray(value) ? value : [value]
    return path.filter((v) => v != null).map(resolveOption)
  }
  return (Array.isArray(value) ? value : []).map((item) =>
    (Array.isArray(item) ? item : [item]).filter((v) => v != null).map(resolveOption),
  )
}

/** 多选模式：来自 EP 风格的 props.multiple 透传配置 */
const isMultiple = computed(
  () => cascaderConfig.value.multiple === true || props.selectedOptions?.[0] instanceof Array,
)

/** 内部以路径值驱动 ElCascader：绑定 selectedOptions 时以其为准，否则用 modelValue */
const innerValue = computed<CascaderValue | null | undefined>(() => {
  if (props.selectedOptions !== undefined) {
    return props.selectedOptions.map((item) =>
      Array.isArray(item)
        ? item.map((option) => option[valueKey.value])
        : (item as CascaderOption)[valueKey.value],
    ) as unknown as CascaderValue
  }
  return props.modelValue
})

function hasSelection(value: CascaderValue | null | undefined): boolean {
  if (value == null || value === '') return false
  if (!Array.isArray(value)) return true
  if (value.length === 0) return false
  return Array.isArray(value[0]) ? (value[0] as unknown[]).length > 0 : true
}

function onUpdateModelValue(value: CascaderValue | null | undefined) {
  emit('update:modelValue', value ?? null)
  if (props.selectedOptions !== undefined) {
    emit('update:selectedOptions', pathOptionsOf(value ?? null))
  }
}

function onChange(value: CascaderValue | null | undefined) {
  emit('change', value ?? null, pathOptionsOf(value ?? null))
}

/** display-render 覆盖层：聚焦后一旦编辑过输入框即隐藏，失焦/收起/选中变化后恢复 */
const editing = ref(false)
const popperVisible = ref(false)

const overlayVisible = computed(
  () =>
    !!slots['display-render'] &&
    !editing.value &&
    !popperVisible.value &&
    hasSelection(innerValue.value),
)

function onInputFocus() {
  editing.value = false
}

function onInputBlur() {
  editing.value = false
}

function onVisibleChange(visible: boolean) {
  popperVisible.value = visible
  if (!visible) {
    searchKeyword.value = ''
    editing.value = false
  }
  emit('visible-change', visible)
}

function onNativeInput(event: Event) {
  const input = event.target as HTMLInputElement | null
  if (input?.tagName === 'INPUT' && input.value) editing.value = true
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

function highlightHtml(text: string, keyword: string): string {
  const lower = text.toLowerCase()
  const target = keyword.toLowerCase()
  let result = ''
  let index = 0
  let at = lower.indexOf(target, index)
  while (at !== -1) {
    result += `${escapeHtml(text.slice(index, at))}<em>${escapeHtml(text.slice(at, at + keyword.length))}</em>`
    index = at + keyword.length
    at = lower.indexOf(target, index)
  }
  return result + escapeHtml(text.slice(index))
}

/** 搜索结果项（suggestion-item）：路径各级命中段高亮，末尾保留选中对勾 */
function renderSuggestionItem(item: {
  pathNodes?: { data?: CascaderOption }[]
  text?: string
  checked?: boolean
}) {
  const keyword = searchKeyword.value
  const path = item.pathNodes ?? []
  const texts = path.length
    ? path.map((node) => String(node.data?.[labelKey.value] ?? node.data?.[valueKey.value] ?? ''))
    : String(item.text ?? '').split(props.separator)
  const nodes = texts.map((text) =>
    keyword && matchKeyword({ [labelKey.value]: text } as CascaderOption, keyword)
      ? h('span', { innerHTML: highlightHtml(text, keyword) })
      : text,
  )
  return [nodes, item.checked ? h(ElIcon, null, () => checkIcon()) : null]
}

/** 选中对勾图标，内联 SVG 以免组件库引入 @element-plus/icons-vue 依赖 */
function checkIcon() {
  return h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: 14,
      height: 14,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    },
    [h('polyline', { points: '4,13 9,18 20,6' })],
  )
}

defineExpose({
  /** 底层 ElCascader 实例 */
  cascaderRef,
  focus: () => cascaderRef.value?.focus(),
  blur: () => cascaderRef.value?.blur(),
  /** 展开/收起下拉面板 */
  togglePopperVisible: (visible?: boolean) => cascaderRef.value?.togglePopperVisible(visible),
})
</script>

<template>
  <div
    class="elx-cascader"
    :class="{ 'is-display-overlay': overlayVisible }"
    @input="onNativeInput"
  >
    <ElCascader
      ref="cascaderRef"
      v-bind="$attrs"
      :model-value="innerValue"
      :options="options"
      :props="cascaderConfig as any"
      :separator="separator"
      :disabled="disabled"
      :filterable="filterable"
      :filter-method="handleFilterMethod as any"
      :popper-class="popperClass"
      @focus="onInputFocus"
      @blur="onInputBlur"
      @update:model-value="onUpdateModelValue"
      @change="onChange"
      @visible-change="onVisibleChange"
      @clear="emit('clear')"
    >
      <template v-for="name in forwardedSlots" #[name]="slotProps: any">
        <slot :name="name" v-bind="slotProps" />
      </template>
      <template v-if="filterable && !slots['suggestion-item']" #suggestion-item="{ item }">
        <component :is="() => renderSuggestionItem(item)" />
      </template>
    </ElCascader>
    <span v-if="overlayVisible" class="elx-cascader__display">
      <slot
        name="display-render"
        :options="pathOptionsOf(innerValue ?? null) as CascaderOption[]"
        :separator="separator"
      />
    </span>
  </div>
</template>
