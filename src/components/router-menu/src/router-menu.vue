<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { ElMenu } from 'element-plus'
import type { MenuInstance } from 'element-plus'
import {
  buildMenuItems,
  buildMenuParentsMap,
  flattenMenuItems,
  useActiveMenuPath,
} from '../../../core/router/menu'
import type { RouteMenuItem } from '../../../core/router/types'
import type { RouterMenuIcons } from './types'
import RouterMenuItem from './router-menu-item.vue'

defineOptions({
  name: 'ElxRouterMenu',
})

const props = withDefaults(
  defineProps<{
    /** 菜单数据，缺省时由当前路由表按 meta.showAs 推导 */
    menus?: RouteMenuItem[]
    /** 图标名 -> 图标组件，配合 meta.icon；不传则不渲染图标 */
    icons?: RouterMenuIcons
    /** 展开方向 */
    mode?: 'vertical' | 'horizontal'
    /** 侧栏折叠（仅 vertical 生效） */
    collapse?: boolean
    /** 同层级只保留一个展开的分组 */
    uniqueOpened?: boolean
    /** 受控激活项（菜单 path），缺省跟随当前路由 */
    active?: string
    /** 选中后是否自动 router.push，关掉则只派发 select 交给业务 */
    navigate?: boolean
    /** 激活项变化时自动展开其祖先分组 */
    autoOpen?: boolean
    /** 初始展开的分组 path 列表 */
    defaultOpeneds?: string[]
    /** 折叠态弹出菜单的自定义类名 */
    popperClass?: string
  }>(),
  {
    menus: undefined,
    icons: undefined,
    mode: 'vertical',
    collapse: false,
    uniqueOpened: true,
    active: '',
    navigate: true,
    autoOpen: true,
    defaultOpeneds: () => [],
    popperClass: '',
  }
)

const emit = defineEmits<{
  (e: 'select', item: RouteMenuItem): void
}>()

const slots = defineSlots<{
  /** 自定义菜单文字，可加角标 / 徽标 */
  title?(props: { item: RouteMenuItem }): any
}>()

const route = useRoute()
const router = useRouter()

const menuRef = ref<MenuInstance>()

/** 未显式传 menus 时回落路由表，布局组件不必各写一份菜单 */
const tree = computed<RouteMenuItem[]>(
  () => props.menus ?? buildMenuItems(router.options.routes as readonly RouteRecordRaw[])
)

/** path -> 菜单项，供 select 回查 */
const itemMap = computed(() => new Map(flattenMenuItems(tree.value).map((i) => [i.path, i])))

/** path -> 祖先分组 path，供自动展开 */
const parentsMap = computed(() => buildMenuParentsMap(tree.value))

/** 去掉末斜杠，菜单 index 与路由 path 对齐 */
const currentPath = computed(() => route.path.replace(/\/+$/, '') || '/')

/** 未受控时跟随路由的高亮项 */
const activePath = useActiveMenuPath(tree, currentPath)

/** 激活项：受控 active 优先，否则按当前路由取最长前缀命中的菜单 path */
const activeIndex = computed(() => props.active || activePath.value)

/** 展开激活项的祖先分组，horizontal 无折叠层不需要 */
function openAncestors(index: string) {
  if (!props.autoOpen || props.mode === 'horizontal' || !index) return
  for (const parent of parentsMap.value.get(index) ?? []) {
    menuRef.value?.open(parent)
  }
}

watch(activeIndex, openAncestors)

onMounted(async () => {
  await nextTick()
  openAncestors(activeIndex.value)
})

function onSelect(index: string) {
  const item = itemMap.value.get(index)
  if (!item) return
  emit('select', item)
  if (!props.navigate || index === route.path) return
  // path 含 `:param` 占位时按名字跳转，交给路由补参数
  const target = item.path.includes(':') && item.routeName ? { name: item.routeName } : item.path
  void router.push(target)
}
</script>

<template>
  <ElMenu
    ref="menuRef"
    class="elx-router-menu"
    :mode="mode"
    :collapse="mode === 'vertical' ? collapse : false"
    :unique-opened="uniqueOpened"
    :default-active="activeIndex"
    :default-openeds="defaultOpeneds"
    :popper-class="popperClass || undefined"
    @select="onSelect"
  >
    <RouterMenuItem
      v-for="item in tree"
      :key="item.path"
      :item="item"
      :icons="icons"
    >
      <template v-if="slots.title" #title="scope">
        <slot name="title" v-bind="scope" />
      </template>
    </RouterMenuItem>
  </ElMenu>
</template>
