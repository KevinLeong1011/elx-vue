<script setup lang="ts">
import { computed } from 'vue'
import type { JsonColumn } from './types'

defineOptions({
  name: 'ElxJsonTable',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 行数据 */
    data?: Record<string, any>[]
    /** 列配置；不传时从 data 所有行的 key 并集自动推断 */
    schema?: JsonColumn[]
    /** 空值占位符 */
    emptyText?: string
  }>(),
  {
    data: () => [],
    schema: undefined,
    emptyText: '-',
  },
)

/* ===================== 工具函数 ===================== */

/** fooBar / foo_bar -> "Foo Bar" */
function humanize(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[a-z]/, (s) => s.toUpperCase())
}

/** 轻量日期格式化，支持 YYYY MM DD HH mm ss */
function formatDate(value: any, fmt = 'YYYY-MM-DD HH:mm:ss'): string {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  const pad = (n: number) => String(n).padStart(2, '0')
  return fmt
    .replace(/YYYY/g, String(date.getFullYear()))
    .replace(/MM/g, pad(date.getMonth() + 1))
    .replace(/DD/g, pad(date.getDate()))
    .replace(/HH/g, pad(date.getHours()))
    .replace(/mm/g, pad(date.getMinutes()))
    .replace(/ss/g, pad(date.getSeconds()))
}

/** 按首个非空值推断列类型 */
function inferType(rows: Record<string, any>[], prop: string): JsonColumn['type'] {
  for (const row of rows) {
    const v = row?.[prop]
    if (v === null || v === undefined || v === '') continue
    if (typeof v === 'boolean') return 'boolean'
    if (typeof v === 'number') return 'number'
    if (v instanceof Date) return 'date'
    const t = String(v)
    // 常见日期串：2026-11-04 / 2026-11-04 10:00:00 / ISO
    if (/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2})?/.test(t)) return 'date'
    return 'text'
  }
  return 'text'
}

/* ===================== 列计算 ===================== */

const columns = computed<JsonColumn[]>(() => {
  if (props.schema?.length) return props.schema

  // 无 schema：取所有行 key 的并集，稀疏数据也能完整展示
  const keys = new Set<string>()
  for (const row of props.data ?? []) {
    if (row && typeof row === 'object' && !Array.isArray(row)) {
      Object.keys(row).forEach((k) => keys.add(k))
    }
  }
  return [...keys].map((prop) => ({ prop, type: inferType(props.data, prop) }))
})

/* ===================== 单元格展示 ===================== */

function formatCell(value: any, fmt?: string): string {
  if (value === null || value === undefined || value === '') return props.emptyText
  return formatDate(value, fmt)
}

function displayCell(value: any): string {
  if (value === null || value === undefined || value === '') return props.emptyText
  if (typeof value === 'object') return JSON.stringify(value)
  if (value === true) return '✓'
  if (value === false) return '✗'
  return String(value)
}
</script>

<template>
  <el-table class="elx-json-table" v-bind="$attrs" :data="data ?? []">
    <el-table-column
      v-for="col in columns"
      :key="col.prop"
      :prop="col.prop"
      :label="col.label ?? humanize(col.prop)"
      :width="col.width"
      :min-width="col.minWidth"
    >
      <template #default="{ row }">
        <span
          v-if="col.type === 'boolean'"
          :class="row[col.prop] ? 'elx-json-table__bool-yes' : 'elx-json-table__bool-no'"
        >
          {{ row[col.prop] ? '✓' : '✗' }}
        </span>
        <span v-else-if="col.type === 'date'">{{ formatCell(row[col.prop], col.fmt) }}</span>
        <span v-else>{{ displayCell(row[col.prop]) }}</span>
      </template>
    </el-table-column>

    <template v-if="$slots.empty" #empty>
      <slot name="empty" />
    </template>
  </el-table>
</template>
