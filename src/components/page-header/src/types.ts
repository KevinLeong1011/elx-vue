export interface PageHeaderTab {
  /** 选项卡显示文字 */
  label: string
  /** 选项卡唯一标识 */
  name: string
  /** 是否禁用 */
  disabled?: boolean
}

export interface PageHeaderTag {
  /** 标签文本 */
  text: string
  /** 标签类型，同 ElTag type */
  type?: '' | 'success' | 'info' | 'warning' | 'danger'
  /** 标签主题，同 ElTag effect */
  effect?: 'light' | 'dark' | 'plain'
}
