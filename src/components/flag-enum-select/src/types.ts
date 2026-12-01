/** 标志枚举选项 */
export interface FlagEnumOption {
  /** 选项值，必须是 2 的幂（1, 2, 4, 8, 16...）；includeZero 时允许为 0 */
  value: number
  /** 选项文字 */
  label: string
  /** 是否禁用该选项 */
  disabled?: boolean
  /** 选项说明，供调用方渲染提示用 */
  description?: string
  /** 选项颜色，供调用方渲染标签用 */
  color?: string
}
