<script setup lang="ts">
export interface ApiColumn {
  /** 行数据字段名 */
  key: string
  /** 表头文字 */
  label: string
  /** 以 code 样式渲染 */
  code?: boolean
  /** 列宽 */
  width?: string
}

withDefaults(
  defineProps<{
    columns: ApiColumn[]
    rows: Record<string, string>[]
  }>(),
  {},
)
</script>

<template>
  <table class="api-table">
    <thead>
      <tr>
        <th
          v-for="col in columns"
          :key="col.key"
          :style="col.width ? { width: col.width } : undefined"
        >
          {{ col.label }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(row, index) in rows" :key="index">
        <td v-for="(col, colIndex) in columns" :key="col.key">
          <span v-if="colIndex === 0" class="api-table__name">{{ row[col.key] }}</span>
          <code v-else-if="col.code && row[col.key]">{{ row[col.key] }}</code>
          <span v-else-if="row[col.key]">{{ row[col.key] }}</span>
          <span v-else class="api-table__empty">—</span>
        </td>
      </tr>
    </tbody>
  </table>
</template>
