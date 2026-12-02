/** 选项值类型，作为选项唯一标识 */
export type ListValue = string | number

/** 下拉列表选项 */
export interface ListOption {
  /** 选项值，同时作为选项唯一标识，需唯一 */
  value: ListValue
  /** 选项文字，缺省时展示 value */
  label?: string
  /** 是否禁用该选项 */
  disabled?: boolean
  /** 允许携带任意扩展字段，供插槽自定义展示 */
  [key: string]: unknown
}
