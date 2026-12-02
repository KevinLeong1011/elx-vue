<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { copyText, highlight } from '../utils/highlight'

const props = withDefaults(
  defineProps<{
    /** 示例标题 */
    title: string
    /** 示例说明（支持 inline code 标记由调用方以 HTML 传入） */
    description?: string
    /** 示例源码 */
    code: string
    /** 源码语言 */
    lang?: 'vue' | 'ts' | 'bash'
  }>(),
  {
    description: '',
    lang: 'vue',
  },
)

const expanded = ref(false)
const highlighted = computed(() => highlight(props.code, props.lang))

async function onCopy() {
  const ok = await copyText(props.code.trim())
  if (ok) {
    ElMessage.success('代码已复制到剪贴板')
  } else {
    ElMessage.warning('复制失败，请手动选择代码复制')
  }
}
</script>

<template>
  <div class="demo-block" :class="{ 'is-expanded': expanded }">
    <div class="demo-block__stage">
      <slot />
    </div>
    <div class="demo-block__meta">
      <span class="demo-block__title">{{ title }}</span>
      <div class="demo-block__desc" v-html="description" />
      <div class="demo-block__actions">
        <button
          class="demo-block__action"
          type="button"
          title="复制代码"
          aria-label="复制代码"
          @click="onCopy"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="9" y="9" width="12" height="12" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        </button>
        <button
          class="demo-block__action"
          type="button"
          :title="expanded ? '隐藏代码' : '显示代码'"
          :aria-label="expanded ? '隐藏代码' : '显示代码'"
          @click="expanded = !expanded"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        </button>
      </div>
    </div>
    <div class="demo-block__source" :class="{ 'is-open': expanded }">
      <div class="demo-block__source-inner">
        <pre class="docs-code"><code v-html="highlighted" /></pre>
      </div>
    </div>
  </div>
</template>
