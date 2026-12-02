<script setup lang="ts">
import { computed, ref } from 'vue'
import { applyPipe, registerPipe } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

const now = ref(new Date())

// 管道链演示
const sentence = ref('  Vue 3 removed filters, ElxPipe brings them back.  ')
const members = [
  { name: '张三', role: '前端' },
  { name: '李四', role: '后端' },
  { name: '王五', role: '测试' },
]

// 数字演示
const amount = ref(1234567.8)
const ratio = ref(0.856)

// 工具管道演示
const user = {
  name: '张三',
  tags: ['vue', 'ts', 'vue', 'ts'],
  profile: { city: '杭州' },
}

// 自定义管道：手机号脱敏
registerPipe('mask', (value: string, start = 3, end = 4) => {
  const text = String(value ?? '')
  if (text.length <= start + end) return text
  return text.slice(0, start) + '*'.repeat(text.length - start - end) + text.slice(-end)
})
const phone = ref('13812345678')
const starify = (value: any) => String(value ?? '').replace(/[0-9a-zA-Z]/g, '*')

// 作用域插槽演示
function levelTag(value: string) {
  return parseFloat(value) >= 80 ? 'success' : 'warning'
}

// 组件外使用
const price = ref(4999.5)
const formattedPrice = computed(() => applyPipe(price.value, 'currency'))

const basicCode = `<p>大写：<ElxPipe value="hello elx-vue" pipe="uppercase" /></p>
<p>日期：<ElxPipe :value="now" pipe="date" /></p>
<p>时间：<ElxPipe :value="now" pipe="date:'HH:mm:ss'" /></p>

<script setup lang="ts">
import { ref } from 'vue'
const now = ref(new Date())
<\/script>`

const chainCode = `<script setup lang="ts">
import { ref } from 'vue'

const sentence = ref('  Vue 3 removed filters, ElxPipe brings them back.  ')
const members = [
  { name: '张三', role: '前端' },
  { name: '李四', role: '后端' },
  { name: '王五', role: '测试' },
]
<\/script>

<template>
  <ElInput v-model="sentence" />
  <p>表达式链：<ElxPipe :value="sentence" pipe="trim | truncate:20 | uppercase" /></p>
  <p>数组链：<ElxPipe :value="members" :pipe="['pluck:name', 'join:、']" /></p>
</template>`

const numberCode = `<script setup lang="ts">
import { ref } from 'vue'
const amount = ref(1234567.8)
const ratio = ref(0.856)
<\/script>

<template>
  <ElInputNumber v-model="amount" :step="1000" />
  <p>千分位：<ElxPipe :value="amount" pipe="number" /></p>
  <p>货币：<ElxPipe :value="amount" pipe="currency" /></p>
  <p>美元：<ElxPipe :value="amount" pipe="currency:$" /></p>
  <p>保留 1 位：<ElxPipe :value="amount" pipe="fixed:1" /></p>

  <ElSlider v-model="ratio" :min="0" :max="1" :step="0.001" />
  <p>百分比：<ElxPipe :value="ratio" pipe="percent:1" /></p>
</template>`

const customCode = `<script setup lang="ts">
import { ref } from 'vue'
import { registerPipe } from 'elx-vue'

// 注册后按名称使用，支持参数：mask:起点:保留尾部
registerPipe('mask', (value: string, start = 3, end = 4) => {
  const text = String(value ?? '')
  if (text.length <= start + end) return text
  return text.slice(0, start) + '*'.repeat(text.length - start - end) + text.slice(-end)
})

const phone = ref('13812345678')
const starify = (value: any) => String(value ?? '').replace(/[0-9a-zA-Z]/g, '*')
<\/script>

<template>
  <ElInput v-model="phone" maxlength="11" />
  <p>注册名：<ElxPipe :value="phone" pipe="mask" /></p>
  <p>带参数：<ElxPipe :value="phone" pipe="mask:2:2" /></p>
  <p>函数管道：<ElxPipe :value="phone" :pipe="starify" /></p>
</template>`

const toolCode = `<script setup lang="ts">
const members = [
  { name: '张三', role: '前端' },
  { name: '李四', role: '后端' },
  { name: '王五', role: '测试' },
]
const user = { name: '张三', tags: ['vue', 'ts', 'vue', 'ts'], profile: { city: '杭州' } }
<\/script>

<template>
  <ElxPipe :value="user.tags" pipe="uniq | join:、" />
  <ElxPipe :value="members" pipe="sortBy:name | pluck:name | join:、" />
  <ElxPipe :value="user" pipe="get:profile.city" />
  <ElxPipe :value="user" pipe="pick:name | json" />
  <ElxPipe value="hello world" pipe="camelCase" />
</template>`

const slotCode = `<ElxPipe :value="ratio" pipe="percent:1">
  <template #default="{ value, raw }">
    <ElTag :type="parseFloat(value) >= 80 ? 'success' : 'warning'">
      完成度 {{ value }}
    </ElTag>
  </template>
</ElxPipe>`

const applyCode = `import { computed, ref } from 'vue'
import { applyPipe } from 'elx-vue'

const price = ref(4999.5)
const formatted = computed(() => applyPipe(price.value, 'currency'))
// formatted.value => '¥4,999.50'

applyPipe('hello world', 'truncate:5 | uppercase') // => 'HELLO…'
applyPipe([1, 2, 3, 4], ['slice:1:3', 'join:-']) // => '2-3'`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '220px' },
  { key: 'default', label: '默认值', code: true, width: '120px' },
]

const attrRows = [
  { name: 'value', desc: '原始值，任意类型', type: 'any', default: '—' },
  {
    name: 'pipe',
    desc: '管道：注册名、name:arg | name 表达式、转换函数，或它们组成的链数组',
    type: 'string / PipeTransform / (string | PipeTransform)[]',
    default: '—',
  },
]

const builtinColumns: ApiColumn[] = [
  { key: 'name', label: '管道名', width: '140px' },
  { key: 'desc', label: '说明' },
  { key: 'args', label: '参数（按 : 顺序）', code: true, width: '220px' },
  { key: 'example', label: '示例', code: true },
]

const builtinRows = [
  { name: 'uppercase', desc: '转大写', args: '—', example: 'pipe="uppercase"' },
  { name: 'lowercase', desc: '转小写', args: '—', example: 'pipe="lowercase"' },
  { name: 'titlecase', desc: '单词首字母大写', args: '—', example: 'pipe="titlecase"' },
  { name: 'trim', desc: '去除首尾空白', args: '—', example: 'pipe="trim"' },
  { name: 'truncate', desc: '截断文本', args: '长度=30, 后缀=…', example: 'pipe="truncate:12"' },
  {
    name: 'default',
    desc: '空值兜底（null / undefined / 空串）',
    args: '兜底值=-',
    example: 'pipe="default:暂无"',
  },
  { name: 'json', desc: '序列化为 JSON', args: '缩进空格数=0', example: 'pipe="json:2"' },
  {
    name: 'date',
    desc: '日期格式化，支持 Date / 时间戳 / 日期字符串',
    args: '格式=YYYY-MM-DD',
    example: `pipe="date:'HH:mm:ss'"`,
  },
  { name: 'number', desc: '千分位分隔', args: '分隔符=,', example: 'pipe="number"' },
  { name: 'fixed', desc: '保留小数位', args: '位数=2', example: 'pipe="fixed:1"' },
  {
    name: 'currency',
    desc: '货币格式（千分位 + 符号）',
    args: '符号=¥, 位数=2',
    example: 'pipe="currency:$"',
  },
  { name: 'percent', desc: '百分比（×100）', args: '位数=0', example: 'pipe="percent:1"' },
  { name: 'join', desc: '数组拼接为字符串', args: '分隔符=", "', example: 'pipe="join:、"' },
  { name: 'slice', desc: '截取数组或字符串', args: '起点=0, 终点', example: 'pipe="slice:0:5"' },
  { name: 'length', desc: '取长度（字符串 / 数组）', args: '—', example: 'pipe="length"' },
  { name: 'pluck', desc: '提取对象数组的指定字段', args: '字段名', example: 'pipe="pluck:name"' },
  { name: 'capitalize', desc: '首字母大写', args: '—', example: 'pipe="capitalize"' },
  { name: 'camelCase', desc: '转驼峰', args: '—', example: 'pipe="camelCase"' },
  { name: 'kebabCase', desc: '转短横线', args: '—', example: 'pipe="kebabCase"' },
  { name: 'snakeCase', desc: '转下划线', args: '—', example: 'pipe="snakeCase"' },
  { name: 'escapeHtml', desc: '转义 HTML 特殊字符', args: '—', example: 'pipe="escapeHtml"' },
  {
    name: 'unescapeHtml',
    desc: '还原被转义的 HTML 字符',
    args: '—',
    example: 'pipe="unescapeHtml"',
  },
  { name: 'escapeRegExp', desc: '转义正则特殊字符', args: '—', example: 'pipe="escapeRegExp"' },
  {
    name: 'template',
    desc: '模板插值（{{key}} 占位，支持 a.b 路径）',
    args: '数据对象',
    example: ':pipe="(v) => template(v, { name: \'张三\' })"',
  },
  {
    name: 'toArray',
    desc: '包装为数组（null / undefined 返回空数组）',
    args: '—',
    example: 'pipe="toArray"',
  },
  { name: 'uniq', desc: '数组去重', args: '—', example: 'pipe="uniq | join"' },
  { name: 'uniqBy', desc: '按字段去重', args: '字段名', example: 'pipe="uniqBy:name"' },
  { name: 'compact', desc: '过滤数组中的假值', args: '—', example: 'pipe="compact"' },
  { name: 'chunk', desc: '按长度分块', args: '每块大小=2', example: 'pipe="chunk:3"' },
  { name: 'groupBy', desc: '按字段分组', args: '字段名', example: 'pipe="groupBy:role"' },
  {
    name: 'keyBy',
    desc: '按字段建索引（同键后者覆盖）',
    args: '字段名',
    example: 'pipe="keyBy:name"',
  },
  { name: 'difference', desc: '差集', args: '数组或多个散值', example: 'pipe="difference:[4,5]"' },
  {
    name: 'intersection',
    desc: '交集',
    args: '数组或多个散值',
    example: 'pipe="intersection:[2,3]"',
  },
  { name: 'last', desc: '取数组最后一个元素', args: '—', example: 'pipe="last"' },
  { name: 'shuffle', desc: '随机打乱数组', args: '—', example: 'pipe="shuffle"' },
  { name: 'move', desc: '移动元素位置', args: '起点=0, 终点=0', example: 'pipe="move:0:2"' },
  {
    name: 'sortBy',
    desc: '按字段升序排序（空值键排末尾）',
    args: '字段名',
    example: 'pipe="sortBy:name"',
  },
  {
    name: 'clamp',
    desc: '限制数值区间',
    args: '最小值=0, 最大值=100',
    example: 'pipe="clamp:0:10"',
  },
  { name: 'round', desc: '四舍五入（正负半值对称）', args: '小数位=0', example: 'pipe="round:2"' },
  {
    name: 'toNumber',
    desc: '安全转数字（失败返回兜底值）',
    args: '兜底值=0',
    example: 'pipe="toNumber:-1"',
  },
  {
    name: 'inRange',
    desc: '判断数值是否在 [start, end) 区间',
    args: '起点=0, 终点',
    example: 'pipe="inRange:1:10"',
  },
  {
    name: 'pick',
    desc: '挑选对象字段',
    args: '键1:键2… 或数组',
    example: 'pipe="pick:name | json"',
  },
  {
    name: 'omit',
    desc: '排除对象字段',
    args: '键1:键2… 或数组',
    example: 'pipe="omit:tags | json"',
  },
  {
    name: 'get',
    desc: '按路径取值（支持 a.b[0].c）',
    args: '路径, 兜底值',
    example: 'pipe="get:profile.city"',
  },
  { name: 'deepClone', desc: '深拷贝（支持循环引用）', args: '—', example: 'pipe="deepClone"' },
  {
    name: 'isEmpty',
    desc: '判断是否为空值（空串 / 空数组 / 空对象等）',
    args: '—',
    example: 'pipe="isEmpty"',
  },
  { name: 'isNil', desc: '判断是否为 null 或 undefined', args: '—', example: 'pipe="isNil"' },
]

const methodColumns: ApiColumn[] = [
  { key: 'name', label: '方法名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'signature', label: '签名', code: true },
]

const methodRows = [
  {
    name: 'registerPipe',
    desc: '注册自定义管道，同名覆盖',
    signature: '(name, transform) => void',
  },
  {
    name: 'registerPipes',
    desc: '批量注册自定义管道',
    signature: '(Record<string, PipeTransform>) => void',
  },
  {
    name: 'getPipe',
    desc: '获取已注册的管道转换函数',
    signature: '(name) => PipeTransform | undefined',
  },
  {
    name: 'applyPipe',
    desc: '对值执行管道（链），可在组件外独立使用',
    signature: '(value, pipe?) => any',
  },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '插槽参数', code: true },
]

const slotRows = [
  {
    name: 'default',
    desc: '自定义渲染管道输出，缺省渲染为文本',
    params: '{ value, raw }',
  },
]
</script>

<template>
  <div>
    <h1>Pipe 数据管道</h1>
    <p class="docs-lead">
      Vue 3 移除了模板过滤器（filters），<code>ElxPipe</code> 以组件形式把「值 → 一串转换 → 渲染」
      的管道模式带了回来：内置 47 个常用管道（含 utils 工具函数注册的数组 / 字符串 /
      对象管道），支持 <code>name:arg | name</code> 表达式与链式数组， 可通过
      <code>registerPipe</code> 注册自定义管道，也可以用 <code>applyPipe</code>
      在组件外（computed、事件处理等）复用同一套转换。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="传入 <code>value</code> 与管道名即可。参数跟在 <code>:</code> 之后，含 <code>:</code> 的参数（如时间格式）需加引号。"
      :code="basicCode"
    >
      <div class="pipe-demo-lines">
        <p>大写：<ElxPipe value="hello elx-vue" pipe="uppercase" /></p>
        <p>日期：<ElxPipe :value="now" pipe="date" /></p>
        <p>时间：<ElxPipe :value="now" pipe="date:'HH:mm:ss'" /></p>
      </div>
    </DemoBlock>

    <h2>管道链</h2>
    <DemoBlock
      title="管道链"
      description="多个管道用 <code>|</code> 串联，前一个的输出是后一个的输入；也可以用数组表达链，两者可混用函数。"
      :code="chainCode"
    >
      <ElInput v-model="sentence" placeholder="输入一段文本" />
      <div class="pipe-demo-lines">
        <p>表达式链：<ElxPipe :value="sentence" pipe="trim | truncate:20 | uppercase" /></p>
        <p>数组链：<ElxPipe :value="members" :pipe="['pluck:name', 'join:、']" /></p>
      </div>
    </DemoBlock>

    <h2>数字与百分比</h2>
    <DemoBlock
      title="数字与百分比"
      description="<code>number</code> / <code>currency</code> / <code>fixed</code> / <code>percent</code> 覆盖常见数字格式化，拖动滑块或修改金额实时观察。"
      :code="numberCode"
    >
      <div class="pipe-demo-controls">
        <ElInputNumber v-model="amount" :step="1000" :controls-position="'right'" />
        <ElSlider v-model="ratio" :min="0" :max="1" :step="0.001" class="pipe-demo-slider" />
      </div>
      <div class="pipe-demo-lines">
        <p>千分位：<ElxPipe :value="amount" pipe="number" /></p>
        <p>货币：<ElxPipe :value="amount" pipe="currency" /></p>
        <p>美元：<ElxPipe :value="amount" pipe="currency:$" /></p>
        <p>保留 1 位：<ElxPipe :value="amount" pipe="fixed:1" /></p>
        <p>百分比：<ElxPipe :value="ratio" pipe="percent:1" /></p>
      </div>
    </DemoBlock>

    <h2>工具管道</h2>
    <DemoBlock
      title="工具管道"
      description="utils 中的数组 / 字符串 / 对象工具已注册为内置管道，可直接串联使用；非预期类型的输入原样透传。"
      :code="toolCode"
    >
      <div class="pipe-demo-lines">
        <p>去重拼接：<ElxPipe :value="user.tags" pipe="uniq | join:、" /></p>
        <p>排序取字段：<ElxPipe :value="members" pipe="sortBy:name | pluck:name | join:、" /></p>
        <p>路径取值：<ElxPipe :value="user" pipe="get:profile.city" /></p>
        <p>挑选字段：<ElxPipe :value="user" pipe="pick:name | json" /></p>
        <p>转驼峰：<ElxPipe value="hello world" pipe="camelCase" /></p>
      </div>
    </DemoBlock>

    <h2>自定义管道</h2>
    <DemoBlock
      title="自定义管道"
      description="<code>registerPipe</code> 注册后按名称使用（可带参数）；一次性转换直接传函数给 <code>pipe</code>。"
      :code="customCode"
    >
      <ElInput v-model="phone" maxlength="11" placeholder="输入手机号" class="pipe-demo-input" />
      <div class="pipe-demo-lines">
        <p>注册名：<ElxPipe :value="phone" pipe="mask" /></p>
        <p>带参数：<ElxPipe :value="phone" pipe="mask:2:2" /></p>
        <p>函数管道：<ElxPipe :value="phone" :pipe="starify" /></p>
      </div>
    </DemoBlock>

    <h2>自定义渲染</h2>
    <DemoBlock
      title="自定义渲染"
      description="默认插槽接收管道输出 <code>value</code> 与原始值 <code>raw</code>，可据此渲染任意节点。"
      :code="slotCode"
    >
      <ElSlider v-model="ratio" :min="0" :max="1" :step="0.001" class="pipe-demo-slider" />
      <ElxPipe :value="ratio" pipe="percent:1">
        <template #default="{ value }">
          <ElTag :type="levelTag(value)">完成度 {{ value }}</ElTag>
        </template>
      </ElxPipe>
    </DemoBlock>

    <h2>组件外使用</h2>
    <DemoBlock
      title="组件外使用"
      description="<code>applyPipe</code> 与组件共用同一套注册表和解析逻辑，适合在 computed、表格 formatter 等场景复用。"
      :code="applyCode"
      lang="ts"
    >
      <div class="pipe-demo-controls">
        <ElInputNumber v-model="price" :step="100" :controls-position="'right'" />
        <span
          >computed 结果：<strong>{{ formattedPrice }}</strong></span
        >
      </div>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>
      表达式参数解析规则：优先按 JSON 解析（数字、布尔、数组、对象、双引号字符串），
      其次识别单引号字符串，其余按原始字符串处理，因此 <code>truncate:12</code>、
      <code>default:暂无</code>、<code>date:'HH:mm'</code> 均可直接书写。
      未注册的管道名会在控制台告警并原样跳过。
    </p>

    <h3>内置管道</h3>
    <ApiTable :columns="builtinColumns" :rows="builtinRows" />

    <h3>方法（具名导出）</h3>
    <ApiTable :columns="methodColumns" :rows="methodRows" />

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />
  </div>
</template>

<style lang="scss" scoped>
.pipe-demo-lines {
  margin-top: 12px;

  p {
    margin: 6px 0;
  }
}

.pipe-demo-controls {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.pipe-demo-slider {
  flex: 1;
  min-width: 180px;
  max-width: 320px;
}

.pipe-demo-input {
  max-width: 240px;
}
</style>
