import type { TableExportKind } from '../components/table/src/types'

/**
 * 全局默认值类型定义
 *
 * 约定与语言包一致：每个组件一个命名空间，键名与该组件的 prop 同名，
 * 语义是「业务未显式传该 prop 时采用的默认值」，解析规则为 显式 prop > 全局配置 > 内置默认。
 * 新增组件时把它的可配置项登记进 ConfigNamespaces 即可。
 */

/** ElxTable 可全局配置的默认值（键名与 prop 一一对应） */
export interface TableConfig {
  /** 工具栏显隐；保持 undefined 即沿用「任一工具功能启用则自动显示」的推导 */
  toolbar?: boolean
  /** 搜索框：true 搜索全部字段，字符串数组指定字段 */
  searchable?: boolean | string[]
  /** 是否启用列配置（显隐 / 拖拽排序 / 固定） */
  columnConfig?: boolean
  /** 服务端模式：不再本地过滤，查询变化经 query 事件抛出 */
  remote?: boolean
  /** 上传入口 */
  uploadable?: boolean
  /** 模板下载地址 */
  templateUrl?: string
  /** 导出入口与方式 */
  exportable?: boolean | TableExportKind
  /** 前端导出的文件名 */
  exportFileName?: string
  /** 透传给 ElPagination 的属性 */
  paginationProps?: Record<string, any>
}

/** 全部组件命名空间；全局配置按此结构组织 */
export interface ConfigNamespaces {
  table: TableConfig
}

/** 完整全局配置 */
export type ElxGlobalConfig = ConfigNamespaces

/** 局部全局配置：命名空间与其中的键都可省略，未提供的键回落到内置默认值 */
export type PartialGlobalConfig = {
  [K in keyof ConfigNamespaces]?: Partial<ConfigNamespaces[K]>
}

/** 把可选键规范化为「一定存在（值仍可为 undefined）」，便于组件内直接用解析结果 */
export type Defined<T> = { [K in keyof T]-?: T[K] }
