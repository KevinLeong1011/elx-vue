/** Element Plus 内置主题色名 */
export type ProgressThemeColor = 'primary' | 'success' | 'warning' | 'danger' | 'info'

export interface ProgressStep {
  /** 步骤名称，显示在步骤段正上方 */
  label?: string
  /**
   * 此步占总轨道宽度的比例（0-100）。
   * 各步骤从左到右并排，之和 = 步骤覆盖范围。
   */
  percentage: number
  /**
   * 步骤颜色。
   * 支持 EP 主题名（primary/success/warning/danger/info）或任意 CSS 颜色值。
   * 不传时按索引依次循环主题色。
   */
  color?: ProgressThemeColor | string
  /** 是否叠加斜条纹流动动画，表示该步骤正在执行 */
  animated?: boolean
}
