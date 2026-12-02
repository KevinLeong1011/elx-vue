<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { version } from 'elx-vue'
import { pages } from './router'

const route = useRoute()
const router = useRouter()

const sidebarOpen = ref(false)

const activeId = computed(() => (route.name as string) || 'guide')
const activePage = computed(() => pages.find((p) => p.id === activeId.value) ?? pages[0])

const groups = computed(() => {
  const map = new Map<string, typeof pages>()
  for (const page of pages) {
    if (!map.has(page.group)) map.set(page.group, [])
    map.get(page.group)!.push(page)
  }
  return [...map.entries()]
})

const activeIndex = computed(() => pages.findIndex((p) => p.id === activeId.value))
const prevPage = computed(() => (activeIndex.value > 0 ? pages[activeIndex.value - 1] : null))
const nextPage = computed(() =>
  activeIndex.value < pages.length - 1 ? pages[activeIndex.value + 1] : null,
)

function navigate(id: string) {
  if (id === activeId.value) {
    sidebarOpen.value = false
    return
  }
  router.push({ name: id })
  sidebarOpen.value = false
}
</script>

<template>
  <header class="docs-header">
    <button
      class="docs-header__toggle"
      type="button"
      aria-label="打开导航菜单"
      @click="sidebarOpen = !sidebarOpen"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      >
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
        :class="{ 'is-active': activePage.group === '核心能力' }"
        type="button"
        @click="navigate('router')"
      >
        核心
      </button>
      <button
        class="docs-header__link"
        :class="{ 'is-active': activePage.group === '扩展组件' || activePage.group === '特殊效果' }"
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
        <router-view v-slot="{ Component }">
          <component :is="Component" :key="activeId" @navigate="navigate" />
        </router-view>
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
