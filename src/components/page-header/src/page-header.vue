<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { ElTabs, ElTabPane, ElButton, ElIcon, ElBreadcrumb, ElBreadcrumbItem, ElTag } from 'element-plus'
import { useBreadcrumbs } from '../../../core/router/breadcrumbs'
import { buildTabItems } from '../../../core/router/menu'
import type { PageHeaderTab, PageHeaderTag } from './types'

defineOptions({
  name: 'ElxPageHeader',
})

const props = withDefaults(
  defineProps<{
    /** 页面标题（auto 模式下若未传则取 route.meta.title） */
    title?: string
    /** 副标题 / 描述 */
    subtitle?: string
    /** 手动传入的选项卡列表（auto 模式下忽略） */
    tabs?: PageHeaderTab[]
    /** 标题旁展示的标签列表 */
    tags?: PageHeaderTag[]
    /** 当前激活的选项卡 name（auto 模式下忽略） */
    modelValue?: string
    /** 是否显示返回按钮（auto 模式下若未传则 router.back()） */
    showBack?: boolean
    /** 是否吸顶 */
    sticky?: boolean
    /** 选项卡类型 */
    tabType?: '' | 'card' | 'border-card'
    /** 自动模式：从路由 meta 推导面包屑、Tab、标题 */
    auto?: boolean
  }>(),
  {
    title: '',
    subtitle: '',
    tags: () => [],
    tabs: () => [],
    modelValue: '',
    showBack: false,
    sticky: false,
    tabType: '',
    auto: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', name: string): void
  (e: 'tab-change', name: string): void
  (e: 'back'): void
}>()

/* ---------- 路由集成 ---------- */
const route = useRoute()
const router = useRouter()

/** 自动面包屑 */
const autoCrumbs = useBreadcrumbs(route)

/** 自动标题：取当前路由 meta.title */
const resolvedTitle = computed(() => {
  if (props.title) return props.title
  if (props.auto) return (route.meta.title as string) || ''
  return props.title
})

/**
 * 自动 Tab：扫描当前路由父级的 children，筛选 meta.showAs === 'tab' 的兄弟路由
 */
const resolvedTabs = computed(() => {
  if (!props.auto) return props.tabs
  // 取父级 matched record 的 children
  const parent = route.matched[route.matched.length - 2]
  if (!parent) return []
  const items = buildTabItems(parent.children as readonly RouteRecordRaw[])
  return items.map((t: { routeName: string; title: string }) => ({
    label: t.title,
    name: t.routeName,
    disabled: false,
  }))
})

/** 当前激活 tab：auto 模式取 route.name */
const activeTab = computed(() => {
  if (!props.auto) return props.modelValue || resolvedTabs.value[0]?.name || ''
  return String(route.name ?? '')
})

function onTabChange(name: string | number) {
  const val = String(name)
  if (props.auto) {
    router.push({ name: val })
  } else {
    emit('update:modelValue', val)
  }
  emit('tab-change', val)
}

function onBack() {
  if (props.auto) {
    router.back()
  }
  emit('back')
}
</script>

<template>
  <div class="elx-page-header" :class="{ 'is-sticky': sticky }">
    <!-- 面包屑：auto 模式自动渲染，否则用插槽 -->
    <div v-if="auto && autoCrumbs.length" class="elx-page-header__breadcrumb">
      <ElBreadcrumb separator="/">
        <ElBreadcrumbItem v-for="(crumb, i) in autoCrumbs" :key="i" :to="crumb.to">
          {{ crumb.title }}
        </ElBreadcrumbItem>
      </ElBreadcrumb>
    </div>
    <div v-else-if="$slots.breadcrumb" class="elx-page-header__breadcrumb">
      <slot name="breadcrumb" />
    </div>

    <!-- 顶部：标题 + 操作 -->
    <div class="elx-page-header__top">
      <div class="elx-page-header__left">
        <ElButton v-if="showBack" class="elx-page-header__back" text @click="onBack">
          <ElIcon :size="18">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </ElIcon>
        </ElButton>
        <div class="elx-page-header__title-wrap">
          <span class="elx-page-header__title">{{ resolvedTitle }}</span>
          <span v-if="subtitle" class="elx-page-header__subtitle">{{ subtitle }}</span>
          <template v-if="tags.length || $slots.tags">
            <slot name="tags">
              <ElTag
                v-for="(tag, i) in tags"
                :key="i"
                :type="tag.type || undefined"
                :effect="tag.effect || 'light'"
                size="small"
              >
                {{ tag.text }}
              </ElTag>
            </slot>
          </template>
        </div>
      </div>
      <div class="elx-page-header__extra">
        <slot name="extra" />
      </div>
    </div>

    <!-- 选项卡 -->
    <ElTabs
      v-if="resolvedTabs.length"
      class="elx-page-header__tabs"
      :model-value="activeTab"
      :type="tabType"
      @update:model-value="onTabChange"
    >
      <ElTabPane
        v-for="tab in resolvedTabs"
        :key="tab.name"
        :label="tab.label"
        :name="tab.name"
        :disabled="tab.disabled"
      />
    </ElTabs>

    <!-- 默认插槽（tab 下方内容） -->
    <div class="elx-page-header__content">
      <slot />
    </div>
  </div>
</template>
