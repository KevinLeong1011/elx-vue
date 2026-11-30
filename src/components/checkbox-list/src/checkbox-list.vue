<script setup lang="ts">
import { ref, computed, watch, TransitionGroup } from 'vue'
import { ElCheckbox, ElCheckboxGroup } from 'element-plus'
import type { CheckboxListOption, CheckboxListSortInfo, CheckboxListValue } from './types'

defineOptions({
  name: 'ElxCheckboxList',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 选项数组，顺序即渲染顺序；支持 v-model:options 接收排序结果 */
    options: CheckboxListOption[]
    /** 当前选中值数组 */
    modelValue?: CheckboxListValue[]
    /** 当前选中的选项对象数组，支持 v-model:selectedOptions；绑定后优先于 modelValue 驱动选中态 */
    selectedOptions?: CheckboxListOption[]
    /** 是否允许拖拽排序 */
    draggable?: boolean
    /** 是否显示外边框 */
    border?: boolean
    /** 是否禁用整组（禁用后不可选择、不可拖拽） */
    disabled?: boolean
  }>(),
  {
    modelValue: undefined,
    selectedOptions: undefined,
    draggable: true,
    border: true,
    disabled: false,
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: CheckboxListValue[]): void
  (e: 'update:selectedOptions', options: CheckboxListOption[]): void
  (e: 'change', value: CheckboxListValue[]): void
  (e: 'update:options', options: CheckboxListOption[]): void
  (e: 'sort-change', info: CheckboxListSortInfo): void
}>()

defineSlots<{
  /** 自定义选项内容，缺省渲染 option.label ?? option.value */
  option?(props: { option: CheckboxListOption; index: number }): any
}>()

/** 内部顺序副本：拖拽过程中实时重排，结束后向外提交 */
const innerOptions = ref<CheckboxListOption[]>([])
watch(
  () => props.options,
  (options) => {
    innerOptions.value = [...options]
  },
  { immediate: true }
)

/** 正在拖拽项的当前索引 */
const dragIndex = ref<number | null>(null)
/** 拖拽起始索引，用于 dragend 时提交 sort-change */
let dragStartIndex: number | null = null

function onDragStart(event: DragEvent, index: number) {
  if (!props.draggable || props.disabled) return
  dragIndex.value = index
  dragStartIndex = index
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    // Firefox 需要 setData 才能启动拖拽
    event.dataTransfer.setData('text/plain', String(innerOptions.value[index].value))
  }
}

/** 拖拽经过其他项时按指针越过中线方向实时换位 */
function onItemDragOver(event: DragEvent, index: number) {
  const from = dragIndex.value
  if (from === null) return
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
  if (from === index) return

  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const isBelowMid = event.clientY > rect.top + rect.height / 2
  // 向下拖需越过目标中线以下，向上拖需越过中线以上，避免来回抖动
  if ((from < index && !isBelowMid) || (from > index && isBelowMid)) return

  const next = [...innerOptions.value]
  const [moved] = next.splice(from, 1)
  next.splice(index, 0, moved)
  innerOptions.value = next
  dragIndex.value = index
}

function onDragEnd() {
  const from = dragStartIndex
  const to = dragIndex.value
  dragIndex.value = null
  dragStartIndex = null
  if (from !== null && to !== null) commitSort(from, to)
}

function commitSort(oldIndex: number, newIndex: number) {
  if (oldIndex === newIndex) return
  const options = [...innerOptions.value]
  emit('update:options', options)
  emit('sort-change', { oldIndex, newIndex, options })
}

/** 按 value 找回选项对象；选项被外部移除时退化为仅含 value 的对象，避免选中态丢失 */
function findOption(value: CheckboxListValue): CheckboxListOption {
  return props.options.find((o) => o.value === value) ?? { value }
}

/** 内部以 value 驱动 ElCheckboxGroup：绑定 selectedOptions 时以其为准，否则用 modelValue */
const innerValue = computed<CheckboxListValue[] | undefined>(() => {
  if (props.selectedOptions !== undefined) {
    return props.selectedOptions.map((o) => o.value)
  }
  return props.modelValue
})

function onUpdateModelValue(value: CheckboxListValue[]) {
  emit('update:modelValue', value)
  if (props.selectedOptions !== undefined) {
    emit('update:selectedOptions', value.map(findOption))
  }
}

// ElCheckboxGroup 的 change 回调类型宽于 modelValue（含 boolean），此处收窄后向外抛出
function onChange(value: (CheckboxListValue | boolean)[]) {
  emit('change', value as CheckboxListValue[])
}
</script>

<template>
  <ElCheckboxGroup
    class="elx-checkbox-list"
    :class="{
      'is-drag-active': dragIndex !== null,
      'is-draggable': draggable && !disabled,
      'is-borderless': !border,
    }"
    :model-value="innerValue"
    :disabled="disabled"
    v-bind="$attrs"
    @update:model-value="onUpdateModelValue"
    @change="onChange"
    @dragover.prevent
    @drop.prevent
  >
    <!-- FLIP 位移过渡：拖拽换位与排序提交时行平滑滑入新位置（原生拖拽幽灵独立跟手，不受影响） -->
    <TransitionGroup
      tag="div"
      class="elx-checkbox-list__body"
      move-class="elx-checkbox-list__move"
    >
      <div
        v-for="(option, index) in innerOptions"
        :key="String(option.value)"
        class="elx-checkbox-list__item"
        :class="{ 'is-dragging': dragIndex === index }"
        :draggable="draggable && !disabled"
        @dragstart="onDragStart($event, index)"
        @dragend="onDragEnd"
        @dragover="onItemDragOver($event, index)"
      >
        <ElCheckbox
          class="elx-checkbox-list__checkbox"
          :value="option.value"
          :disabled="option.disabled"
        >
          <slot name="option" :option="option" :index="index">
            {{ option.label ?? option.value }}
          </slot>
        </ElCheckbox>
      </div>
    </TransitionGroup>
  </ElCheckboxGroup>
</template>