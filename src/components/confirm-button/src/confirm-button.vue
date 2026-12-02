<script setup lang="ts">
import { ElButton, ElPopconfirm } from 'element-plus'

defineOptions({
  name: 'ElxConfirmButton',
  inheritAttrs: false,
})

withDefaults(
  defineProps<{
    /** 确认气泡标题 */
    title?: string
    /** 确认按钮文字 */
    confirmButtonText?: string
    /** 取消按钮文字 */
    cancelButtonText?: string
    /** 气泡宽度 */
    width?: number | string
  }>(),
  {
    title: '确定执行此操作吗？',
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    width: 220,
  },
)

const emit = defineEmits<{
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()
</script>

<template>
  <ElPopconfirm
    :title="title"
    :confirm-button-text="confirmButtonText"
    :cancel-button-text="cancelButtonText"
    :width="width"
    @confirm="emit('confirm')"
    @cancel="emit('cancel')"
  >
    <template #reference>
      <ElButton class="elx-confirm-button" v-bind="$attrs">
        <slot />
      </ElButton>
    </template>
  </ElPopconfirm>
</template>
