<script setup lang="ts">
defineOptions({
  name: 'ElxListItemMeta',
  inheritAttrs: false,
})

defineProps<{
  /** 头像图片地址，也可用 avatar 插槽自定义 */
  avatar?: string
  /** 标题 */
  title?: string
  /** 描述 */
  description?: string
}>()
</script>

<template>
  <div class="elx-list-item-meta" v-bind="$attrs">
    <div v-if="avatar || $slots.avatar" class="elx-list-item-meta__avatar">
      <slot name="avatar">
        <img v-if="avatar" :src="avatar" alt="avatar" />
      </slot>
    </div>
    <div
      v-if="title || description || $slots.title || $slots.description"
      class="elx-list-item-meta__content"
    >
      <h4 v-if="title || $slots.title" class="elx-list-item-meta__title">
        <slot name="title">{{ title }}</slot>
      </h4>
      <div v-if="description || $slots.description" class="elx-list-item-meta__description">
        <slot name="description">{{ description }}</slot>
      </div>
    </div>
  </div>
</template>
