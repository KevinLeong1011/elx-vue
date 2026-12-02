import type { ElxLocaleMessages } from './types'

/**
 * 简体中文（默认语言包）
 *
 * 组件不传 locale、也不 provide 任何语言包时即取这里的值，
 * 因此这里的文案必须与组件历史上的硬编码中文完全一致。
 */
export const zhCn: ElxLocaleMessages = {
  name: 'zh-cn',
  table: {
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
  },
}

export default zhCn
