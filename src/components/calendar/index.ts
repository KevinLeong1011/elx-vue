import { withInstall } from '../../utils/with-install'
import Calendar from './src/calendar.vue'
import './src/calendar.scss'

export const ElxCalendar = withInstall(Calendar)
export default ElxCalendar

export type ElxCalendarInstance = InstanceType<typeof Calendar>
export type {
  CalendarCell,
  CalendarCellType,
  CalendarEffect,
  CalendarHoliday,
  CalendarHolidayMark,
  CalendarMonthInfo,
  HolidayType,
} from './src/types'
