<script setup lang="ts">
import { ref } from 'vue'
import { ElRadioButton, ElRadioGroup, ElSwitch, ElTag } from 'element-plus'
import type { CalendarEffect, CalendarHoliday, CalendarMonthInfo } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

/* ---------- 日期工具 ---------- */

function addDays(base: Date, offset: number) {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset)
}

function dateKey(date: Date) {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

function formatDate(date: Date) {
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`
}

const today = new Date()

/* ---------- 基础用法 ---------- */

const date = ref(new Date())
const shownMonth = ref(`${today.getFullYear()} 年 ${today.getMonth() + 1} 月`)

function onMonthChange(info: CalendarMonthInfo) {
  shownMonth.value = `${info.year} 年 ${info.month} 月`
}

/* ---------- 切换动画 ---------- */

const effect = ref<CalendarEffect>('slide')
const effectDate = ref(new Date())

function onEffectChange(value: string | number | boolean | undefined) {
  effect.value = value as CalendarEffect
}

/* ---------- 自定义单元格内容 ---------- */

type EventType = 'primary' | 'success' | 'warning' | 'danger' | 'info'

interface CalendarEvent {
  label: string
  type: EventType
}

const eventSeed: Array<[number, CalendarEvent]> = [
  [-3, { label: '迭代复盘', type: 'info' }],
  [0, { label: '产品评审', type: 'primary' }],
  [0, { label: '部门周会', type: 'info' }],
  [2, { label: '发布窗口', type: 'success' }],
  [5, { label: '团队团建', type: 'warning' }],
  [8, { label: '版本规划', type: 'primary' }],
  [12, { label: '客户拜访', type: 'danger' }],
]

const events: Record<string, CalendarEvent[]> = {}
for (const [offset, event] of eventSeed) {
  const key = dateKey(addDays(today, offset))
  if (!events[key]) events[key] = []
  events[key].push(event)
}

/** 固定日期的日程，供与法定节假日共存的示例使用 */
const fixedEventSeed: Array<[Date, CalendarEvent]> = [
  [new Date(2026, 9, 1), { label: '假期值班', type: 'danger' }],
  [new Date(2026, 9, 8), { label: '节后复盘', type: 'info' }],
]

for (const [day, event] of fixedEventSeed) {
  const key = dateKey(day)
  if (!events[key]) events[key] = []
  events[key].push(event)
}

const eventDate = ref(new Date())

const eventTypeMeta: Record<EventType, { label: string; color: string }> = {
  primary: { label: '评审 / 规划', color: 'var(--el-color-primary)' },
  success: { label: '发布', color: 'var(--el-color-success)' },
  warning: { label: '活动', color: 'var(--el-color-warning)' },
  danger: { label: '外出', color: 'var(--el-color-danger)' },
  info: { label: '例会', color: 'var(--el-color-info)' },
}

function eventsOf(date: Date) {
  return events[dateKey(date)] ?? []
}

/* ---------- 周起始日 ---------- */

const firstDay = ref(1)
const weekDate = ref(new Date())

function onFirstDayChange(value: string | number | boolean | undefined) {
  firstDay.value = Number(value)
}

/* ---------- 日期范围 ---------- */

const rangeStart = addDays(today, -10)
const rangeEnd = addDays(today, 25)
const range: [Date, Date] = [rangeStart, rangeEnd]
const rangeDate = ref(new Date())

/* ---------- 自定义头部 + 紧凑高度 ---------- */

const compactDate = ref(new Date())

function countMonthEvents(year: number, month: number) {
  return Object.keys(events).filter((key) => {
    const [y, m] = key.split('-').map(Number)
    return y === year && m === month
  }).length
}

/* ---------- 法定节假日 ---------- */

/**
 * 示例数据：组件只定义结构，具体放假 / 补班安排由调用方提供
 * （通常是后端下发的国务院放假安排表），type 缺省为 holiday，
 * 'workday' 表示周末调休上班。
 */
const sampleHolidays: CalendarHoliday[] = [
  { date: '2026-01-01', name: '元旦' },
  { date: '2026-02-15', name: '除夕' },
  { date: '2026-02-16', name: '春节' },
  { date: '2026-02-17', name: '春节' },
  { date: '2026-02-18', name: '春节' },
  { date: '2026-02-19', name: '春节' },
  { date: '2026-02-20', name: '春节' },
  { date: '2026-02-21', name: '春节' },
  { date: '2026-02-14', type: 'workday' },
  { date: '2026-02-28', type: 'workday' },
  { date: '2026-04-04', name: '清明' },
  { date: '2026-04-05', name: '清明' },
  { date: '2026-04-06', name: '清明' },
  { date: '2026-05-01', name: '劳动节' },
  { date: '2026-05-02' },
  { date: '2026-05-03' },
  { date: '2026-05-04' },
  { date: '2026-05-05' },
  { date: '2026-04-26', type: 'workday' },
  { date: '2026-05-09', type: 'workday' },
  { date: '2026-06-19', name: '端午' },
  { date: '2026-06-20' },
  { date: '2026-06-21' },
  { date: '2026-09-25', name: '中秋' },
  { date: '2026-10-01', name: '国庆节' },
  { date: '2026-10-02' },
  { date: '2026-10-03' },
  { date: '2026-10-04' },
  { date: '2026-10-05' },
  { date: '2026-10-06' },
  { date: '2026-10-07' },
  { date: '2026-10-10', type: 'workday' },
  { date: '2027-01-01', name: '元旦' },
]

/** 默认定位到国庆所在月份，便于直接看到效果 */
const holidayDate = ref(new Date(2026, 9, 1))
const showHolidays = ref(true)

/** 与自定义日程共用的演示日期，定位到国庆月以同时展示两类标记 */
const mixDate = ref(new Date(2026, 9, 1))

/* ---------- 示例源码 ---------- */

const basicCode = `<template>
  <p>当前选择：{{ formatDate(date) }}，展示月份：{{ shownMonth }}</p>
  <ElxCalendar v-model="date" @month-change="onMonthChange" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CalendarMonthInfo } from 'elx-vue'

const date = ref(new Date())
const shownMonth = ref('')

function onMonthChange(info: CalendarMonthInfo) {
  shownMonth.value = \`\${info.year} 年 \${info.month} 月\`
}

function formatDate(d: Date) {
  return \`\${d.getFullYear()} 年 \${d.getMonth() + 1} 月 \${d.getDate()} 日\`
}
<\/script>`

const effectCode = `<template>
  <ElRadioGroup v-model="effect">
    <ElRadioButton value="slide">方向滑动</ElRadioButton>
    <ElRadioButton value="fade">淡入淡出</ElRadioButton>
    <ElRadioButton value="none">无动画</ElRadioButton>
  </ElRadioGroup>

  <ElxCalendar v-model="date" :effect="effect" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CalendarEffect } from 'elx-vue'

const effect = ref<CalendarEffect>('slide')
const date = ref(new Date())
<\/script>`

const cellCode = `<template>
  <ElxCalendar v-model="date" :cell-height="84">
    <template #date-cell="{ date, isToday }">
      <div
        v-for="event in eventsOf(date)"
        :key="event.label"
        class="schedule-item"
        :style="{ '--dot-color': eventTypeMeta[event.type].color }"
      >
        {{ event.label }}
      </div>
    </template>
  </ElxCalendar>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const date = ref(new Date())

// key 为 YYYY-MM-DD，value 为当日日程数组
const events: Record<string, { label: string; type: string }[]> = {
  // ...
}

function eventsOf(d: Date) {
  const key = \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, '0')}-\${String(d.getDate()).padStart(2, '0')}\`
  return events[key] ?? []
}
<\/script>

<style>
.schedule-item {
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}
.schedule-item::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--dot-color);
}
</style>`

const weekCode = `<template>
  <ElRadioGroup v-model="firstDay">
    <ElRadioButton :value="1">周一开始</ElRadioButton>
    <ElRadioButton :value="7">周日开始</ElRadioButton>
  </ElRadioGroup>

  <ElxCalendar v-model="date" :first-day-of-week="firstDay" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const firstDay = ref(1)
const date = ref(new Date())
<\/script>`

const rangeCode = `<template>
  <ElxCalendar v-model="date" :range="[rangeStart, rangeEnd]" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const today = new Date()
const rangeStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 10)
const rangeEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 25)
const date = ref(new Date())
<\/script>`

const headerCode = `<template>
  <ElxCalendar v-model="date" :cell-height="56">
    <template #header="{ year, month }">
      <span class="my-title">{{ year }} 年 {{ month }} 月</span>
      <ElTag size="small" type="primary" effect="light" round>
        {{ countMonthEvents(year, month) }} 项日程
      </ElTag>
    </template>
  </ElxCalendar>
</template>`

const holidayCode = `<template>
  <ElxCalendar v-model="date" :holidays="holidays" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CalendarHoliday } from 'elx-vue'

// 示例结构，真实数据请接入节假日接口
const holidays: CalendarHoliday[] = [
  { date: '2026-10-01', name: '国庆节' },
  { date: '2026-10-02' },
  { date: '2026-10-10', type: 'workday' },
]

const date = ref(new Date(2026, 9, 1))
<\/script>`

const mixCode = `<template>
  <ElxCalendar v-model="date" :holidays="holidays" :cell-height="84">
    <template #date-cell="cell">
      <span
        v-if="cell.holidayLabel"
        class="elx-calendar__holiday"
        :class="cell.isMakeupWorkday ? 'is-shift' : 'is-off'"
      >
        {{ cell.holidayLabel }}
      </span>
      <span v-for="event in eventsOf(cell.date)" :key="event.label" class="schedule-item">
        {{ event.label }}
      </span>
    </template>
  </ElxCalendar>
</template>`

/* ---------- API 表 ---------- */

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '220px' },
  { key: 'default', label: '默认值', code: true, width: '150px' },
]

const attrRows = [
  { name: 'model-value / v-model', desc: '当前选中日期', type: 'Date', default: '今天' },
  {
    name: 'range',
    desc: '可选日期范围，范围外日期禁用，翻页与年/月下拉收敛到范围内',
    type: '[Date, Date]',
    default: '—',
  },
  {
    name: 'first-day-of-week',
    desc: '每周起始日，1 为周一、7 为周日',
    type: 'number',
    default: '1',
  },
  {
    name: 'effect',
    desc: '月份切换动画，slide 按翻页方向滑动',
    type: "'slide' | 'fade' | 'none'",
    default: "'slide'",
  },
  {
    name: 'cell-height',
    desc: '单元格高度，主区域总高度恒为其 6 倍',
    type: 'number / string',
    default: '76px（移动端 60px）',
  },
  {
    name: 'holidays',
    desc: '法定节假日数据，具体节日安排由调用方提供',
    type: 'CalendarHoliday[]',
    default: '—',
  },
  {
    name: 'show-holidays',
    desc: '是否展示内置节假日标记，关闭后仍可通过 date-cell 插槽自行渲染',
    type: 'boolean',
    default: 'true',
  },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  {
    name: 'change',
    desc: '选中日期变化时触发（点击单元格、键盘导航、回到今天）',
    params: '(value: Date)',
  },
  {
    name: 'month-change',
    desc: '展示月份变化时触发（翻页、年/月下拉、选中跨月日期）',
    params: '(info: { year, month, date })',
  },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '作用域参数', code: true },
]

const slotRows = [
  {
    name: 'header',
    desc: '自定义头部标题区域，右侧导航控件保留',
    params: '{ year: number, month: number, title: string }',
  },
  {
    name: 'date-cell',
    desc: '自定义单元格内容，渲染在日期数下方；缺省内容展示节假日名称，提供插槽后需自行输出 cell.holidayLabel',
    params: 'CalendarCell',
  },
]

const holidayColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '120px' },
]

const holidayRows = [
  {
    name: 'date',
    desc: '节日日期，支持「2026-10-01」字符串（也接受 . / 分隔与紧凑写法）或 Date 对象，非法条目自动忽略',
    type: 'string / Date',
    default: '—',
  },
  { name: 'name', desc: '节日名称，缺省按类型显示「休」/「班」', type: 'string', default: '—' },
  {
    name: 'type',
    desc: "'holiday' 法定放假、'workday' 调休补班（周末上班）",
    type: "'holiday' | 'workday'",
    default: "'holiday'",
  },
]

const cellColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true },
]

const cellRows = [
  { name: 'date', desc: '单元格对应日期（时间部分已归零）', type: 'Date' },
  { name: 'day', desc: '日期数（1-31）', type: 'number' },
  {
    name: 'type',
    desc: '所属月份：上月补位 / 当月 / 下月补位',
    type: "'prev-month' | 'current-month' | 'next-month'",
  },
  { name: 'isToday', desc: '是否为今天', type: 'boolean' },
  { name: 'isSelected', desc: '是否为当前选中日期', type: 'boolean' },
  {
    name: 'isWeekend',
    desc: '是否为自然周末（周六 / 周日），调休补班日仍为 true',
    type: 'boolean',
  },
  {
    name: 'isRestDay',
    desc: '是否为休息日：自然周末或法定放假，且未被调休补班占用',
    type: 'boolean',
  },
  { name: 'isHoliday', desc: '是否为法定节假日放假日', type: 'boolean' },
  { name: 'isMakeupWorkday', desc: '是否为调休补班日', type: 'boolean' },
  { name: 'holidayName', desc: '原始节日名称，未提供 name 时为 undefined', type: 'string' },
  { name: 'holidayLabel', desc: '展示文案，无名称时回退为「休」/「班」', type: 'string' },
  { name: 'isDisabled', desc: '是否禁用（range 之外）', type: 'boolean' },
  { name: 'isInRange', desc: '是否落在 range 范围内', type: 'boolean' },
]
</script>

<template>
  <div>
    <h1>Calendar 日历</h1>
    <p class="docs-lead">
      替代原版 ElCalendar：主区域固定渲染 6 行 42 格，高度恒定，切换月份不再因周行数变化而跳变；
      翻页自带方向感知的滑动过渡，头部标题同步轻滑动。保留
      <code>v-model</code>、<code>range</code>、 周起始日与 <code>date-cell</code> /
      <code>header</code> 插槽等核心用法，
      并新增年/月快速跳转、回到今天、键盘导航（方向键按天、PageUp / PageDown
      按月）与法定节假日标记。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="通过 <code>v-model</code> 绑定选中日期。点击左右箭头翻页试试——无论目标月份是 4 周、5 周还是 6 周，主区域高度始终不变，内容按翻页方向平滑滑动；<code>month-change</code> 事件输出当前展示月份。"
      :code="basicCode"
    >
      <p class="demo-calendar__meta">
        当前选择：<strong>{{ formatDate(date) }}</strong>
        <ElTag size="small" effect="plain" round>展示 {{ shownMonth }}</ElTag>
      </p>
      <ElxCalendar v-model="date" @month-change="onMonthChange" />
    </DemoBlock>

    <h2>切换动画</h2>
    <DemoBlock
      title="切换动画"
      description="<code>effect</code> 控制月份切换动画：<code>slide</code>（默认）按翻页方向左右滑动、<code>fade</code> 淡入淡出、<code>none</code> 直接切换。动画遵循系统「减弱动态效果」设置。"
      :code="effectCode"
    >
      <div class="demo-row">
        <ElRadioGroup :model-value="effect" @change="onEffectChange">
          <ElRadioButton value="slide">方向滑动</ElRadioButton>
          <ElRadioButton value="fade">淡入淡出</ElRadioButton>
          <ElRadioButton value="none">无动画</ElRadioButton>
        </ElRadioGroup>
      </div>
      <ElxCalendar v-model="effectDate" :effect="effect" />
    </DemoBlock>

    <h2>自定义单元格内容</h2>
    <DemoBlock
      title="自定义单元格内容"
      description="<code>date-cell</code> 插槽在日期数下方渲染自定义内容，作用域参数携带 <code>date</code>、<code>isToday</code>、<code>isSelected</code> 等完整单元格状态；配合 <code>cell-height</code> 调整单元格高度容纳日程条目。"
      :code="cellCode"
    >
      <ElxCalendar v-model="eventDate" :cell-height="84">
        <template #date-cell="cell">
          <span
            v-for="event in eventsOf(cell.date)"
            :key="event.label"
            class="demo-calendar__event"
            :style="{ '--dot-color': eventTypeMeta[event.type].color }"
          >
            {{ event.label }}
          </span>
        </template>
      </ElxCalendar>
      <div class="demo-calendar__legend">
        <span
          v-for="(meta, type) in eventTypeMeta"
          :key="type"
          class="demo-calendar__event"
          :style="{ '--dot-color': meta.color }"
        >
          {{ meta.label }}
        </span>
      </div>
    </DemoBlock>

    <h2>法定节假日</h2>
    <DemoBlock
      title="法定节假日"
      description='<code>holidays</code> 接收调用方提供的节日数据（结构见下方 CalendarHoliday），组件内部按日期查表渲染：放假日的日期数转为红色并展示节日名（无名称时显示「休」），<code>type="workday"</code> 的调休补班日则显示蓝色「班」并按工作日配色。下例为 2026 年示例数据，已定位到国庆月份，注意 10/10（周六）为补班。'
      :code="holidayCode"
    >
      <div class="demo-row">
        <span class="demo-calendar__switch">
          展示节假日标记
          <ElSwitch v-model="showHolidays" />
        </span>
        <span class="demo-calendar__legend">
          <span class="elx-calendar__holiday is-off">休</span>
          <span class="elx-calendar__holiday is-shift">班</span>
        </span>
      </div>
      <ElxCalendar v-model="holidayDate" :holidays="sampleHolidays" :show-holidays="showHolidays" />
    </DemoBlock>

    <h2>节假日与自定义日程共存</h2>
    <DemoBlock
      title="节假日与自定义日程共存"
      description="提供 <code>date-cell</code> 插槽后会接管单元格默认内容，节假日信息仍通过作用域参数 <code>isHoliday</code>、<code>isMakeupWorkday</code>、<code>holidayLabel</code> 透传，可按下例自行拼到日程上方（直接复用 <code>elx-calendar__holiday</code> 样式类）。"
      :code="mixCode"
    >
      <ElxCalendar v-model="mixDate" :holidays="sampleHolidays" :cell-height="84">
        <template #date-cell="cell">
          <span
            v-if="cell.holidayLabel"
            class="elx-calendar__holiday"
            :class="cell.isMakeupWorkday ? 'is-shift' : 'is-off'"
          >
            {{ cell.holidayLabel }}
          </span>
          <span
            v-for="event in eventsOf(cell.date)"
            :key="event.label"
            class="demo-calendar__event"
            :style="{ '--dot-color': eventTypeMeta[event.type].color }"
          >
            {{ event.label }}
          </span>
        </template>
      </ElxCalendar>
    </DemoBlock>

    <h2>周起始日</h2>
    <DemoBlock
      title="周起始日"
      description="<code>first-day-of-week</code> 设置每周第一天，<code>1</code> 为周一（默认）、<code>7</code> 为周日，星期栏与补位日期随之重排，周末列高亮同步移动。"
      :code="weekCode"
    >
      <div class="demo-row">
        <ElRadioGroup :model-value="firstDay" @change="onFirstDayChange">
          <ElRadioButton :value="1">周一开始</ElRadioButton>
          <ElRadioButton :value="7">周日开始</ElRadioButton>
        </ElRadioGroup>
      </div>
      <ElxCalendar v-model="weekDate" :first-day-of-week="firstDay" />
    </DemoBlock>

    <h2>日期范围</h2>
    <DemoBlock
      title="日期范围"
      description="<code>range</code> 限定可选区间：范围外日期置灰禁用，翻页按钮与年/月下拉自动收敛到边界，「今天」按钮在范围外时同样禁用。下例范围为今天前 10 天至后 25 天。"
      :code="rangeCode"
    >
      <p class="demo-calendar__meta">
        可选范围：<strong>{{ formatDate(rangeStart) }}</strong> 至
        <strong>{{ formatDate(rangeEnd) }}</strong>
      </p>
      <ElxCalendar v-model="rangeDate" :range="range" />
    </DemoBlock>

    <h2>自定义头部与紧凑高度</h2>
    <DemoBlock
      title="自定义头部与紧凑高度"
      description='<code>header</code> 插槽替换头部标题区域（右侧导航控件保留），作用域参数提供 <code>year</code>、<code>month</code>、<code>title</code>；<code>cell-height="56"</code> 收窄为紧凑日历，适合侧栏等窄空间。'
      :code="headerCode"
    >
      <ElxCalendar v-model="compactDate" :cell-height="56">
        <template #header="{ year, month }">
          <span class="demo-calendar__custom-title">{{ year }} 年 {{ month }} 月</span>
          <ElTag size="small" type="primary" effect="light" round>
            {{ countMonthEvents(year, month) }} 项日程
          </ElTag>
        </template>
      </ElxCalendar>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />

    <h3>Events</h3>
    <ApiTable :columns="eventColumns" :rows="eventRows" />

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />

    <h3>CalendarHoliday</h3>
    <ApiTable :columns="holidayColumns" :rows="holidayRows" />

    <h3>CalendarCell</h3>
    <ApiTable :columns="cellColumns" :rows="cellRows" />
  </div>
</template>

<style scoped>
.demo-calendar__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0 0 12px;
  font-size: 14px;
  color: var(--el-text-color-regular);
}

.demo-calendar__event {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  line-height: 1.6;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.demo-calendar__event::before {
  content: '';
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--dot-color);
}

.demo-calendar__legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin-top: 12px;
}

.demo-calendar__custom-title {
  margin-right: 8px;
  font-size: 16px;
  font-weight: 600;
}

.demo-calendar__switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--el-text-color-regular);
}
</style>
