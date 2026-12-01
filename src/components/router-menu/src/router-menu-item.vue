<script setup lang="ts">
import { computed } from 'vue'
import { ElIcon, ElMenuItem, ElSubMenu } from 'element-plus'
import type { RouteMenuItem } from '../../../core/router/types'
import type { RouterMenuIcons } from './types'
// 自引用实现多级分组递归：meta.showAs 不限层级，菜单层级同样不限
import RouterMenuItem from './router-menu-item.vue'

defineOptions({
  name: 'ElxRouterMenuItem',
})

const props = withDefaults(
  defineProps<{
    /** 单个菜单项，来自 buildMenuItems / 业务自定义 */
    item: RouteMenuItem
    /** 图标名 -> 图标组件，缺 key 时不渲染图标 */
    icons?: RouterMenuIcons
  }>(),
  {
    icons: undefined,
  }
)

const slots = defineSlots<{
  title?(props: { item: RouteMenuItem }): any
}>()

/** catelog 且有子级才是分组，空分组退化成叶子避免点开无内容 */
const isGroup = computed(() => props.item.kind === 'catelog' && !!props.item.children?.length)

const iconComp = computed(() => {
  const name = props.item.icon
  return name ? props.icons?.[name] : undefined
})
</script>

<template>
  <ElSubMenu v-if="isGroup" :index="item.path">
    <template #title>
      <ElIcon v-if="iconComp" class="elx-router-menu__icon">
        <component :is="iconComp" />
      </ElIcon>
      <span class="elx-router-menu__label">
        <slot name="title" :item="item">{{ item.title }}</slot>
      </span>
    </template>
    <RouterMenuItem
      v-for="child in item.children"
      :key="child.path"
      :item="child"
      :icons="icons"
    >
      <template v-if="slots.title" #title="scope">
        <slot name="title" v-bind="scope" />
      </template>
    </RouterMenuItem>
  </ElSubMenu>

  <ElMenuItem v-else :index="item.path">
    <ElIcon v-if="iconComp" class="elx-router-menu__icon">
      <component :is="iconComp" />
    </ElIcon>
    <span class="elx-router-menu__label">
      <slot name="title" :item="item">{{ item.title }}</slot>
    </span>
  </ElMenuItem>
</template>
