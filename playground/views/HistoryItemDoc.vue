<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { HistoryItemLine, HistoryItemPlacement, HistoryItemType } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

/* ---------- 内联 SVG 图标（项目未依赖图标库，一律内联） ---------- */

function svgIcon(children: ReturnType<typeof h>[]) {
  return () =>
    h(
      'svg',
      {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': 2,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      children,
    )
}

const CheckIcon = svgIcon([h('path', { d: 'M20 6 9 17l-5-5' })])
const ClockIcon = svgIcon([h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'M12 7v5l3 3' })])
const RocketIcon = svgIcon([
  h('path', {
    d: 'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z',
  }),
  h('path', {
    d: 'm12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z',
  }),
  h('path', { d: 'M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0' }),
  h('path', { d: 'M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5' }),
])

/** 生成内联 SVG 头像，避免示例依赖外部图片资源 */
function avatar(text: string, from: string, to: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><text x="40" y="53" font-size="34" font-family="sans-serif" fill="#fff" text-anchor="middle">${text}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/* ---------- 基础用法：发布历史 ---------- */

const releases: { version: string; date: string; type: HistoryItemType; desc: string }[] = [
  {
    version: 'v0.4.2',
    date: '2026-11-28 20:00',
    type: 'success',
    desc: '新增 ElxHistoryItem 历史记录项；修复分页末页删空时页码回收问题。',
  },
  {
    version: 'v0.4.1',
    date: '2026-11-21 20:00',
    type: 'primary',
    desc: 'ElxInplace 新增翻转切换动画与异步提交校验钩子。',
  },
  {
    version: 'v0.4.0',
    date: '2026-11-14 20:00',
    type: 'primary',
    desc: 'ElxCalendar 替代原版日历：固定 6 行网格，切换月份不再跳变。',
  },
  {
    version: 'v0.3.9',
    date: '2026-11-07 20:00',
    type: 'info',
    desc: '构建流水线升级 Vite 7，类型声明自动注入入口产物。',
  },
]

/* ---------- 节点类型展示 ---------- */

const typeShowcase: { type: HistoryItemType; label: string; desc: string }[] = [
  { type: 'primary', label: '常规记录', desc: '默认语义色，承载普通流水' },
  { type: 'success', label: '成功事件', desc: '发布完成、审核通过等正向结果' },
  { type: 'warning', label: '警告事件', desc: '配置变更、容量预警等需关注项' },
  { type: 'danger', label: '危险事件', desc: '登录异常、服务中断等告警' },
  { type: 'info', label: '信息事件', desc: '归档、备份等中性通知' },
]

/* ---------- 样式演练场：所有控件即时生效 ---------- */

const labType = ref<HistoryItemType>('primary')
const labColor = ref('')
const labHollow = ref(false)
const labLarge = ref(false)
const labLine = ref<HistoryItemLine>('solid')
const labPlacement = ref<HistoryItemPlacement>('bottom')
const labHideTs = ref(false)

function onResetLab() {
  labType.value = 'primary'
  labColor.value = ''
  labHollow.value = false
  labLarge.value = false
  labLine.value = 'solid'
  labPlacement.value = 'bottom'
  labHideTs.value = false
  ElMessage.info('已恢复默认样式')
}

/* ---------- 自定义节点：审批流 ---------- */

const approvals = [
  {
    step: 1,
    title: '提交申请',
    who: '林晚晴',
    detail: '发起组件库 v0.4.2 发布审批',
    time: '2026-11-28 09:12',
    from: '#409eff',
    to: '#2563c9',
  },
  {
    step: 2,
    title: '部门评审',
    who: '沈亦舟',
    detail: '评审通过，附带两条回归建议',
    time: '2026-11-28 14:30',
    from: '#67c23a',
    to: '#3f9d1f',
  },
  {
    step: 3,
    title: '归档完成',
    who: '系统',
    detail: '审批单已归档至知识库',
    time: '2026-11-28 16:05',
    from: '#7c5cff',
    to: '#4b2fd6',
  },
]

/* ---------- 交互示例：操作日志 ---------- */

interface LogRecord {
  id: number
  action: string
  detail: string
  type: HistoryItemType
  time: string
}

const seedLogs: LogRecord[] = [
  {
    id: 1,
    action: '部署发布',
    detail: 'v0.4.2 已推送至生产环境，耗时 42s',
    type: 'success',
    time: '2026-11-29 10:24:36',
  },
  {
    id: 2,
    action: '配置变更',
    detail: '分页默认 pageSize 由 10 调整为 20',
    type: 'warning',
    time: '2026-11-29 09:58:12',
  },
  {
    id: 3,
    action: '登录异常',
    detail: '检测到异地登录尝试，已自动拦截',
    type: 'danger',
    time: '2026-11-29 08:41:07',
  },
  {
    id: 4,
    action: '创建组件',
    detail: '新建 ElxHistoryItem 组件目录与文档页',
    type: 'primary',
    time: '2026-11-28 21:15:44',
  },
  {
    id: 5,
    action: '数据备份',
    detail: '每日增量备份完成，共 128MB',
    type: 'info',
    time: '2026-11-28 03:00:00',
  },
]

const logs = ref<LogRecord[]>(seedLogs.map((l) => ({ ...l })))
const filterType = ref<'all' | HistoryItemType>('all')
let nextLogId = 100

const visibleLogs = computed(() =>
  filterType.value === 'all' ? logs.value : logs.value.filter((l) => l.type === filterType.value),
)

const logActionPool: { action: string; detail: string; type: HistoryItemType }[] = [
  { action: '部署发布', detail: '热修复补丁已推送至生产环境', type: 'success' },
  { action: '配置变更', detail: '暗色模式对比度阈值上调至 4.5', type: 'warning' },
  { action: '安全告警', detail: '接口触发限流，来源 IP 已加入观察名单', type: 'danger' },
  { action: '创建组件', detail: '新增组件骨架与类型声明文件', type: 'primary' },
  { action: '数据备份', detail: '手动触发全量备份，任务已入队', type: 'info' },
]

function formatNow(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function onAddLog() {
  const picked = logActionPool[Math.floor(Math.random() * logActionPool.length)]
  logs.value.unshift({ id: nextLogId++, ...picked, time: formatNow() })
  ElMessage.success(`已写入「${picked.action}」记录`)
}

function onRemoveLog(log: LogRecord) {
  logs.value = logs.value.filter((l) => l.id !== log.id)
  ElMessage.success(`已删除「${log.action}」记录`)
}

function onClearLogs() {
  logs.value = []
  ElMessage.warning('日志已清空')
}

function onRestoreLogs() {
  logs.value = seedLogs.map((l) => ({ ...l }))
  filterType.value = 'all'
  ElMessage.info('已恢复示例数据')
}

const filterOptions: { value: 'all' | HistoryItemType; label: string }[] = [
  { value: 'all', label: '全部类型' },
  { value: 'primary', label: '常规记录' },
  { value: 'success', label: '成功事件' },
  { value: 'warning', label: '警告事件' },
  { value: 'danger', label: '危险事件' },
  { value: 'info', label: '信息事件' },
]

/* ---------- 示例源码 ---------- */

const basicCode = `<template>
  <ElxHistoryItem
    v-for="r in releases"
    :key="r.version"
    :type="r.type"
    :timestamp="r.date"
  >
    <strong>{{ r.version }}</strong> — {{ r.desc }}
  </ElxHistoryItem>
</template>

<script setup lang="ts">
const releases = [
  { version: 'v0.4.2', date: '2026-11-28 20:00', type: 'success', desc: '新增 ElxHistoryItem…' },
  // ...
]
<\/script>`

const typesCode = `<template>
  <ElxHistoryItem type="success" timestamp="2026-11-29 10:24">发布完成</ElxHistoryItem>
  <ElxHistoryItem type="warning" timestamp="2026-11-29 09:58">配置变更</ElxHistoryItem>
  <ElxHistoryItem type="danger" timestamp="2026-11-29 08:41">登录异常</ElxHistoryItem>
  <!-- hollow 空心节点 / size="large" 大节点 / color 自定义颜色 -->
  <ElxHistoryItem hollow type="primary">空心节点</ElxHistoryItem>
  <ElxHistoryItem size="large" type="success">大节点</ElxHistoryItem>
  <ElxHistoryItem color="#7c5cff">自定义颜色（优先于 type）</ElxHistoryItem>
</template>`

const labCode = `<template>
  <ElxHistoryItem
    :type="labType"
    :color="labColor"
    :hollow="labHollow"
    :size="labLarge ? 'large' : 'normal'"
    :line="labLine"
    :placement="labPlacement"
    :hide-timestamp="labHideTs"
    timestamp="2026-11-29 10:24:36"
  >
    部署流水线 #1024 已完成
  </ElxHistoryItem>
</template>`

const iconCode = `<template>
  <ElxHistoryItem :icon="RocketIcon" type="primary" timestamp="10:24:36">
    部署启动
  </ElxHistoryItem>
  <ElxHistoryItem :icon="ClockIcon" type="warning" timestamp="10:25:02">
    构建排队中
  </ElxHistoryItem>
  <ElxHistoryItem :icon="CheckIcon" type="success" timestamp="10:26:41">
    审核通过
  </ElxHistoryItem>
</template>

<script setup lang="ts">
import { Check, Clock, Promotion } from '@element-plus/icons-vue'
// icon 接收任意组件，节点自动放大并以底色遮住连接线
<\/script>`

const customCode = `<template>
  <ElxHistoryItem v-for="a in approvals" :key="a.step" :timestamp="a.time">
    <template #dot>
      <!-- 步骤序号徽标 -->
      <span class="step-badge">{{ a.step }}</span>
      <!-- 或放置头像：<ElAvatar :size="24" :src="a.avatar" /> -->
    </template>
    <strong>{{ a.title }}</strong> · {{ a.who }}
    <div>{{ a.detail }}</div>
  </ElxHistoryItem>
</template>`

const timestampCode = `<template>
  <!-- placement="top" 时间戳置于内容上方 -->
  <ElxHistoryItem placement="top" timestamp="2026-11-29 10:24:36">
    部署流水线 #1024 已完成
  </ElxHistoryItem>
  <!-- timestamp 插槽自定义时间戳内容 -->
  <ElxHistoryItem>
    <template #timestamp>
      <ElTag size="small" round effect="plain">3 分钟前</ElTag>
    </template>
    新版本灰度放量至 20%
  </ElxHistoryItem>
  <!-- hide-timestamp 隐藏时间戳 -->
  <ElxHistoryItem hide-timestamp>仅保留内容的记录</ElxHistoryItem>
</template>`

const logCode = `<template>
  <ElSelect v-model="filterType" style="width: 160px">
    <ElOption v-for="o in filterOptions" :key="o.value" :label="o.label" :value="o.value" />
  </ElSelect>
  <ElButton type="primary" @click="onAddLog">新增记录</ElButton>
  <ElxConfirmButton type="danger" plain title="确定清空全部日志？" @confirm="onClearLogs">
    清空日志
  </ElxConfirmButton>

  <ElxHistoryItem
    v-for="log in visibleLogs"
    :key="log.id"
    :type="log.type"
    :timestamp="log.time"
  >
    <strong>{{ log.action }}</strong> — {{ log.detail }}
    <ElButton link type="danger" @click="onRemoveLog(log)">删除</ElButton>
  </ElxHistoryItem>
  <ElEmpty v-if="!visibleLogs.length" description="暂无日志" />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const logs = ref([/*  seeded 记录 */])
const filterType = ref('all')
const visibleLogs = computed(() =>
  filterType.value === 'all' ? logs.value : logs.value.filter((l) => l.type === filterType.value)
)
<\/script>`

/* ---------- API ---------- */

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '220px' },
  { key: 'default', label: '默认值', code: true, width: '120px' },
]

const attrRows = [
  { name: 'timestamp', desc: '时间戳文本，可用同名插槽自定义', type: 'string', default: "''" },
  {
    name: 'placement',
    desc: '时间戳位置：top 内容上方，bottom 内容下方',
    type: "'top' / 'bottom'",
    default: 'bottom',
  },
  { name: 'hide-timestamp', desc: '是否隐藏时间戳', type: 'boolean', default: 'false' },
  {
    name: 'type',
    desc: '节点语义类型，映射 Element Plus 语义色',
    type: "'primary' / 'success' / 'warning' / 'danger' / 'info'",
    default: 'primary',
  },
  {
    name: 'color',
    desc: '自定义节点颜色（CSS 颜色值），优先于 type',
    type: 'string',
    default: "''",
  },
  { name: 'hollow', desc: '节点是否空心', type: 'boolean', default: 'false' },
  { name: 'size', desc: '节点尺寸', type: "'normal' / 'large'", default: 'normal' },
  {
    name: 'icon',
    desc: '节点图标组件，节点自动放大并以底色遮住连接线',
    type: 'Component',
    default: '—',
  },
  {
    name: 'line',
    desc: '连接线样式，none 隐藏；最后一项自动隐藏连接线',
    type: "'solid' / 'dashed' / 'dotted' / 'none'",
    default: 'solid',
  },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '200px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [
  { name: 'default', desc: '记录主内容，自由排布标题、描述与操作' },
  { name: 'dot', desc: '自定义节点，优先于 icon 属性（可放置 ElAvatar、序号徽标等）' },
  { name: 'timestamp', desc: '自定义时间戳，优先于 timestamp 属性' },
]
</script>

<template>
  <div>
    <h1>HistoryItem 历史记录</h1>
    <p class="docs-lead">
      经典时间轴式历史记录项（仅提供列表项，不含容器）：左侧节点 + 连接线，右侧内容与时间戳。
      节点支持五种语义色、自定义颜色、空心 / 大尺寸、图标与完全自定义插槽； 连接线提供实线 / 虚线 /
      点线 / 隐藏四种样式，末项自动收尾。 将若干
      <code>ElxHistoryItem</code> 依次放入任意容器即可组成操作日志、发布历史、审批流等时间轴。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="发布历史"
      description="<code>timestamp</code> 渲染时间戳（默认在内容下方），<code>type</code> 驱动节点语义色；依次堆叠即成时间轴，最后一项自动隐藏连接线。"
      :code="basicCode"
    >
      <div>
        <ElxHistoryItem v-for="r in releases" :key="r.version" :type="r.type" :timestamp="r.date">
          <strong>{{ r.version }}</strong> — {{ r.desc }}
        </ElxHistoryItem>
      </div>
    </DemoBlock>

    <h2>节点类型与样式</h2>
    <DemoBlock
      title="语义色 / 空心 / 大节点 / 自定义颜色"
      description='<code>hollow</code> 空心节点、<code>size="large"</code> 大节点、<code>color</code> 自定义颜色（优先于 <code>type</code>）。'
      :code="typesCode"
    >
      <div>
        <ElxHistoryItem
          v-for="t in typeShowcase"
          :key="t.type"
          :type="t.type"
          :timestamp="`type=&quot;${t.type}&quot;`"
        >
          <strong>{{ t.label }}</strong> — {{ t.desc }}
        </ElxHistoryItem>
        <ElxHistoryItem hollow type="primary" timestamp="hollow">
          <strong>空心节点</strong> — 适合未发生 / 计划中的事件
        </ElxHistoryItem>
        <ElxHistoryItem size="large" type="success" timestamp='size="large"'>
          <strong>大节点</strong> — 突出关键里程碑
        </ElxHistoryItem>
        <ElxHistoryItem color="#7c5cff" timestamp='color="#7c5cff"'>
          <strong>自定义颜色</strong> — 任意 CSS 颜色值，优先于 type
        </ElxHistoryItem>
      </div>
    </DemoBlock>

    <h2>样式演练场</h2>
    <DemoBlock
      title="实时调参"
      description="以下控件全部即时作用于预览项：语义类型、自定义颜色、空心、大节点、连接线样式、时间戳位置与隐藏开关。"
      :code="labCode"
    >
      <div class="history-doc__lab">
        <div class="history-doc__controls">
          <div class="history-doc__control">
            <span class="history-doc__control-label">节点类型</span>
            <ElRadioGroup v-model="labType" size="small">
              <ElRadioButton value="primary">primary</ElRadioButton>
              <ElRadioButton value="success">success</ElRadioButton>
              <ElRadioButton value="warning">warning</ElRadioButton>
              <ElRadioButton value="danger">danger</ElRadioButton>
              <ElRadioButton value="info">info</ElRadioButton>
            </ElRadioGroup>
          </div>
          <div class="history-doc__control">
            <span class="history-doc__control-label">自定义颜色</span>
            <div class="history-doc__control-inline">
              <ElColorPicker v-model="labColor" size="small" />
              <ElButton
                link
                type="primary"
                size="small"
                :disabled="!labColor"
                @click="labColor = ''"
              >
                跟随类型
              </ElButton>
            </div>
          </div>
          <div class="history-doc__control">
            <span class="history-doc__control-label">空心节点</span>
            <ElSwitch v-model="labHollow" size="small" />
          </div>
          <div class="history-doc__control">
            <span class="history-doc__control-label">大节点</span>
            <ElSwitch v-model="labLarge" size="small" />
          </div>
          <div class="history-doc__control">
            <span class="history-doc__control-label">连接线</span>
            <ElRadioGroup v-model="labLine" size="small">
              <ElRadioButton value="solid">实线</ElRadioButton>
              <ElRadioButton value="dashed">虚线</ElRadioButton>
              <ElRadioButton value="dotted">点线</ElRadioButton>
              <ElRadioButton value="none">隐藏</ElRadioButton>
            </ElRadioGroup>
          </div>
          <div class="history-doc__control">
            <span class="history-doc__control-label">时间戳位置</span>
            <ElRadioGroup v-model="labPlacement" size="small">
              <ElRadioButton value="top">上方</ElRadioButton>
              <ElRadioButton value="bottom">下方</ElRadioButton>
            </ElRadioGroup>
          </div>
          <div class="history-doc__control">
            <span class="history-doc__control-label">隐藏时间戳</span>
            <ElSwitch v-model="labHideTs" size="small" />
          </div>
          <div class="history-doc__control">
            <ElButton size="small" plain @click="onResetLab">重置全部</ElButton>
          </div>
        </div>
        <div class="history-doc__preview">
          <ElxHistoryItem
            :type="labType"
            :color="labColor"
            :hollow="labHollow"
            :size="labLarge ? 'large' : 'normal'"
            :line="labLine"
            :placement="labPlacement"
            :hide-timestamp="labHideTs"
            timestamp="2026-11-29 10:24:36"
          >
            <strong>部署流水线 #1024 已完成</strong>
            <div class="history-doc__preview-desc">
              产物已推送至生产环境，耗时 42s，健康检查全部通过。
            </div>
          </ElxHistoryItem>
          <ElxHistoryItem
            :type="labType"
            :color="labColor"
            :hollow="labHollow"
            :size="labLarge ? 'large' : 'normal'"
            :line="labLine"
            :placement="labPlacement"
            :hide-timestamp="labHideTs"
            timestamp="2026-11-29 10:26:03"
          >
            <strong>灰度放量至 20%</strong>
            <div class="history-doc__preview-desc">观察错误率与延迟指标，无异常后继续放量。</div>
          </ElxHistoryItem>
        </div>
      </div>
    </DemoBlock>

    <h2>图标节点</h2>
    <DemoBlock
      title="icon 属性"
      description="<code>icon</code> 接收任意组件（如 <code>@element-plus/icons-vue</code>），节点自动放大为 24px 并以底色遮住连接线，图标颜色跟随语义色。"
      :code="iconCode"
    >
      <div>
        <ElxHistoryItem :icon="RocketIcon" type="primary" timestamp="2026-11-29 10:24:36">
          <strong>部署启动</strong> — 流水线 #1024 开始执行
        </ElxHistoryItem>
        <ElxHistoryItem :icon="ClockIcon" type="warning" timestamp="2026-11-29 10:25:02">
          <strong>构建排队中</strong> — 等待空闲构建节点
        </ElxHistoryItem>
        <ElxHistoryItem :icon="CheckIcon" type="success" timestamp="2026-11-29 10:26:41">
          <strong>审核通过</strong> — 全部检查项通过，允许发布
        </ElxHistoryItem>
      </div>
    </DemoBlock>

    <h2>自定义节点</h2>
    <DemoBlock
      title="dot 插槽"
      description="<code>dot</code> 插槽完全接管节点渲染，优先于 <code>icon</code>：可放置步骤序号徽标、<code>ElAvatar</code> 头像等任意内容。"
      :code="customCode"
    >
      <div>
        <ElxHistoryItem v-for="a in approvals" :key="a.step" :timestamp="`${a.time} · ${a.who}`">
          <template #dot>
            <ElAvatar v-if="a.step < 3" :size="24" :src="avatar(a.who.slice(0, 1), a.from, a.to)" />
            <span v-else class="history-doc__step">✓</span>
          </template>
          <strong>{{ a.title }}</strong>
          <div class="history-doc__preview-desc">{{ a.detail }}</div>
        </ElxHistoryItem>
      </div>
    </DemoBlock>

    <h2>时间戳</h2>
    <DemoBlock
      title="位置与自定义"
      description='<code>placement="top"</code> 将时间戳移到内容上方；<code>timestamp</code> 插槽可渲染相对时间标签等自定义内容；<code>hide-timestamp</code> 完全隐藏。'
      :code="timestampCode"
    >
      <div>
        <ElxHistoryItem placement="top" type="success" timestamp="2026-11-29 10:24:36">
          <strong>部署流水线 #1024 已完成</strong>
        </ElxHistoryItem>
        <ElxHistoryItem type="primary">
          <template #timestamp>
            <ElTag size="small" round effect="plain">3 分钟前</ElTag>
          </template>
          <strong>新版本灰度放量至 20%</strong>
        </ElxHistoryItem>
        <ElxHistoryItem hide-timestamp type="info">
          <strong>仅保留内容的记录</strong> — 时间戳已隐藏
        </ElxHistoryItem>
      </div>
    </DemoBlock>

    <h2>交互示例</h2>
    <DemoBlock
      title="操作日志"
      description="完整的日志面板：类型筛选实时过滤、新增记录写入当前时间、逐项删除、<code>ElxConfirmButton</code> 气泡确认后清空、一键恢复示例数据。"
      :code="logCode"
    >
      <div>
        <div class="history-doc__toolbar">
          <div class="history-doc__toolbar-left">
            <ElSelect v-model="filterType" style="width: 150px" size="default">
              <ElOption
                v-for="o in filterOptions"
                :key="o.value"
                :label="o.label"
                :value="o.value"
              />
            </ElSelect>
            <span class="history-doc__count">共 {{ visibleLogs.length }} 条</span>
          </div>
          <div class="history-doc__toolbar-actions">
            <ElButton type="primary" @click="onAddLog">新增记录</ElButton>
            <ElButton plain :disabled="!logs.length" @click="onRestoreLogs">恢复数据</ElButton>
            <ElxConfirmButton
              type="danger"
              plain
              title="确定清空全部日志？此操作不可撤销。"
              :disabled="!logs.length"
              @confirm="onClearLogs"
            >
              清空日志
            </ElxConfirmButton>
          </div>
        </div>
        <div class="history-doc__logs">
          <ElxHistoryItem
            v-for="log in visibleLogs"
            :key="log.id"
            :type="log.type"
            :timestamp="log.time"
          >
            <div class="history-doc__log-row">
              <div class="history-doc__log-text">
                <strong>{{ log.action }}</strong> — {{ log.detail }}
              </div>
              <ElButton link type="danger" @click="onRemoveLog(log)">删除</ElButton>
            </div>
          </ElxHistoryItem>
          <ElEmpty v-if="!visibleLogs.length" description="暂无日志" :image-size="60">
            <ElButton type="primary" plain @click="onRestoreLogs">恢复示例数据</ElButton>
          </ElEmpty>
        </div>
      </div>
    </DemoBlock>

    <h2>API</h2>

    <h3>HistoryItem Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>其余属性（如 <code>class</code>、<code>style</code>、事件监听）透传至根元素。</p>

    <h3>HistoryItem Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />
  </div>
</template>

<style scoped>
.history-doc__lab {
  display: grid;
  grid-template-columns: minmax(280px, 380px) 1fr;
  gap: 20px;
  align-items: start;
}

.history-doc__controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  background: var(--el-fill-color-lighter);
}

.history-doc__control {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.history-doc__control-label {
  flex: none;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.history-doc__control-inline {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.history-doc__preview {
  padding: 16px;
  border: 1px dashed var(--el-border-color);
  border-radius: 8px;
}

.history-doc__preview-desc {
  margin-top: 2px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.history-doc__step {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: linear-gradient(135deg, #67c23a, #12b8a6);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
}

.history-doc__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.history-doc__toolbar-left {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.history-doc__toolbar-actions {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.history-doc__count {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.history-doc__logs {
  min-height: 200px;
}

.history-doc__log-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.history-doc__log-text {
  flex: 1;
  min-width: 0;
}

@media (max-width: 768px) {
  .history-doc__lab {
    grid-template-columns: 1fr;
  }
}
</style>
