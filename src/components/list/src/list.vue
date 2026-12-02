<script setup lang="ts">
import { computed } from 'vue'
import { ElOption, ElSelect } from 'element-plus'
import type { ListOption, ListValue } from './types'

defineOptions({
  name: 'ElxList',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 选项数组 */
    options: ListOption[]
    /** 单选模式下当前选中的选项对象 */
    selectedOption?: ListOption | null
    /** 多选模式下当前选中的选项对象数组 */
    selectedOptions?: ListOption[]
    /** 是否多选：true 走 selectedOptions，false 走 selectedOption */
    multiple?: boolean
    /** 是否禁用 */
    disabled?: boolean
  }>(),
  {
    selectedOption: undefined,
    selectedOptions: undefined,
    multiple: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'update:selectedOption', option: ListOption | null): void
  (e: 'update:selectedOptions', options: ListOption[]): void
  (e: 'change', option: ListOption | ListOption[] | null): void
  (e: 'remove-tag', option: ListOption): void
  (e: 'clear'): void
  (e: 'visible-change', visible: boolean): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
}>()

defineSlots<{
  /** 自定义选项内容，缺省渲染 option.label ?? option.value */
  option?(props: { option: ListOption; index: number }): any
  /** 无选项时的空状态内容 */
  empty?(): any
  /** 下拉列表头部内容 */
  header?(): any
  /** 下拉列表底部内容 */
  footer?(): any
  /** 输入框前置内容 */
  prefix?(): any
}>()

/** 按 value 找回选项对象；选项被外部移除时退化为仅含 value 的对象，避免选中态丢失 */
function findOption(value: ListValue): ListOption {
  return props.options.find((o) => o.value === value) ?? { value }
}

/** 内部以 value 驱动 ElSelect，对外以选项对象承载选中态 */
const innerValue = computed<ListValue | ListValue[] | undefined>(() => {
  if (props.multiple) {
    return (props.selectedOptions ?? []).map((o) => o.value)
  }
  return props.selectedOption?.value
})

function onUpdateModelValue(value: ListValue | ListValue[] | null | undefined) {
  if (props.multiple) {
    const values = Array.isArray(value) ? value : []
    emit('update:selectedOptions', values.map(findOption))
  } else {
    emit('update:selectedOption', value == null ? null : findOption(value as ListValue))
  }
}

function onChange(value: ListValue | ListValue[] | null | undefined) {
  if (props.multiple) {
    const values = Array.isArray(value) ? value : []
    emit('change', values.map(findOption))
  } else {
    emit('change', value == null ? null : findOption(value as ListValue))
  }
}

function onRemoveTag(value: unknown) {
  emit('remove-tag', findOption(value as ListValue))
}
</script>

<template>
  <ElSelect
    class="elx-list"
    :model-value="innerValue"
    :multiple="multiple"
    :disabled="disabled"
    v-bind="$attrs"
    @update:model-value="onUpdateModelValue"
    @change="onChange"
    @remove-tag="onRemoveTag"
    @clear="emit('clear')"
    @visible-change="(visible: boolean) => emit('visible-change', visible)"
    @focus="(event: FocusEvent) => emit('focus', event)"
    @blur="(event: FocusEvent) => emit('blur', event)"
  >
    <ElOption
      v-for="(option, index) in options"
      :key="String(option.value)"
      :value="option.value"
      :label="option.label ?? String(option.value)"
      :disabled="option.disabled"
    >
      <slot name="option" :option="option" :index="index" />
    </ElOption>
    <template v-if="$slots.empty" #empty>
      <slot name="empty" />
    </template>
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>
    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
    <template v-if="$slots.prefix" #prefix>
      <slot name="prefix" />
    </template>
  </ElSelect>
</template>
