import { describe, expect, it } from 'vitest'
import { computed, ref, toValue } from 'vue'
import { resolveLocale, zhCn } from '../../src/locale'
import type { ElxLocaleMessages, PartialLocaleMessages } from '../../src/locale'

/** 组件原先硬编码的中文，默认包必须逐字一致，否则即为回归 */
const originalTexts = {
  search: '搜索',
  advancedQuery: '高级查询',
  export: '导出',
  exportFrontendTip: '导出当前页数据为 CSV',
  exportBackendTip: '按当前查询条件由后端导出全部数据',
  upload: '上传',
  importTitle: '数据导入',
  downloadTemplate: '下载模板',
  uploadTip: '请按模板格式填写数据后上传',
  uploadDragTip: '将文件拖到此处，或点击选择文件',
  cancel: '取消',
  confirmUpload: '确定上传',
  columnConfig: '列配置',
  fixedLeft: '左固定',
  fixedRight: '右固定',
  fixedNone: '不固定',
  fixedSwitchTip: '点击切换：不固定 → 左固定 → 右固定',
  dragToSort: '拖拽调整列顺序',
  reset: '重置',
  savedQueryNamePlaceholder: '命名保存当前查询',
  save: '保存',
  applySavedTip: '应用该查询',
  remove: '删除',
  emptySavedQuery: '暂无保存的查询',
}

describe('zhCn 默认语言包', () => {
  it('标识为 zh-cn', () => {
    expect(zhCn.name).toBe('zh-cn')
  })

  it('表格文案与组件历史上的硬编码中文逐字一致', () => {
    expect(zhCn.table).toEqual(originalTexts)
  })

  it('所有键均为非空字符串（防漏填）', () => {
    for (const [key, value] of Object.entries(zhCn.table)) {
      expect(typeof value, key).toBe('string')
      expect(value.trim(), key).not.toBe('')
    }
  })
})

describe('resolveLocale', () => {
  it('无覆盖时回落默认包', () => {
    expect(resolveLocale()).toEqual(zhCn)
    expect(resolveLocale(undefined)).toEqual(zhCn)
  })

  it('命名空间内逐键覆盖，未提供的键保持默认', () => {
    const messages = resolveLocale({ table: { export: 'Export' } })
    expect(messages.table.export).toBe('Export')
    expect(messages.table.upload).toBe(originalTexts.upload)
    expect(messages.table.fixedSwitchTip).toBe(originalTexts.fixedSwitchTip)
  })

  it('显式 undefined 的键不会抹掉默认文案', () => {
    const messages = resolveLocale({ table: { export: undefined, upload: 'Upload' } })
    expect(messages.table.export).toBe(originalTexts.export)
    expect(messages.table.upload).toBe('Upload')
  })

  it('空对象与 null 参数原样返回基底', () => {
    expect(resolveLocale({}, null as unknown as PartialLocaleMessages)).toEqual(zhCn)
  })

  it('多来源按顺序叠加，后者胜出（默认包 → 注入 → 组件级 prop）', () => {
    const messages = resolveLocale(
      { table: { export: 'Export', upload: 'Upload' } },
      { table: { export: 'EXP' } },
    )
    expect(messages.table.export).toBe('EXP')
    expect(messages.table.upload).toBe('Upload')
  })

  it('可覆盖语言包标识', () => {
    expect(resolveLocale({ name: 'en' }).name).toBe('en')
    expect(resolveLocale({ name: 'en' }).table.export).toBe(originalTexts.export)
  })

  it('合并结果不影响默认包（默认包不可变）', () => {
    const messages = resolveLocale({ table: { export: 'Export' } })
    messages.table.upload = 'Mutated'
    expect(zhCn.table.export).toBe(originalTexts.export)
    expect(zhCn.table.upload).toBe(originalTexts.upload)
    expect(resolveLocale().table.upload).toBe(originalTexts.upload)
  })

  it('未知命名空间原样透传（后续新增组件无需改动合并逻辑）', () => {
    const messages = resolveLocale({
      wizard: { next: 'Next' },
    } as unknown as PartialLocaleMessages) as ElxLocaleMessages & {
      wizard: { next: string }
    }
    expect(messages.wizard.next).toBe('Next')
    expect(messages.table.export).toBe(originalTexts.export)
  })

  it('响应式来源在 computed 中按最新值求值（对应 LocaleSource 的 ref / getter 用法）', () => {
    const source = ref<PartialLocaleMessages>({ table: { export: 'Export' } })
    const messages = computed(() => resolveLocale(toValue(source)))
    expect(messages.value.table.export).toBe('Export')

    source.value = { table: { export: 'Exporter' } }
    expect(messages.value.table.export).toBe('Exporter')
  })
})
