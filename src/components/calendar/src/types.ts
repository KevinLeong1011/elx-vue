/** 单元格所属月份类型 */
export type CalendarCellType = 'prev-month' | 'current-month' | 'next-month'

/** 法定节假日类型：休日为放假日，工作日为调休补班日 */
export type HolidayType = 'holiday' | 'workday'

/** 法定节假日数据项，具体节日安排由用户（或接口）提供 */
export interface CalendarHoliday {
  /** 日期，支持 'YYYY-MM-DD'（也接受 . / 分隔与紧凑写法）或 Date 对象 */
  date: string | Date
  /** 节日名称，如 '春节'、'中秋'；调休补班可缺省，缺省按类型显示「休」/「班」 */
  name?: string
  /** 类型，缺省 'holiday'（放假） */
  type?: HolidayType
}

/** 单元格上解析后的节假日标记 */
export interface CalendarHolidayMark {
  /** 是否为法定节假日放假日 */
  isHoliday: boolean
  /** 是否为调休补班日（通常是周末） */
  isMakeupWorkday: boolean
  /** 原始节日名称，未提供时为 undefined */
  holidayName?: string
  /** 用于展示的文案，无名称时回退为「休」/「班」 */
  holidayLabel?: string
}

/** 日历单元格数据，date-cell 插槽的作用域参数 */
export interface CalendarCell extends CalendarHolidayMark {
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
  /** 是否为自然周末（周六 / 周日），调休补班时仍为 true */
  isWeekend: boolean
  /** 是否为休息日：自然周末或法定放假，且未被调休补班占用 */
  isRestDay: boolean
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
