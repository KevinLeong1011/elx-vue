/** 单元格所属月份类型 */
export type CalendarCellType = 'prev-month' | 'current-month' | 'next-month'

/** 日历单元格数据，date-cell 插槽的作用域参数 */
export interface CalendarCell {
  /** 单元格对应的日期（时间部分已归零） */
  date: Date
  /** 日期数（1-31） */
  day: number
  /** 所属月份：上月补位 / 当月 / 下月补位 */
  type: CalendarCellType
  /** 是否为今天 */
  isToday: boolean
  /** 是否为当前选中日期 */
  isSelected: boolean
  /** 是否为周末（周六 / 周日） */
  isWeekend: boolean
  /** 是否禁用（range 之外的日期） */
  isDisabled: boolean
  /** 是否落在 range 范围内 */
  isInRange: boolean
}

/** 月份切换动画效果 */
export type CalendarEffect = 'slide' | 'fade' | 'none'

/** month-change 事件回调参数 */
export interface CalendarMonthInfo {
  /** 年份 */
  year: number
  /** 月份（1-12） */
  month: number
  /** 当月第一天的日期对象 */
  date: Date
}