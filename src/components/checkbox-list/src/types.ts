/** 多选值类型，与 ElCheckboxGroup 保持一致（不含 boolean） */
export type CheckboxListValue = string | number

/** 多选列表选项 */
export interface CheckboxListItem {
  /** 选项值，同时作为列表渲染的 key，需唯一 */
  value: CheckboxListValue
  /** 选项文字，缺省时展示 value */
  label?: string
  /** 是否禁用该选项 */
  disabled?: boolean
  [key: string]: any
}

/** sort-change 事件回调参数 */
export interface CheckboxListSortInfo {
  /** 拖拽前的索引 */
  oldIndex: number
  /** 拖拽后的索引 */
  newIndex: number
  /** 排序后的完整数据数组 */
  data: CheckboxListItem[]
}
