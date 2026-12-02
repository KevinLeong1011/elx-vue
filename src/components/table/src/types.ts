import type { PipeInput } from '../../pipe/src/types'

/** 高级查询操作符 */
export type TableQueryOperator =
  'contains' | 'eq' | 'ne' | 'gt' | 'ge' | 'lt' | 'le' | 'between' | 'empty' | 'notEmpty'

/** 本地高级查询条件行，由查询参数中的 `字段__操作符` 解析 */
export interface TableQueryCondition {
  /** 字段路径（列 prop，支持 a.b 路径） */
  field: string
  /** 操作符 */
  operator: TableQueryOperator
  /** 比较值；between 为 [最小值, 最大值]，empty / notEmpty 无需值 */
  value?: any
}

/** 表格查询参数；本地查询使用 keyword / logic / `字段__操作符`，服务端查询可任意扩展 */
export type TableQueryState = Record<string, any>

/** 保存的自定义查询（外部受控，持久化由使用方负责） */
export interface TableSavedQuery {
  /** 查询名称 */
  name: string
  /** 查询参数快照 */
  query: TableQueryState
  /** 列配置快照（显隐 / 顺序 / 固定），应用时一并恢复 */
  columns?: TableColumnSetting[]
}

/** 可查询字段（由列 prop 提取） */
export interface TableQueryField {
  /** 字段路径 */
  prop: string
  /** 字段显示名 */
  label: string
}

/** 列固定位置 */
export type TableColumnFixed = 'left' | 'right' | false

/** 导出方式：frontend 当前页前端导出，backend 全量后端导出 */
export type TableExportKind = 'frontend' | 'backend'

/** 前端导出的列数据（取可见列的 prop / label / pipe，与页面显示一致） */
export interface TableExportColumn {
  /** 字段路径（列 prop） */
  prop: string
  /** 列显示名 */
  label: string
  /** 列上的管道配置，导出时同样套用 */
  pipe?: PipeInput
}

/** 列配置项（显隐 / 顺序 / 固定） */
export interface TableColumnSetting {
  /** 列唯一键（vnode key / prop / columnKey / type / label 依次回退） */
  key: string
  /** 列显示名 */
  label: string
  /** 是否显示 */
  visible: boolean
  /** 固定位置 */
  fixed: TableColumnFixed
}
