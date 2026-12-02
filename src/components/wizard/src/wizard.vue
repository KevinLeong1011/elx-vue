<script setup lang="ts">
import { computed } from 'vue'
import { ElButton } from 'element-plus'
import type { WizardStep } from './types'

defineOptions({
  name: 'ElxWizard',
})

const props = withDefaults(
  defineProps<{
    /** 步骤列表 */
    steps?: WizardStep[]
    /** 当前步骤索引，支持 v-model */
    modelValue?: number
    /** 是否允许点击步骤条跳转（禁用步骤除外） */
    clickable?: boolean
    /** 是否显示步骤条 */
    showSteps?: boolean
    /** 是否显示底部上一步/下一步按钮 */
    showButtons?: boolean
    /** 上一步按钮文字 */
    prevText?: string
    /** 下一步按钮文字 */
    nextText?: string
    /** 最后一步时下一步按钮的文字 */
    finishText?: string
  }>(),
  {
    steps: () => [],
    modelValue: 0,
    clickable: true,
    showSteps: true,
    showButtons: true,
    prevText: '上一步',
    nextText: '下一步',
    finishText: '完成',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
  (e: 'change', value: number, prev: number): void
  (e: 'finish'): void
}>()

/** 当前步骤索引，钳制在有效范围内 */
const current = computed(() =>
  Math.min(Math.max(props.modelValue, 0), Math.max(props.steps.length - 1, 0)),
)

/** 从 from 起沿 step 方向查找最近的未启用步骤，找不到返回 -1 */
function findStep(from: number, step: number) {
  for (let i = from; i >= 0 && i < props.steps.length; i += step) {
    if (!props.steps[i].disabled) return i
  }
  return -1
}

const prevIndex = computed(() => findStep(current.value - 1, -1))
const nextIndex = computed(() => findStep(current.value + 1, 1))
const isLast = computed(() => nextIndex.value === -1)

function goTo(value: number) {
  if (value === current.value || props.steps[value]?.disabled) return
  emit('update:modelValue', value)
  emit('change', value, current.value)
}

function onStepClick(index: number) {
  if (!props.clickable) return
  goTo(index)
}

function prev() {
  if (prevIndex.value !== -1) goTo(prevIndex.value)
}

function next() {
  if (isLast.value) {
    emit('finish')
  } else {
    goTo(nextIndex.value)
  }
}
</script>

<template>
  <div class="elx-wizard">
    <div v-if="showSteps" class="elx-wizard__steps" :class="{ 'is-clickable': clickable }">
      <div
        v-for="(step, i) in steps"
        :key="i"
        class="elx-wizard__step"
        :class="[
          i < current ? 'is-finish' : i === current ? 'is-process' : 'is-wait',
          { 'is-disabled': step.disabled },
        ]"
        :style="{ zIndex: steps.length - i }"
        @click="onStepClick(i)"
      >
        <span class="elx-wizard__marker">
          <svg
            v-if="i < current"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="4 12.5 10 18.5 20 6.5" />
          </svg>
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span class="elx-wizard__title">{{ step.title }}</span>
        <span v-if="step.description" class="elx-wizard__desc">{{ step.description }}</span>
      </div>
    </div>

    <div class="elx-wizard__body">
      <slot :name="`step-${current}`">
        <slot :step="steps[current]" :index="current" />
      </slot>
    </div>

    <div v-if="showButtons" class="elx-wizard__footer">
      <slot name="footer" :prev="prev" :next="next" :has-prev="prevIndex !== -1" :is-last="isLast">
        <ElButton :disabled="prevIndex === -1" @click="prev">{{ prevText }}</ElButton>
        <ElButton type="primary" @click="next">{{ isLast ? finishText : nextText }}</ElButton>
      </slot>
    </div>
  </div>
</template>
