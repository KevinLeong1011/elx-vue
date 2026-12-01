/** 列定义（纯 JSON，可序列化，不含函数） */
export interface JsonColumn {
  /** 字段名（顶层 key，不支持嵌套路径） */
  prop: string
  /** 列标题，缺省时由 prop 人性化生成（fooBar -> Foo Bar） */
  label?: string
  /** 单元格类型，缺省时按首个非空值自动识别 */
  type?: 'text' | 'boolean' | 'number' | 'date'
  /** 列宽，透传 el-table-column */
  width?: string | number
  /** 最小列宽，透传 el-table-column */
  minWidth?: string | number
  /** type = 'date' 时的格式串，默认 YYYY-MM-DD HH:mm:ss */
  fmt?: string
}
