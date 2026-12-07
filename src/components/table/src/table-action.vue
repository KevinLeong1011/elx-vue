<script setup lang="ts">
import { ElButton } from 'element-plus'
import type { ButtonType } from 'element-plus'

defineOptions({
  name: 'ElxTableAction',
  inheritAttrs: false,
})

withDefaults(
  defineProps<{
    /** 按钮类型 */
    type?: ButtonType
    /** 是否为文字链接按钮 */
    link?: boolean
  }>(),
  {
    type: 'primary',
    link: true,
  },
)
</script>

<template>
  <ElButton class="elx-table-action" :type="type" :link="link" v-bind="$attrs">
    <slot />
  </ElButton>
</template>
