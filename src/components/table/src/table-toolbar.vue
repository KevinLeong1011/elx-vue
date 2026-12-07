<script setup lang="ts">
import { ElButton, ElDialog, ElEmpty, ElInput, ElPopover, ElUpload } from 'element-plus'
import type { UploadUserFile } from 'element-plus'
import { computed, ref } from 'vue'
import { ElxCheckboxList } from '../../checkbox-list'
import type { CheckboxListItem, CheckboxListValue } from '../../checkbox-list/src/types'
import Icon from '../../icon/src/icon.vue'
import { useLocale } from '../../../locale'
import type { PartialLocaleMessages } from '../../../locale'
import { exportCsv } from './export'
import { cloneQuery } from './query'
import type {
  TableExportColumn,
  TableExportKind,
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
    showSearch?: boolean | string[]
    /** 搜索框占位符 */
    searchPlaceholder?: string
    /** 是否启用列配置 */
    columnConfig?: boolean
    /** 保存的查询列表；传入（含空数组）即显示收藏入口 */
    savedQueries?: TableSavedQuery[]
    /** 当前页行数据，前端导出取此数据 */
    data?: any[]
    /** 导出列（可见叶子列的 prop / label / pipe） */
    exportColumns?: TableExportColumn[]
    /** 上传入口：true 显示按钮与内置对话框 */
    uploadable?: boolean
    /** 模板下载地址；不传则点击时抛出 download-template 事件 */
    templateUrl?: string
    /** 导出入口与方式：true / 'frontend' 导出当前页 CSV，'backend' 抛事件交后端全量导出 */
    exportable?: boolean | TableExportKind
    /** 前端导出的文件名 */
    exportFileName?: string
    /** 局部文案覆盖，优先级高于祖先 provide 的语言包 */
    locale?: PartialLocaleMessages
  }>(),
  {
    showSearch: true,
    columnConfig: false,
    savedQueries: undefined,
    data: undefined,
    exportColumns: undefined,
    uploadable: false,
    templateUrl: undefined,
    exportable: false,
    exportFileName: 'export',
  },
)

const emit = defineEmits<{
  (e: 'update:query', query: TableQueryState): void
  (e: 'update:savedQueries', queries: TableSavedQuery[]): void
  (e: 'update:columns', columns: TableColumnSetting[]): void
  (e: 'reset-columns'): void
  (e: 'download-template'): void
  /** 上传对话框确认：抛出选中文件与 close，业务上传成功后调 close 收起 */
  (e: 'upload', files: File[], close: () => void): void
  /** 后端导出：携带查询参数，由业务请求并下载（前端导出由组件直接下载 CSV，不抛事件） */
  (e: 'export', payload: { kind: 'backend'; query: TableQueryState }): void
}>()

const slots = defineSlots<{
  /** 工具栏左侧区域：快捷查询组件（下拉 / 日期区间等）直接摆在这里，经 setQuery 写回 */
  toolbar?(props: { query: TableQueryState; setQuery: (query: TableQueryState) => void }): any
  /** 工具栏右侧快捷查询插槽（位于搜索框之前） */
  'quick-query'?(): any
  /** 高级查询弹窗内容：表单完全自定义，经 setQuery 写回查询参数，close 关闭弹窗 */
  'advanced-query'?(props: {
    query: TableQueryState
    fields: TableQueryField[]
    setQuery: (query: TableQueryState) => void
    close: () => void
  }): any
  /** 上传弹窗内容：不传则用内置的拖拽文件选择区 */
  upload?(props: { close: () => void }): any
}>()

// ---------- 文案 ----------

/** 语言包：默认 zh-CN，祖先 provide 与组件级 locale prop 逐级覆盖 */
const lang = useLocale(() => props.locale)
const tableText = computed(() => lang.value.table)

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

const columnOptions = computed<CheckboxListItem[]>(() =>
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
function onColumnReorder(options: CheckboxListItem[]) {
  const byKey = new Map(props.columns.map((column) => [column.key, column]))
  emit(
    'update:columns',
    options
      .map((option) => byKey.get(String(option.value)))
      .filter((column): column is TableColumnSetting => !!column),
  )
}

const fixedText = computed<Record<string, string>>(() => ({
  left: tableText.value.fixedLeft,
  right: tableText.value.fixedRight,
  false: tableText.value.fixedNone,
}))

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

// ---------- 上传 ----------

const uploadVisible = ref(false)
const fileList = ref<UploadUserFile[]>([])

function closeUpload() {
  uploadVisible.value = false
}

/** 关闭后清空已选文件，下次打开不残留 */
function onUploadClosed() {
  fileList.value = []
}

function submitUpload() {
  // raw 在 EP 类型上是 File 与 uid 的交叉，对外只抛标准 File
  const files = fileList.value
    .map((file) => file.raw as File | undefined)
    .filter((file): file is File => !!file)
  if (!files.length) return
  emit('upload', files, closeUpload)
}

/** 模板下载：有地址走浏览器下载，否则交业务生成文件 */
function downloadTemplate() {
  if (!props.templateUrl) {
    emit('download-template')
    return
  }
  const link = document.createElement('a')
  link.href = props.templateUrl
  link.download = ''
  link.click()
}

// ---------- 导出 ----------

/** 单一导出方式：一个按钮只走一种，由 exportable 指定，不做下拉选择 */
const exportKind = computed<TableExportKind>(() =>
  props.exportable === 'backend' ? 'backend' : 'frontend',
)

const exportTitle = computed(() =>
  exportKind.value === 'frontend'
    ? tableText.value.exportFrontendTip
    : tableText.value.exportBackendTip,
)

function onExport() {
  // 前端导出只拿当前页数据直接导出 CSV；后端导出抛事件，由业务按查询参数全量导出
  if (exportKind.value === 'frontend') {
    exportCsv(props.data ?? [], props.exportColumns ?? [], props.exportFileName)
    return
  }
  emit('export', { kind: 'backend', query: props.query })
}
</script>

<template>
  <div class="elx-table-toolbar">
    <div class="elx-table-toolbar__left">
      <slot name="toolbar" :query="query" :set-query="setQuery" />
    </div>
    <div class="elx-table-toolbar__actions">

      <el-form v-if="slots['quick-query']" class="elx-table-toolbar__quick-query">
        <slot name="quick-query" />
      </el-form>
      
      <ElInput
        v-if="showSearch"
        class="elx-table-toolbar__search"
        :model-value="typeof query.keyword === 'string' ? query.keyword : ''"
        :placeholder="searchPlaceholder || tableText.search"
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

      <ElButton v-if="slots['advanced-query']" plain @click="advancedVisible = true">
        {{ tableText.advancedQuery }}
      </ElButton>

      <ElDialog
        v-model="advancedVisible"
        :title="tableText.advancedQuery"
        append-to-body
        width="fit-content"
        class="elx-table-advanced-dialog"
      >
        <div class="elx-table-advanced">
          <slot
            name="advanced-query"
            :query="query"
            :fields="fields"
            :set-query="setQuery"
            :close="closeAdvanced"
          />
        </div>
      </ElDialog>

      <!-- 导出 -->
      <ElButton
        v-if="exportable"
        plain
        class="elx-table-toolbar__btn"
        :title="exportTitle"
        @click="onExport"
      >
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M12 3v11m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
        {{ tableText.export }}
      </ElButton>

      <!-- 上传 -->
      <ElButton
        v-if="uploadable"
        plain
        class="elx-table-toolbar__btn"
        @click="uploadVisible = true"
      >
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M12 21V10m0 0 4 4m-4-4-4 4M4 7V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2" />
        </svg>
        {{ tableText.upload }}
      </ElButton>

      <!-- 上传对话框 -->
      <ElDialog
        v-model="uploadVisible"
        :title="tableText.importTitle"
        width="480"
        append-to-body
        class="elx-table-upload-dialog"
        @closed="onUploadClosed"
      >
        <div class="elx-table-upload">
          <div class="elx-table-upload__header">
            <ElButton
              link
              type="primary"
              class="elx-table-upload__template"
              @click="downloadTemplate"
            >
              <svg
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2" />
                <path d="M12 12v6m0 0 2.5-2.5M12 18l-2.5-2.5" />
              </svg>
              {{ tableText.downloadTemplate }}
            </ElButton>
            <span class="elx-table-upload__tip">{{ tableText.uploadTip }}</span>
          </div>
          <slot name="upload" :close="closeUpload">
            <ElUpload v-model:file-list="fileList" drag action="#" :auto-upload="false" multiple>
              <div class="elx-table-upload__drag">
                <svg
                  viewBox="0 0 24 24"
                  width="28"
                  height="28"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M12 17V9m0 0 3 3m-3-3-3 3" />
                  <path d="M17.5 19a4.5 4.5 0 0 0 .87-8.89A7 7 0 0 0 4.9 12.3 4 4 0 0 0 6.5 19z" />
                </svg>
                <div>{{ tableText.uploadDragTip }}</div>
              </div>
            </ElUpload>
          </slot>
        </div>
        <!-- 自定义上传内容时由插槽自己控制提交与收起 -->
        <template v-if="!slots.upload" #footer>
          <ElButton @click="closeUpload">{{ tableText.cancel }}</ElButton>
          <ElButton type="primary" :disabled="!fileList.length" @click="submitUpload">
            {{ tableText.confirmUpload }}
          </ElButton>
        </template>
      </ElDialog>
      
      <!-- 列配置 --> 
      <ElPopover
        v-if="columnConfig"
        placement="bottom-end"
        :width="280"
        trigger="click"
        popper-class="elx-table-toolbar__popper"
      >
        <template #reference>
          <ElButton circle plain :title="tableText.columnConfig">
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
            :data="columnOptions"
            :model-value="visibleKeys"
            :border="false"
            draggable
            @update:model-value="onVisibleChange"
            @update:data="onColumnReorder"
          >
            <template #renderItem="{ item }">
              <span class="elx-table-columns__label">{{ item.label }}</span>
              <ElButton
                link
                size="small"
                :type="columns.find((c) => c.key === item.value)?.fixed ? 'primary' : 'info'"
                class="elx-table-columns__fixed"
                :title="tableText.fixedSwitchTip"
                @click.prevent.stop="cycleFixed(columns.find((c) => c.key === item.value)!)"
              >
                {{ fixedText[String(columns.find((c) => c.key === item.value)?.fixed ?? false)] }}
              </ElButton>
            </template>
          </ElxCheckboxList>
          <div class="elx-table-columns__footer">
            <span>{{ tableText.dragToSort }}</span>
            <ElButton link type="primary" size="small" @click="emit('reset-columns')">
              {{ tableText.reset }}
            </ElButton>
          </div>
        </div>
      </ElPopover>

      <!-- 保存查询 -->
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
              :placeholder="tableText.savedQueryNamePlaceholder"
              size="small"
              @keyup.enter="saveQuery"
            />
            <ElButton size="small" type="primary" :disabled="!queryName.trim()" @click="saveQuery">
              {{ tableText.save }}
            </ElButton>
          </div>
          <ul v-if="savedQueries.length" class="elx-table-saved__list">
            <li v-for="(saved, index) in savedQueries" :key="saved.name">
              <button
                class="elx-table-saved__name"
                type="button"
                :title="tableText.applySavedTip"
                @click="applySaved(saved)"
              >
                {{ saved.name }}
              </button>
              <ElButton
                link
                type="danger"
                size="small"
                :title="tableText.remove"
                @click="removeSaved(index)"
              >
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
          <ElEmpty v-else :image-size="48" :description="tableText.emptySavedQuery" />
        </div>
      </ElPopover>
    </div>
  </div>
</template>
