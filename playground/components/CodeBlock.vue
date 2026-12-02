<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import { copyText, highlight } from '../utils/highlight'

const props = withDefaults(
  defineProps<{
    /** 源码内容 */
    code: string
    /** 语言标识 */
    lang?: 'vue' | 'ts' | 'bash'
    /** 右上角语言标签 */
    label?: string
  }>(),
  {
    lang: 'ts',
    label: '',
  },
)

const highlighted = computed(() => highlight(props.code, props.lang))
const langLabel = computed(() => props.label || props.lang.toUpperCase())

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
  <div class="docs-codeblock">
    <span class="docs-codeblock__lang">{{ langLabel }}</span>
    <button
      class="docs-codeblock__copy"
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
    <pre class="docs-code"><code v-html="highlighted" /></pre>
  </div>
</template>
