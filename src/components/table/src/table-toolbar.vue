<script setup lang="ts">
import { ElButton, ElDialog, ElEmpty, ElInput, ElPopover } from 'element-plus'
import { computed, ref } from 'vue'
import { ElxCheckboxList } from '../../checkbox-list'
import type { CheckboxListOption, CheckboxListValue } from '../../checkbox-list/src/types'
import Icon from '../../icon/src/icon.vue'
import { cloneQuery } from './query'
import type {
  TableColumnFixed,
  TableColumnSetting,
  TableQueryField,
  TableQueryState,
  TableSavedQuery,
} from './types'

defineOptions({
  name: 'ElxTableToolbar',
})

const props = withDefaults(
  defineProps<{
    /** 当前查询参数（受控） */
    query: TableQueryState
    /** 可查询字段（列 prop 提取） */
    fields: TableQueryField[]
    /** 列配置项（受控） */
    columns: TableColumnSetting[]
    /** 搜索框：true 全字段，数组指定字段 */
    searchable?: boolean | string[]
    /** 搜索框占位符 */
    searchPlaceholder?: string
    /** 是否启用列配置 */
    columnConfig?: boolean
    /** 保存的查询列表；传入（含空数组）即显示收藏入口 */
    savedQueries?: TableSavedQuery[]
  }>(),
  {
    searchable: false,
    columnConfig: false,
    savedQueries: undefined,
  },
)

const emit = defineEmits<{
  (e: 'update:query', query: TableQueryState): void
  (e: 'update:savedQueries', queries: TableSavedQuery[]): void
  (e: 'update:columns', columns: TableColumnSetting[]): void
  (e: 'reset-columns'): void
}>()

const slots = defineSlots<{
  /** 工具栏左侧区域：快捷查询组件（下拉 / 日期区间等）直接摆在这里，经 setQuery 写回 */
  toolbar?(props: { query: TableQueryState; setQuery: (query: TableQueryState) => void }): any
  /** 高级查询弹窗内容：表单完全自定义，经 setQuery 写回查询参数，close 关闭弹窗 */
  'advanced-search'?(props: {
    query: TableQueryState
    fields: TableQueryField[]
    setQuery: (query: TableQueryState) => void
    close: () => void
  }): any
}>()

// ---------- 搜索 ----------

function onKeyword(value: string) {
  emit('update:query', { ...props.query, keyword: value })
}

/** 供快捷查询 / 高级查询插槽写回查询参数 */
function setQuery(query: TableQueryState) {
  emit('update:query', query)
}

// ---------- 高级查询弹窗 ----------

const advancedVisible = ref(false)

function closeAdvanced() {
  advancedVisible.value = false
}

// ---------- 列配置 ----------

const columnOptions = computed<CheckboxListOption[]>(() =>
  props.columns.map((column) => ({ value: column.key, label: column.label })),
)

const visibleKeys = computed(() =>
  props.columns.filter((column) => column.visible).map((column) => column.key),
)

function onVisibleChange(keys: CheckboxListValue[]) {
  emit(
    'update:columns',
    props.columns.map((column) => ({ ...column, visible: keys.includes(column.key) })),
  )
}

/** 拖拽排序结果：按新顺序重排配置项 */
function onColumnReorder(options: CheckboxListOption[]) {
  const byKey = new Map(props.columns.map((column) => [column.key, column]))
  emit(
    'update:columns',
    options
      .map((option) => byKey.get(String(option.value)))
      .filter((column): column is TableColumnSetting => !!column),
  )
}

const fixedText: Record<string, string> = { left: '左固定', right: '右固定', false: '不固定' }

/** 循环切换固定位置：不固定 → 左固定 → 右固定 */
function cycleFixed(column: TableColumnSetting) {
  const next: TableColumnFixed =
    column.fixed === false ? 'left' : column.fixed === 'left' ? 'right' : false
  emit(
    'update:columns',
    props.columns.map((item) => (item.key === column.key ? { ...item, fixed: next } : item)),
  )
}

// ---------- 保存查询 ----------

const savedVisible = ref(false)
const queryName = ref('')

function saveQuery() {
  const name = queryName.value.trim()
  if (!name) return
  const list = props.savedQueries ?? []
  const snapshot: TableSavedQuery = {
    name,
    query: cloneQuery(props.query),
    columns: props.columns.map((col) => ({ ...col })),
  }
  // 同名覆盖，避免列表无限膨胀
  const index = list.findIndex((item) => item.name === name)
  const next =
    index === -1 ? [...list, snapshot] : list.map((item, i) => (i === index ? snapshot : item))
  emit('update:savedQueries', next)
  queryName.value = ''
}

function applySaved(saved: TableSavedQuery) {
  emit('update:query', cloneQuery(saved.query))
  if (saved.columns?.length) {
    emit(
      'update:columns',
      saved.columns.map((col) => ({ ...col })),
    )
  }
  savedVisible.value = false
}

function removeSaved(index: number) {
  emit(
    'update:savedQueries',
    (props.savedQueries ?? []).filter((_, i) => i !== index),
  )
}
</script>

<template>
  <div class="elx-table-toolbar">
    <div class="elx-table-toolbar__left">
      <slot name="toolbar" :query="query" :set-query="setQuery" />
    </div>
    <div class="elx-table-toolbar__actions">
      <ElInput
        v-if="searchable"
        class="elx-table-toolbar__search"
        :model-value="typeof query.keyword === 'string' ? query.keyword : ''"
        :placeholder="searchPlaceholder || '搜索'"
        clearable
        @update:model-value="onKeyword"
      >
        <template #prefix>
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </template>
      </ElInput>

      <ElButton v-if="slots['advanced-search']" plain @click="advancedVisible = true">
        高级查询
      </ElButton>

      <ElDialog
        v-model="advancedVisible"
        title="高级查询"
        width="480"
        append-to-body
        class="elx-table-advanced-dialog"
      >
        <div class="elx-table-advanced">
          <slot
            name="advanced-search"
            :query="query"
            :fields="fields"
            :set-query="setQuery"
            :close="closeAdvanced"
          />
        </div>
      </ElDialog>

      <ElPopover
        v-if="columnConfig"
        placement="bottom-end"
        :width="280"
        trigger="click"
        popper-class="elx-table-toolbar__popper"
      >
        <template #reference>
          <ElButton circle plain title="列配置">
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            >
              <path d="M4 6h8M18 6h2M4 12h2M12 12h8M4 18h8M18 18h2" />
              <circle cx="15" cy="6" r="2.5" />
              <circle cx="9" cy="12" r="2.5" />
              <circle cx="15" cy="18" r="2.5" />
            </svg>
          </ElButton>
        </template>
        <div class="elx-table-columns">
          <ElxCheckboxList
            :options="columnOptions"
            :model-value="visibleKeys"
            :border="false"
            draggable
            @update:model-value="onVisibleChange"
            @update:options="onColumnReorder"
          >
            <template #option="{ option }">
              <span class="elx-table-columns__label">{{ option.label }}</span>
              <ElButton
                link
                size="small"
                :type="columns.find((c) => c.key === option.value)?.fixed ? 'primary' : 'info'"
                class="elx-table-columns__fixed"
                title="点击切换：不固定 → 左固定 → 右固定"
                @click.prevent.stop="cycleFixed(columns.find((c) => c.key === option.value)!)"
              >
                {{ fixedText[String(columns.find((c) => c.key === option.value)?.fixed ?? false)] }}
              </ElButton>
            </template>
          </ElxCheckboxList>
          <div class="elx-table-columns__footer">
            <span>拖拽调整列顺序</span>
            <ElButton link type="primary" size="small" @click="emit('reset-columns')"
              >重置</ElButton
            >
          </div>
        </div>
      </ElPopover>

      <ElPopover
        v-if="savedQueries !== undefined"
        v-model:visible="savedVisible"
        placement="bottom-end"
        :width="300"
        trigger="click"
        popper-class="elx-table-toolbar__popper"
      >
        <template #reference>
          <ElButton circle><Icon name="save"></Icon></ElButton>
        </template>
        <div class="elx-table-saved">
          <div class="elx-table-saved__save">
            <ElInput
              v-model="queryName"
              placeholder="命名保存当前查询"
              size="small"
              @keyup.enter="saveQuery"
            />
            <ElButton size="small" type="primary" :disabled="!queryName.trim()" @click="saveQuery">
              保存
            </ElButton>
          </div>
          <ul v-if="savedQueries.length" class="elx-table-saved__list">
            <li v-for="(saved, index) in savedQueries" :key="saved.name">
              <button
                class="elx-table-saved__name"
                type="button"
                title="应用该查询"
                @click="applySaved(saved)"
              >
                {{ saved.name }}
              </button>
              <ElButton link type="danger" size="small" title="删除" @click="removeSaved(index)">
                <svg
                  viewBox="0 0 24 24"
                  width="13"
                  height="13"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                >
                  <path d="M4 7h16M9 7V5h6v2m-8 0 1 13h8l1-13" />
                </svg>
              </ElButton>
            </li>
          </ul>
          <ElEmpty v-else :image-size="48" description="暂无保存的查询" />
        </div>
      </ElPopover>
    </div>
  </div>
</template>
