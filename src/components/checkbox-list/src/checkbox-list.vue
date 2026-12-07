<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElCheckbox, ElCheckboxGroup } from 'element-plus'
import type { CheckboxListItem, CheckboxListSortInfo, CheckboxListValue } from './types'

defineOptions({
  name: 'ElxCheckboxList',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 数据数组，顺序即渲染顺序；支持 v-model:data 接收排序结果 */
    data: CheckboxListItem[]
    /** 当前选中值数组 */
    modelValue?: CheckboxListValue[]
    /** 当前选中的选项对象数组，支持 v-model:selectedItems；绑定后优先于 modelValue 驱动选中态 */
    selectedItems?: CheckboxListItem[]
    /** 用作唯一值的字段名，默认 'value' */
    valueKey?: string
    /** 是否允许拖拽排序 */
    draggable?: boolean
    /** 是否显示外边框 */
    border?: boolean
    /** 是否禁用整组（禁用后不可选择、不可拖拽） */
    disabled?: boolean
    /** 外层滚动容器最大高度，超出后内部滚动；数字按 px 处理 */
    maxHeight?: string | number
    /** 外层滚动容器宽度；数字按 px 处理，缺省撑满父级 */
    width?: string | number
  }>(),
  {
    modelValue: undefined,
    selectedItems: undefined,
    valueKey: 'value',
    draggable: true,
    border: true,
    disabled: false,
    maxHeight: undefined,
    width: undefined,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: CheckboxListValue[]): void
  (e: 'update:selectedItems', items: CheckboxListItem[]): void
  (e: 'change', value: CheckboxListValue[]): void
  (e: 'update:data', data: CheckboxListItem[]): void
  (e: 'sort-change', info: CheckboxListSortInfo): void
}>()

defineSlots<{
  /** 自定义选项内容，缺省渲染 item.label ?? item[valueKey] */
  renderItem?(props: { item: CheckboxListItem; index: number }): any
}>()

/** 数字按 px 处理，字符串原样使用 */
function toCssSize(value?: string | number) {
  if (value === undefined) return undefined
  return typeof value === 'number' ? `${value}px` : value
}

/** 外层滚动容器的宽度与最大高度 */
const wrapperStyle = computed(() => ({
  width: toCssSize(props.width),
  maxHeight: toCssSize(props.maxHeight),
}))

/** 内部顺序副本：拖拽过程中实时重排，结束后向外提交 */
const innerItems = ref<CheckboxListItem[]>([])
watch(
  () => props.data,
  (data) => {
    innerItems.value = [...data]
  },
  { immediate: true },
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
    event.dataTransfer.setData('text/plain', String(innerItems.value[index][props.valueKey]))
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

  const next = [...innerItems.value]
  const [moved] = next.splice(from, 1)
  next.splice(index, 0, moved)
  innerItems.value = next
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
  const data = [...innerItems.value]
  emit('update:data', data)
  emit('sort-change', { oldIndex, newIndex, data })
}

/** 按 valueKey 找回选项对象；选项被外部移除时退化为仅含 valueKey 的对象，避免选中态丢失 */
function findItem(val: CheckboxListValue): CheckboxListItem {
  return props.data.find((item) => item[props.valueKey] === val) ?? ({ [props.valueKey]: val } as CheckboxListItem)
}

/** 内部以 valueKey 驱动 ElCheckboxGroup：绑定 selectedItems 时以其为准，否则用 modelValue */
const innerValue = computed<CheckboxListValue[] | undefined>(() => {
  if (props.selectedItems !== undefined) {
    return props.selectedItems.map((item) => item[props.valueKey])
  }
  return props.modelValue
})

function onUpdateModelValue(value: CheckboxListValue[]) {
  emit('update:modelValue', value)
  if (props.selectedItems !== undefined) {
    emit('update:selectedItems', value.map(findItem))
  }
}

// ElCheckboxGroup 的 change 回调类型宽于 modelValue（含 boolean），此处收窄后向外抛出
function onChange(value: (CheckboxListValue | boolean)[]) {
  emit('change', value as CheckboxListValue[])
}
</script>

<template>
  <div class="elx-checkbox-list__wrapper" :class="{ 'is-borderless': !border }" :style="wrapperStyle">
    <ElCheckboxGroup
      class="elx-checkbox-list"
      :class="{
        'is-drag-active': dragIndex !== null,
        'is-draggable': draggable && !disabled,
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
      <TransitionGroup tag="div" class="elx-checkbox-list__body" move-class="elx-checkbox-list__move">
        <div
          v-for="(item, index) in innerItems"
          :key="String(item[valueKey])"
          class="elx-checkbox-list__item"
          :class="{ 'is-dragging': dragIndex === index }"
          :draggable="draggable && !disabled"
          @dragstart="onDragStart($event, index)"
          @dragend="onDragEnd"
          @dragover="onItemDragOver($event, index)"
        >
          <ElCheckbox
            class="elx-checkbox-list__checkbox"
            :value="item[valueKey]"
            :disabled="item.disabled"
          >
            <slot name="renderItem" :item="item" :index="index">
              {{ item.label ?? item[valueKey] }}
            </slot>
          </ElCheckbox>
        </div>
      </TransitionGroup>
    </ElCheckboxGroup>
  </div>
</template>
