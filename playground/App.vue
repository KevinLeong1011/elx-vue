<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import type { Component } from 'vue'
import { version } from 'elx-vue'
import GuideDoc from './views/GuideDoc.vue'
import ConfirmButtonDoc from './views/ConfirmButtonDoc.vue'
import ListItemDoc from './views/ListItemDoc.vue'
import HistoryItemDoc from './views/HistoryItemDoc.vue'
import PaginationDoc from './views/PaginationDoc.vue'
import RadioListDoc from './views/RadioListDoc.vue'
import CheckboxListDoc from './views/CheckboxListDoc.vue'
import ListDoc from './views/ListDoc.vue'
import InplaceDoc from './views/InplaceDoc.vue'
import CalendarDoc from './views/CalendarDoc.vue'
import PipeDoc from './views/PipeDoc.vue'
import FormDoc from './views/FormDoc.vue'
import FlexDoc from './views/FlexDoc.vue'
import GridDoc from './views/GridDoc.vue'
import TableDoc from './views/TableDoc.vue'

interface DocPage {
  id: string
  group: '开发指南' | '扩展组件'
  name: string
  subtitle?: string
  component: Component
}

const pages: DocPage[] = [
  { id: 'guide', group: '开发指南', name: '快速上手', component: GuideDoc },
  {
    id: 'confirm-button',
    group: '扩展组件',
    name: 'ConfirmButton',
    subtitle: '确认按钮',
    component: ConfirmButtonDoc,
  },
  {
    id: 'list-item',
    group: '扩展组件',
    name: 'ListItem',
    subtitle: '列表项',
    component: ListItemDoc,
  },
  {
    id: 'history-item',
    group: '扩展组件',
    name: 'HistoryItem',
    subtitle: '历史记录',
    component: HistoryItemDoc,
  },
  {
    id: 'pagination',
    group: '扩展组件',
    name: 'Pagination',
    subtitle: '分页',
    component: PaginationDoc,
  },
  {
    id: 'radio-list',
    group: '扩展组件',
    name: 'RadioList',
    subtitle: '单选列表',
    component: RadioListDoc,
  },
  {
    id: 'checkbox-list',
    group: '扩展组件',
    name: 'CheckboxList',
    subtitle: '多选列表',
    component: CheckboxListDoc,
  },
  {
    id: 'list',
    group: '扩展组件',
    name: 'List',
    subtitle: '下拉列表',
    component: ListDoc,
  },
  {
    id: 'inplace',
    group: '扩展组件',
    name: 'Inplace',
    subtitle: '就地编辑',
    component: InplaceDoc,
  },
  {
    id: 'calendar',
    group: '扩展组件',
    name: 'Calendar',
    subtitle: '日历',
    component: CalendarDoc,
  },
  {
    id: 'pipe',
    group: '扩展组件',
    name: 'Pipe',
    subtitle: '数据管道',
    component: PipeDoc,
  },
  {
    id: 'form',
    group: '扩展组件',
    name: 'Form',
    subtitle: '表单',
    component: FormDoc,
  },
  {
    id: 'flex',
    group: '扩展组件',
    name: 'Flex',
    subtitle: '弹性布局',
    component: FlexDoc,
  },
  {
    id: 'grid',
    group: '扩展组件',
    name: 'Grid',
    subtitle: '网格布局',
    component: GridDoc,
  },
  {
    id: 'table',
    group: '扩展组件',
    name: 'Table',
    subtitle: '表格',
    component: TableDoc,
  },
]

const activeId = ref('guide')
const sidebarOpen = ref(false)
const activePage = shallowRef(pages[0])

const groups = computed(() => {
  const map = new Map<string, DocPage[]>()
  for (const page of pages) {
    if (!map.has(page.group)) map.set(page.group, [])
    map.get(page.group)!.push(page)
  }
  return [...map.entries()]
})

const activeIndex = computed(() => pages.findIndex((p) => p.id === activeId.value))
const prevPage = computed(() => (activeIndex.value > 0 ? pages[activeIndex.value - 1] : null))
const nextPage = computed(() =>
  activeIndex.value < pages.length - 1 ? pages[activeIndex.value + 1] : null
)

function navigate(id: string) {
  const page = pages.find((p) => p.id === id)
  if (!page) return
  activeId.value = id
  activePage.value = page
  sidebarOpen.value = false
}

watch(activeId, () => {
  window.scrollTo({ top: 0 })
})
</script>

<template>
  <header class="docs-header">
    <button
      class="docs-header__toggle"
      type="button"
      aria-label="打开导航菜单"
      @click="sidebarOpen = !sidebarOpen"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </button>

    <div class="docs-header__brand" @click="navigate('guide')">
      <svg class="docs-header__brand-logo" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#409eff" />
            <stop offset="100%" stop-color="#2563c9" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="30" height="30" rx="7" fill="url(#logo-g)" />
        <path
          d="M9 11.5h9M9 16h6.5M9 20.5h9"
          stroke="#fff"
          stroke-width="2.2"
          stroke-linecap="round"
        />
        <path
          d="M19.5 14.5l4 4m0-4l-4 4"
          stroke="#cfe6ff"
          stroke-width="2.2"
          stroke-linecap="round"
        />
      </svg>
      <span class="docs-header__brand-name">elx-vue</span>
      <ElTag size="small" type="primary" effect="light" round>v{{ version }}</ElTag>
    </div>

    <nav class="docs-header__nav">
      <button
        class="docs-header__link"
        :class="{ 'is-active': activePage.group === '开发指南' }"
        type="button"
        @click="navigate('guide')"
      >
        指南
      </button>
      <button
        class="docs-header__link"
        :class="{ 'is-active': activePage.group === '扩展组件' }"
        type="button"
        @click="navigate('confirm-button')"
      >
        组件
      </button>
    </nav>

    <div class="docs-header__meta">
      <span>Vue 3</span>
      <span class="dot" />
      <span>Element Plus 2.x</span>
      <span class="dot" />
      <span>TypeScript</span>
    </div>
  </header>

  <aside class="docs-sidebar" :class="{ 'is-open': sidebarOpen }">
    <div v-for="[group, items] in groups" :key="group" class="docs-sidebar__group">
      <div class="docs-sidebar__title">{{ group }}</div>
      <button
        v-for="page in items"
        :key="page.id"
        class="docs-sidebar__item"
        :class="{ 'is-active': page.id === activeId }"
        type="button"
        @click="navigate(page.id)"
      >
        {{ page.name }}<small v-if="page.subtitle">{{ page.subtitle }}</small>
      </button>
    </div>
  </aside>

  <div v-if="sidebarOpen" class="docs-scrim" @click="sidebarOpen = false" />

  <main class="docs-main">
    <div class="docs-content">
      <Transition name="page-fade" mode="out-in">
        <component :is="activePage.component" :key="activeId" @navigate="navigate" />
      </Transition>

      <nav class="docs-pager" aria-label="文档翻页">
        <button
          v-if="prevPage"
          class="docs-pager__link"
          type="button"
          @click="navigate(prevPage.id)"
        >
          <span class="docs-pager__label">上一页</span>
          <span class="docs-pager__name">{{ prevPage.name }} {{ prevPage.subtitle ?? '' }}</span>
        </button>
        <span v-else class="docs-pager__link docs-pager__link--placeholder" />
        <button
          v-if="nextPage"
          class="docs-pager__link docs-pager__link--next"
          type="button"
          @click="navigate(nextPage.id)"
        >
          <span class="docs-pager__label">下一页</span>
          <span class="docs-pager__name">{{ nextPage.name }} {{ nextPage.subtitle ?? '' }}</span>
        </button>
      </nav>

      <footer class="docs-footer">
        <span>elx-vue — 基于 Element Plus 的 Vue 3 扩展组件库</span>
        <span>Released under the LGPL-2.1 License</span>
      </footer>
    </div>
  </main>
</template>