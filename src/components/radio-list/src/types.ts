/** 单选值类型，与 ElRadioGroup 保持一致 */
export type RadioListValue = string | number | boolean

/** 单选列表选项 */
export interface RadioListItem {
  /** 选项值，同时作为列表渲染的 key，需唯一 */
  value: RadioListValue
  /** 选项文字，缺省时展示 value */
  label?: string
  /** 是否禁用该选项 */
  disabled?: boolean
  [key: string]: any
}

/** sort-change 事件回调参数 */
export interface RadioListSortInfo {
  /** 拖拽前的索引 */
  oldIndex: number
  /** 拖拽后的索引 */
  newIndex: number
  /** 排序后的完整数据数组 */
  data: RadioListItem[]
}
