<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElButton, ElButtonGroup, ElOption, ElSelect } from 'element-plus'
import type {
  CalendarCell,
  CalendarEffect,
  CalendarHoliday,
  CalendarHolidayMark,
  CalendarMonthInfo,
  HolidayType,
} from './types'

defineOptions({
  name: 'ElxCalendar',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 当前选中日期 */
    modelValue?: Date
    /** 可选日期范围 [开始, 结束]，范围外日期禁用且不可翻页超出 */
    range?: [Date, Date]
    /** 每周起始日，1 为周一、7 为周日 */
    firstDayOfWeek?: number
    /** 月份切换动画：slide 方向滑动 / fade 淡入淡出 / none 无动画 */
    effect?: CalendarEffect
    /** 单元格高度（px 数值或 CSS 长度），缺省 76px，移动端自动收窄 */
    cellHeight?: number | string
    /** 法定节假日数据，具体节日安排由调用方提供 */
    holidays?: CalendarHoliday[]
    /** 是否展示节假日标记，关闭后仍会把节日信息透传给 date-cell 插槽 */
    showHolidays?: boolean
  }>(),
  {
    modelValue: undefined,
    range: undefined,
    firstDayOfWeek: 1,
    effect: 'slide',
    cellHeight: undefined,
    holidays: undefined,
    showHolidays: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: Date): void
  (e: 'change', value: Date): void
  (e: 'month-change', info: CalendarMonthInfo): void
}>()

defineSlots<{
  /** 自定义头部标题区域（右侧导航控件保留） */
  header?(props: { year: number; month: number; title: string }): any
  /** 自定义单元格内容，渲染在日期数下方；未提供时默认展示法定节假日名称 */
  'date-cell'?(props: CalendarCell): any
}>()

/* ---------- 日期工具 ---------- */

function stripTime(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

/** 月份序号，用于比较先后与计算方向 */
function monthKey(year: number, month: number) {
  return year * 12 + month
}

/** 'YYYY-MM-DD' 形式的日期主键，用于节假日查表 */
function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

const NO_HOLIDAY: CalendarHolidayMark = {
  isHoliday: false,
  isMakeupWorkday: false,
  holidayName: undefined,
  holidayLabel: undefined,
}

/** 把用户传入的日期归一化为 'YYYY-MM-DD'，非法输入返回 null（视为无效条目） */
function normalizeHolidayKey(value: string | Date): string | null {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null
    return dateKey(value.getFullYear(), value.getMonth(), value.getDate())
  }
  if (typeof value !== 'string') return null
  const matched = value.trim().match(/^(\d{4})[-/.]?(\d{1,2})[-/.]?(\d{1,2})/)
  if (!matched) return null
  const year = Number(matched[1])
  const month = Number(matched[2]) - 1
  const day = Number(matched[3])
  const date = new Date(year, month, day)
  // 拒绝 2026-02-31 这类溢出写法
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return null
  }
  return dateKey(year, month, day)
}

const today = stripTime(new Date())

/* ---------- 选中日期与当前展示月份 ---------- */

const selected = ref(stripTime(props.modelValue ?? today))
const current = ref({
  year: selected.value.getFullYear(),
  month: selected.value.getMonth(),
})
/** 最近一次翻页方向：1 向后、-1 向前，驱动滑动动画方向 */
const direction = ref<1 | -1>(1)

/** 排序并归零后的 range，非法输入视为无范围 */
const sortedRange = computed<[Date, Date] | null>(() => {
  if (!props.range || props.range.length !== 2) return null
  const a = stripTime(props.range[0])
  const b = stripTime(props.range[1])
  return a.getTime() <= b.getTime() ? [a, b] : [b, a]
})

const minKey = computed(() =>
  sortedRange.value
    ? monthKey(sortedRange.value[0].getFullYear(), sortedRange.value[0].getMonth())
    : null,
)
const maxKey = computed(() =>
  sortedRange.value
    ? monthKey(sortedRange.value[1].getFullYear(), sortedRange.value[1].getMonth())
    : null,
)

function inRange(date: Date) {
  if (!sortedRange.value) return true
  const time = date.getTime()
  return time >= sortedRange.value[0].getTime() && time <= sortedRange.value[1].getTime()
}

/** 初始展示月份收敛到 range 内 */
watch(
  sortedRange,
  (range) => {
    if (!range) return
    const key = monthKey(current.value.year, current.value.month)
    const min = monthKey(range[0].getFullYear(), range[0].getMonth())
    const max = monthKey(range[1].getFullYear(), range[1].getMonth())
    if (key < min) setMonth(range[0].getFullYear(), range[0].getMonth())
    else if (key > max) setMonth(range[1].getFullYear(), range[1].getMonth())
  },
  { immediate: true },
)

watch(
  () => props.modelValue,
  (value) => {
    if (!value) return
    const date = stripTime(value)
    if (sameDay(date, selected.value)) return
    selected.value = date
    setMonth(date.getFullYear(), date.getMonth())
  },
)

/* ---------- 翻页 ---------- */

function setMonth(year: number, month: number) {
  const normalized = new Date(year, month, 1)
  let y = normalized.getFullYear()
  let m = normalized.getMonth()
  // range 边界收敛
  if (sortedRange.value) {
    const key = monthKey(y, m)
    const min = monthKey(sortedRange.value[0].getFullYear(), sortedRange.value[0].getMonth())
    const max = monthKey(sortedRange.value[1].getFullYear(), sortedRange.value[1].getMonth())
    if (key < min) {
      y = sortedRange.value[0].getFullYear()
      m = sortedRange.value[0].getMonth()
    } else if (key > max) {
      y = sortedRange.value[1].getFullYear()
      m = sortedRange.value[1].getMonth()
    }
  }
  const targetKey = monthKey(y, m)
  const currentKey = monthKey(current.value.year, current.value.month)
  if (targetKey === currentKey) return
  direction.value = targetKey > currentKey ? 1 : -1
  current.value = { year: y, month: m }
  emit('month-change', { year: y, month: m + 1, date: new Date(y, m, 1) })
}

function shiftMonth(offset: number) {
  setMonth(current.value.year, current.value.month + offset)
}

function shiftYear(offset: number) {
  setMonth(current.value.year + offset, current.value.month)
}

const currentKey = computed(() => monthKey(current.value.year, current.value.month))
const canPrevMonth = computed(() => minKey.value === null || currentKey.value > minKey.value)
const canNextMonth = computed(() => maxKey.value === null || currentKey.value < maxKey.value)
const canPrevYear = computed(() => minKey.value === null || currentKey.value - 12 >= minKey.value)
const canNextYear = computed(() => maxKey.value === null || currentKey.value + 12 <= maxKey.value)
const todayDisabled = computed(() => !inRange(today))

function onYearChange(value: number) {
  setMonth(Number(value), current.value.month)
}

function onMonthChange(value: number) {
  setMonth(current.value.year, Number(value) - 1)
}

/** 年份下拉候选：有 range 时限定在范围内，否则以当前年份为中心 ±10 年 */
const yearOptions = computed(() => {
  if (sortedRange.value) {
    const start = sortedRange.value[0].getFullYear()
    const end = sortedRange.value[1].getFullYear()
    return Array.from({ length: end - start + 1 }, (_, i) => start + i)
  }
  return Array.from({ length: 21 }, (_, i) => current.value.year - 10 + i)
})

/** 月份下拉候选：range 边界年份内裁剪可选月份 */
const monthOptions = computed(() => {
  const months = Array.from({ length: 12 }, (_, i) => i + 1)
  if (!sortedRange.value) return months
  const [start, end] = sortedRange.value
  return months.filter((m) => {
    if (current.value.year === start.getFullYear() && m < start.getMonth() + 1) return false
    if (current.value.year === end.getFullYear() && m > end.getMonth() + 1) return false
    return true
  })
})

/* ---------- 固定 6 行 42 格，高度恒定不随月份跳变 ---------- */

const firstDay = computed(() => Math.min(7, Math.max(1, Math.round(props.firstDayOfWeek))))

/** 节假日查表：同一日期多条时后传入的覆盖先前条目 */
const holidayMap = computed(() => {
  const map = new Map<string, { name?: string; type: HolidayType }>()
  for (const item of props.holidays ?? []) {
    if (!item) continue
    const key = normalizeHolidayKey(item.date)
    if (!key) continue
    map.set(key, {
      name: typeof item.name === 'string' && item.name ? item.name : undefined,
      type: item.type === 'workday' ? 'workday' : 'holiday',
    })
  }
  return map
})

function resolveHoliday(date: Date): CalendarHolidayMark {
  const info = holidayMap.value.get(dateKey(date.getFullYear(), date.getMonth(), date.getDate()))
  if (!info) return NO_HOLIDAY
  const isWorkday = info.type === 'workday'
  return {
    isHoliday: !isWorkday,
    isMakeupWorkday: isWorkday,
    holidayName: info.name,
    holidayLabel: info.name ?? (isWorkday ? '班' : '休'),
  }
}

const cells = computed<CalendarCell[]>(() => {
  const { year, month } = current.value
  const first = new Date(year, month, 1)
  const offset = (first.getDay() - firstDay.value + 7) % 7
  const start = new Date(year, month, 1 - offset)
  const key = monthKey(year, month)
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    const dateKeyStr = monthKey(date.getFullYear(), date.getMonth())
    const day = date.getDay()
    const holiday = resolveHoliday(date)
    return {
      date,
      day: date.getDate(),
      type: dateKeyStr < key ? 'prev-month' : dateKeyStr > key ? 'next-month' : 'current-month',
      isToday: sameDay(date, today),
      isSelected: sameDay(date, selected.value),
      isWeekend: day === 0 || day === 6,
      isRestDay: (day === 0 || day === 6 || holiday.isHoliday) && !holiday.isMakeupWorkday,
      isDisabled: !inRange(date),
      isInRange: inRange(date),
      ...holiday,
    }
  })
})

const weekdays = computed(() => {
  const names = ['日', '一', '二', '三', '四', '五', '六']
  return Array.from({ length: 7 }, (_, i) => {
    const index = (firstDay.value + i) % 7
    return { label: names[index], isWeekend: index === 0 || index === 6 }
  })
})

/* ---------- 选择与提交 ---------- */

function commitDate(date: Date) {
  if (!inRange(date) || sameDay(date, selected.value)) return
  selected.value = date
  emit('update:modelValue', date)
  emit('change', date)
  setMonth(date.getFullYear(), date.getMonth())
}

function selectDate(cell: CalendarCell) {
  if (cell.isDisabled) return
  commitDate(cell.date)
}

function goToday() {
  if (!inRange(today)) return
  commitDate(today)
  setMonth(today.getFullYear(), today.getMonth())
}

/* ---------- 键盘导航：方向键按天 / PageUp、PageDown 按月 ---------- */

function moveDays(offset: number) {
  const base = selected.value
  commitDate(new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset))
}

function moveMonths(offset: number) {
  const base = selected.value
  const target = new Date(base.getFullYear(), base.getMonth() + offset, 1)
  const daysInMonth = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  commitDate(
    new Date(target.getFullYear(), target.getMonth(), Math.min(base.getDate(), daysInMonth)),
  )
}

function onKeydown(event: KeyboardEvent) {
  // 头部下拉框内部的键盘操作不拦截
  if ((event.target as HTMLElement).closest('.el-select')) return
  const dayOffsets: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
  }
  if (event.key in dayOffsets) {
    event.preventDefault()
    moveDays(dayOffsets[event.key])
  } else if (event.key === 'PageUp' || event.key === 'PageDown') {
    event.preventDefault()
    moveMonths(event.key === 'PageUp' ? -1 : 1)
  }
}

/* ---------- 展示 ---------- */

const monthId = computed(() => `${current.value.year}-${current.value.month}`)
const title = computed(() => `${current.value.year} 年 ${current.value.month + 1} 月`)

const transitionName = computed(() => {
  if (props.effect === 'none') return ''
  if (props.effect === 'fade') return 'elx-calendar-fade'
  return direction.value > 0 ? 'elx-calendar-slide-next' : 'elx-calendar-slide-prev'
})

const cellHeightStyle = computed(() =>
  typeof props.cellHeight === 'number' ? `${props.cellHeight}px` : props.cellHeight,
)

/** 单元格日期旁的无障碍描述 */
function cellAriaLabel(cell: CalendarCell) {
  const base = `${cell.date.getFullYear()} 年 ${cell.date.getMonth() + 1} 月 ${cell.day} 日`
  if (!props.showHolidays) return base
  if (cell.isHoliday) return `${base}，法定节假日 ${cell.holidayLabel ?? ''} 休息`
  if (cell.isMakeupWorkday) return `${base}，调休上班`
  return base
}
</script>

<template>
  <div
    class="elx-calendar"
    tabindex="0"
    role="group"
    aria-label="日历"
    v-bind="$attrs"
    @keydown="onKeydown"
  >
    <div class="elx-calendar__header">
      <div class="elx-calendar__title">
        <slot name="header" :year="current.year" :month="current.month + 1" :title="title">
          <Transition name="elx-calendar-title" mode="out-in">
            <span :key="monthId" class="elx-calendar__title-text">{{ title }}</span>
          </Transition>
        </slot>
      </div>
      <div class="elx-calendar__controls">
        <ElSelect
          class="elx-calendar__year-select"
          :model-value="current.year"
          size="small"
          aria-label="选择年份"
          @update:model-value="onYearChange"
        >
          <ElOption v-for="y in yearOptions" :key="y" :label="`${y} 年`" :value="y" />
        </ElSelect>
        <ElSelect
          class="elx-calendar__month-select"
          :model-value="current.month + 1"
          size="small"
          aria-label="选择月份"
          @update:model-value="onMonthChange"
        >
          <ElOption v-for="m in monthOptions" :key="m" :label="`${m} 月`" :value="m" />
        </ElSelect>
        <ElButtonGroup size="small">
          <ElButton
            :disabled="!canPrevYear"
            title="上一年"
            aria-label="上一年"
            @click="shiftYear(-1)"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" />
            </svg>
          </ElButton>
          <ElButton
            :disabled="!canPrevMonth"
            title="上一月"
            aria-label="上一月"
            @click="shiftMonth(-1)"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </ElButton>
          <ElButton :disabled="todayDisabled" @click="goToday">今天</ElButton>
          <ElButton
            :disabled="!canNextMonth"
            title="下一月"
            aria-label="下一月"
            @click="shiftMonth(1)"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </ElButton>
          <ElButton
            :disabled="!canNextYear"
            title="下一年"
            aria-label="下一年"
            @click="shiftYear(1)"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M13 17l5-5-5-5M6 17l5-5-5-5" />
            </svg>
          </ElButton>
        </ElButtonGroup>
      </div>
    </div>

    <div class="elx-calendar__weekdays">
      <span
        v-for="(weekday, index) in weekdays"
        :key="index"
        class="elx-calendar__weekday"
        :class="{ 'is-weekend': weekday.isWeekend }"
      >
        {{ weekday.label }}
      </span>
    </div>

    <div
      class="elx-calendar__body"
      :style="cellHeightStyle ? { '--elx-calendar-cell-height': cellHeightStyle } : undefined"
    >
      <Transition :name="transitionName" mode="out-in">
        <div :key="monthId" class="elx-calendar__grid">
          <button
            v-for="cell in cells"
            :key="cell.date.getTime()"
            type="button"
            tabindex="-1"
            class="elx-calendar__cell"
            :class="{
              'is-prev': cell.type === 'prev-month',
              'is-next': cell.type === 'next-month',
              'is-today': cell.isToday,
              'is-selected': cell.isSelected,
              'is-weekend': cell.isWeekend,
              'is-holiday': showHolidays && cell.isHoliday,
              'is-workday-shift': showHolidays && cell.isMakeupWorkday,
              'is-disabled': cell.isDisabled,
            }"
            :disabled="cell.isDisabled"
            :aria-selected="cell.isSelected"
            :aria-label="cellAriaLabel(cell)"
            @click="selectDate(cell)"
          >
            <span class="elx-calendar__day">
              {{ cell.day }}
              <i v-if="cell.isToday" class="elx-calendar__today-dot" aria-hidden="true" />
            </span>
            <span class="elx-calendar__cell-body">
              <slot name="date-cell" v-bind="cell">
                <span
                  v-if="showHolidays && cell.holidayLabel"
                  class="elx-calendar__holiday"
                  :class="cell.isMakeupWorkday ? 'is-shift' : 'is-off'"
                >
                  {{ cell.holidayLabel }}
                </span>
              </slot>
            </span>
          </button>
        </div>
      </Transition>
    </div>
  </div>
</template>
