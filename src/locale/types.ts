/**
 * 语言包类型定义
 *
 * 约定：每个组件独占一个命名空间（如 table），命名空间内为扁平的字符串键值。
 * 新增组件时把它的文案接口登记进 LocaleNamespaces，即可自动获得类型提示与局部覆盖能力。
 */

/** 表格与表格工具栏文案 */
export interface TableLocale {
  /** 搜索框默认占位符 */
  search: string
  /** 高级查询按钮文字与弹窗标题 */
  advancedQuery: string
  /** 导出按钮文字 */
  export: string
  /** 前端导出按钮提示 */
  exportFrontendTip: string
  /** 后端导出按钮提示 */
  exportBackendTip: string
  /** 上传按钮文字 */
  upload: string
  /** 上传弹窗标题 */
  importTitle: string
  /** 模板下载按钮文字 */
  downloadTemplate: string
  /** 上传弹窗内的格式提示 */
  uploadTip: string
  /** 拖拽选择区文字 */
  uploadDragTip: string
  /** 上传弹窗取消按钮 */
  cancel: string
  /** 上传弹窗提交按钮 */
  confirmUpload: string
  /** 列配置按钮提示 */
  columnConfig: string
  /** 列固定状态：左固定 */
  fixedLeft: string
  /** 列固定状态：右固定 */
  fixedRight: string
  /** 列固定状态：不固定 */
  fixedNone: string
  /** 固定状态切换提示 */
  fixedSwitchTip: string
  /** 列配置底部的排序提示 */
  dragToSort: string
  /** 列配置重置按钮 */
  reset: string
  /** 查询收藏命名输入框占位符 */
  savedQueryNamePlaceholder: string
  /** 查询收藏保存按钮 */
  save: string
  /** 应用已保存查询的按钮提示 */
  applySavedTip: string
  /** 删除已保存查询的按钮提示 */
  remove: string
  /** 收藏列表为空时的描述 */
  emptySavedQuery: string
}

/** 全部组件命名空间；语言包按此结构组织 */
export interface LocaleNamespaces {
  table: TableLocale
}

/** 完整语言包：标识 + 各组件命名空间 */
export interface ElxLocaleMessages extends LocaleNamespaces {
  /** 语言包标识，如 'zh-cn' */
  name: string
}

/**
 * 局部语言包：命名空间与其中的键都可省略，未提供的键回落到默认语言包。
 * 完整语言包同样满足该类型，故 provide 与 prop 均可直接传默认包。
 */
export type PartialLocaleMessages = {
  [K in keyof LocaleNamespaces]?: Partial<LocaleNamespaces[K]>
} & {
  name?: string
}
