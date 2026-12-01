/** 向导步骤 */
export interface WizardStep {
  /** 步骤标题，直接展示在步骤矩形区域内 */
  title: string
  /** 补充说明，展示在标题后的小字 */
  description?: string
  /** 是否禁用该步骤：不可点击跳转，上一步/下一步会自动跳过 */
  disabled?: boolean
}
