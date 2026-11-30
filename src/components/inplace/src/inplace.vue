<script setup lang="ts">
import { onBeforeUnmount, ref, useSlots } from 'vue'
import { ElButton, ElInput } from 'element-plus'
import type {
  InplaceBeforeChange,
  InplaceEffect,
  InplaceTrigger,
  InplaceType,
} from './types'

defineOptions({
  name: 'ElxInplace',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 当前文本值 */
    modelValue?: string
    /** 内置编辑器类型 */
    type?: InplaceType
    /** 进入编辑态的触发方式 */
    trigger?: InplaceTrigger
    /** 展示态与编辑态切换动画 */
    effect?: InplaceEffect
    /** 是否禁用（禁用后不可进入编辑） */
    disabled?: boolean
    /** 编辑器占位文字 */
    placeholder?: string
    /** 值为空时展示态的占位文字 */
    emptyText?: string
    /** 最大输入长度，透传给 ElInput */
    maxlength?: number | string
    /** 是否显示字数统计（需配合 maxlength） */
    showWordLimit?: boolean
    /** textarea 自适应高度，透传给 ElInput */
    autosize?: boolean | { minRows?: number; maxRows?: number }
    /** 编辑器尺寸，透传给 ElInput */
    size?: 'small' | 'default' | 'large'
    /** 提交前钩子，返回 false 中断提交并抖动提示，可异步 */
    beforeChange?: InplaceBeforeChange
  }>(),
  {
    modelValue: '',
    type: 'text',
    trigger: 'click',
    effect: 'fade',
    disabled: false,
    placeholder: '请输入内容',
    emptyText: '暂无内容',
    maxlength: undefined,
    showWordLimit: false,
    autosize: () => ({ minRows: 2, maxRows: 6 }),
    size: 'default',
    beforeChange: undefined,
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string, oldValue: string): void
  (e: 'edit'): void
  (e: 'cancel'): void
}>()

defineSlots<{
  /** 自定义展示态内容，缺省渲染文本值 */
  default?(props: { value: string }): any
  /** 自定义编辑器，通过 update 回写草稿值 */
  editor?(props: { value: string; update: (value: string) => void }): any
}>()

const slots = useSlots()

/** 是否处于编辑态 */
const editing = ref(false)
/** 编辑草稿，确认后才向外提交 */
const draft = ref('')
/** beforeChange 执行中 */
const saving = ref(false)
/** 校验失败抖动动画 */
const shaking = ref(false)
/** 保存成功高亮脉冲动画 */
const saved = ref(false)

const inputRef = ref<InstanceType<typeof ElInput>>()

let shakeTimer: number | undefined
let savedTimer: number | undefined

function setDraft(value: string) {
  draft.value = value
}

function startEdit() {
  if (props.disabled || editing.value) return
  draft.value = props.modelValue
  editing.value = true
  emit('edit')
}

/** out-in 过渡下编辑器在离场动画结束后才挂载，入场完成后才能聚焦 */
function onEntered() {
  if (editing.value && !slots.editor) {
    inputRef.value?.focus()
  }
}

function onDisplayClick() {
  if (props.trigger === 'click') startEdit()
}

function onDisplayDblclick() {
  if (props.trigger === 'dblclick') startEdit()
}

/** 校验失败：播放抖动动画并停留在编辑态 */
function shake() {
  shaking.value = true
  window.clearTimeout(shakeTimer)
  shakeTimer = window.setTimeout(() => (shaking.value = false), 500)
}

/** 保存成功：展示态播放高亮脉冲 */
function pulse() {
  saved.value = true
  window.clearTimeout(savedTimer)
  savedTimer = window.setTimeout(() => (saved.value = false), 1100)
}

async function confirm() {
  if (saving.value) return
  const value = draft.value
  // 值未变化时直接收起，不触发 change
  if (value === props.modelValue) {
    editing.value = false
    return
  }
  if (props.beforeChange) {
    saving.value = true
    let ok = false
    try {
      ok = await props.beforeChange(value)
    } catch {
      ok = false
    } finally {
      saving.value = false
    }
    if (!ok) {
      shake()
      return
    }
  }
  const oldValue = props.modelValue
  emit('update:modelValue', value)
  emit('change', value, oldValue)
  editing.value = false
  pulse()
}

function cancel() {
  if (saving.value) return
  editing.value = false
  emit('cancel')
}

function onEditorKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    cancel()
    return
  }
  if (event.key === 'Enter') {
    // 自定义编辑器（如下拉选择）内部自行消费回车，避免误提交
    if ((event.target as HTMLElement).closest('.el-select')) return
    // textarea 使用 Ctrl/Cmd + Enter 提交，普通回车换行
    if (props.type === 'textarea' && !(event.ctrlKey || event.metaKey)) return
    event.preventDefault()
    confirm()
  }
}

onBeforeUnmount(() => {
  window.clearTimeout(shakeTimer)
  window.clearTimeout(savedTimer)
})
</script>

<template>
  <div
    class="elx-inplace"
    :class="{
      'is-editing': editing,
      'is-disabled': disabled,
      'is-saved': saved,
    }"
    v-bind="$attrs"
  >
    <Transition :name="`elx-inplace-${effect}`" mode="out-in" @after-enter="onEntered">
      <div
        v-if="!editing"
        key="display"
        class="elx-inplace__display"
        :class="{ 'is-placeholder': !modelValue }"
        :tabindex="disabled ? -1 : 0"
        role="button"
        :aria-disabled="disabled"
        aria-label="点击编辑"
        @click="onDisplayClick"
        @dblclick="onDisplayDblclick"
        @keydown.enter.prevent="startEdit"
        @keydown.space.prevent="startEdit"
      >
        <span class="elx-inplace__value">
          <slot :value="modelValue">{{ modelValue || emptyText }}</slot>
        </span>
        <svg
          v-if="!disabled"
          class="elx-inplace__edit-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          <path d="m15 5 4 4" />
        </svg>
      </div>

      <div
        v-else
        key="editor"
        class="elx-inplace__editor"
        :class="{ 'is-shake': shaking }"
        @keydown="onEditorKeydown"
      >
        <slot name="editor" :value="draft" :update="setDraft">
          <ElInput
            ref="inputRef"
            v-model="draft"
            class="elx-inplace__input"
            :type="type === 'textarea' ? 'textarea' : 'text'"
            :autosize="type === 'textarea' ? autosize : undefined"
            :placeholder="placeholder"
            :maxlength="maxlength"
            :show-word-limit="showWordLimit"
            :size="size"
            :disabled="saving"
          />
        </slot>
        <div class="elx-inplace__actions">
          <ElButton
            class="elx-inplace__btn"
            type="primary"
            size="small"
            circle
            :loading="saving"
            :disabled="saving"
            aria-label="保存"
            title="保存（Enter）"
            @click="confirm"
          >
            <svg
              v-if="!saving"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </ElButton>
          <ElButton
            class="elx-inplace__btn"
            size="small"
            circle
            :disabled="saving"
            aria-label="取消"
            title="取消（Esc）"
            @click="cancel"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </ElButton>
        </div>
      </div>
    </Transition>
  </div>
</template>