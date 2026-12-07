<script setup lang="ts">
import { computed } from 'vue'
import { usePager } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import CodeBlock from '../components/CodeBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

/* ---------- 基础用法 ---------- */

const basicPager = usePager()
basicPager.total = 186

const basicCode = `<template>
  <ElxPagination :pager="pager" layout="prev, pager, next">
    <template #render-data="{ start, end, total }">
      第 {{ start }}-{{ end }} 条 / 共 {{ total }} 条
    </template>
  </ElxPagination>
</template>

<script setup lang="ts">
import { usePager } from 'elx-vue'

const pager = usePager()
pager.total = 186
<\/script>`

/* ---------- 完整功能：表格 + 分页 ---------- */

interface MemberRecord {
  id: number
  name: string
  department: string
  role: string
  status: '在职' | '试用期' | '休假'
  createdAt: string
}

const surnames = [
  '陈',
  '林',
  '黄',
  '张',
  '李',
  '王',
  '吴',
  '刘',
  '蔡',
  '杨',
  '许',
  '郑',
  '谢',
  '郭',
  '洪',
  '邱',
  '曾',
  '廖',
  '赖',
  '徐',
]
const givenNames = [
  '嘉伟',
  '雅婷',
  '志强',
  '淑芬',
  '建宏',
  '怡君',
  '俊杰',
  '美玲',
  '承翰',
  '静怡',
  '冠宇',
  '婉如',
  '宗翰',
  '佳颖',
  '柏翰',
  '思妤',
  '彦廷',
  '欣妤',
  '哲玮',
  '郁婷',
]
const departments = ['研发中心', '产品设计部', '市场运营部', '人力资源部', '财务部', '客户成功部']
const roles = [
  '前端工程师',
  '后端工程师',
  '产品经理',
  'UI 设计师',
  '运营专员',
  '测试工程师',
  '数据分析师',
  '项目经理',
]
const statuses: MemberRecord['status'][] = ['在职', '在职', '在职', '试用期', '休假']

/** 生成 186 条确定性演示数据 */
const records: MemberRecord[] = Array.from({ length: 186 }, (_, i) => {
  const month = ((i * 7) % 12) + 1
  const day = ((i * 11) % 28) + 1
  return {
    id: 10001 + i,
    name: surnames[i % surnames.length] + givenNames[(i * 3) % givenNames.length],
    department: departments[i % departments.length],
    role: roles[(i * 5) % roles.length],
    status: statuses[(i * 7) % statuses.length],
    createdAt: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
  }
})

const tablePager = usePager()
tablePager.total = records.length

const pagedRecords = computed(() =>
  records.slice(tablePager.offset, tablePager.offset + tablePager.pageSize),
)

function statusTagType(status: MemberRecord['status']) {
  if (status === '在职') return 'success'
  if (status === '试用期') return 'warning'
  return 'info'
}

const tableCode = `<template>
  <ElTable :data="pagedRecords" border>
    <ElTableColumn prop="id" label="工号" width="90" />
    <ElTableColumn prop="name" label="姓名" width="110" />
    <ElTableColumn prop="department" label="部门" />
    <ElTableColumn prop="role" label="岗位" />
    <ElTableColumn prop="createdAt" label="入职日期" width="120" />
  </ElTable>

  <ElxPagination
    :pager="pager"
    :page-sizes="[10, 20, 50, 100]"
    layout="total, sizes, prev, pager, next, jumper"
    background
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePager } from 'elx-vue'

const pager = usePager()
pager.total = records.length

const pagedRecords = computed(() =>
  records.slice(pager.offset, pager.offset + pager.pageSize)
)
<\/script>`

/* ---------- 异步数据 + 查询重置 ---------- */

const asyncPager = usePager<MemberRecord>({
  params: { name: '' },
  loader: async (params) => {
    // 模拟接口请求：params 已含业务参数与分页参数（page / pageSize）
    await new Promise((resolve) => setTimeout(resolve, 400))
    const filtered = records.filter((r) => r.name.includes(params.name))
    const offset = (params.page - 1) * params.pageSize
    return {
      total: filtered.length,
      data: filtered.slice(offset, offset + params.pageSize),
    }
  },
  // 数据转换：写入 pager.data 前把入职日期格式化为中文
  onSuccess: (result) => ({
    ...result,
    data: result.data?.map((row) => ({
      ...row,
      createdAt: row.createdAt.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1年$2月$3日'),
    })),
  }),
})

const asyncCode = `<template>
  <ElInput v-model="pager.params.name" placeholder="按姓名搜索" clearable style="width: 240px" />
  <ElButton @click="pager.search({ status: '在职' })">查询</ElButton>
  <ElButton @click="pager.reset()">重置</ElButton>

  <ElTable v-loading="pager.loading" :data="pager.data" border>
    <ElTableColumn prop="id" label="工号" width="90" />
    <ElTableColumn prop="name" label="姓名" width="110" />
    <ElTableColumn prop="department" label="部门" />
    <ElTableColumn prop="createdAt" label="入职日期" width="130" />
  </ElTable>

  <ElxPagination :pager="pager" layout="total, prev, pager, next" background />
</template>

<script setup lang="ts">
import { usePager } from 'elx-vue'

const pager = usePager({
  params: { name: '', status: undefined }, // 初始参数
  // params = 当前业务参数 + { page, pageSize }，直接透传给接口
  loader: (params) => api.getMembers(params),
  // 数据转换：写入 pager.data 前格式化入职日期
  onSuccess: (result) => ({
    ...result,
    data: result.data?.map((row) => ({
      ...row,
      createdAt: row.createdAt.replace(/^(\\d{4})-(\\d{2})-(\\d{2})$/, '$1年$2月$3日'),
    })),
  }),
})

// 代码式查询 / 重置
// pager.search({ name: '陈' })  合并参数，回第 1 页查询
// pager.reset()               恢复初始参数，回第 1 页查询
<\/script>`

/* ---------- 更多形态 ---------- */

const smallPager = usePager({ currentPage: 3 })
smallPager.total = 120
const countPager = usePager({ currentPage: 2 })
countPager.pageCount = 7

const variantsCode = `<!-- 小型分页 -->
<ElxPagination :pager="smallPager" small layout="prev, pager, next" />

<!-- 已知总页数（与 total 二选一） -->
<ElxPagination :pager="countPager" layout="prev, pager, next">
  <template #render-data="{ currentPage, pageCount }">
    第 {{ currentPage }} / {{ pageCount }} 页
  </template>
</ElxPagination>

<script setup lang="ts">
import { usePager } from 'elx-vue'

const smallPager = usePager({ currentPage: 3 })
smallPager.total = 120
const countPager = usePager({ currentPage: 2 })
countPager.pageCount = 7
<\/script>`

/* ---------- 形态预设 ---------- */

const typePager = usePager()
typePager.total = 186
const typeFullPager = usePager()
typeFullPager.total = 186

const typeCode = `<template>
  <!-- simple：仅 prev / pager / next -->
  <ElxPagination :pager="pager" type="simple" />

  <!-- standard：prev / pager / next / jumper -->
  <ElxPagination :pager="pager" type="standard" />

  <!-- full：total / sizes / prev / pager / next / jumper -->
  <ElxPagination :pager="pager" type="full" :page-sizes="[10, 20, 50]" />
</template>

<script setup lang="ts">
import { usePager } from 'elx-vue'

const pager = usePager()
pager.total = 186
<\/script>`

/* ---------- API 表格 ---------- */

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '210px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '150px' },
  { key: 'default', label: '默认值', code: true, width: '110px' },
]

const attrRows = [
  { name: 'pager', desc: 'usePager 返回的响应式分页对象（必填）', type: 'Pager', default: '—' },
  {
    name: 'type',
    desc: '分页形态预设，决定默认 <code>layout</code>；显式传入 <code>layout</code> 时以 <code>layout</code> 为准',
    type: "'simple' | 'standard' | 'full'",
    default: "'simple'",
  },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '210px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [{ name: 'render-data', desc: '分页数据展示区，位于分页器右侧，作用域参数见下表' }]

const scopeColumns: ApiColumn[] = [
  { key: 'name', label: '参数', width: '210px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '150px' },
]

const scopeRows = [
  { name: 'currentPage', desc: '当前页码', type: 'number' },
  { name: 'pageSize', desc: '每页条数', type: 'number' },
  { name: 'total', desc: '总条数（未设置时为 undefined）', type: 'number | undefined' },
  { name: 'pageCount', desc: '总页数', type: 'number | undefined' },
  { name: 'start', desc: '当前页起始条目序号（从 1 开始，total 为 0 时为 0）', type: 'number' },
  { name: 'end', desc: '当前页结束条目序号', type: 'number' },
]

const optionsColumns: ApiColumn[] = [
  { key: 'name', label: '配置项', width: '210px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '190px' },
  { key: 'default', label: '默认值', code: true, width: '110px' },
]

const optionsRows = [
  { name: 'currentPage', desc: '初始页码', type: 'number', default: '1' },
  { name: 'pageSize', desc: '初始每页条数', type: 'number', default: '10' },
  {
    name: 'onChange',
    desc: '页码或每页条数变化时触发，常用于重新拉取数据',
    type: '(pager: Pager) => void',
    default: '—',
  },
  {
    name: 'onSuccess',
    desc: 'loader 成功后触发，可返回转换后的结果（返回值写入 pager）；无返回值时写入原始结果',
    type: '(result: PagerLoadResult<T>, pager: Pager<T>) => PagerLoadResult<T> | void',
    default: '—',
  },
  {
    name: 'onError',
    desc: 'loader 失败时触发；未配置时错误继续抛出',
    type: '(error: unknown, pager: Pager<T>) => void',
    default: '—',
  },
  {
    name: 'params',
    desc: '初始业务查询参数，克隆为 pager.params；后续用 search / reset 或直接修改',
    type: 'Record<string, any>',
    default: '—',
  },
  {
    name: 'config',
    desc: '分页参数配置（字段名与默认每页条数），覆盖全局 setPagerConfig',
    type: 'Partial<PagerConfig>',
    default: '—',
  },
  {
    name: 'loader',
    desc: '数据加载器，params 为业务参数 + 分页参数，返回结果写入 pager',
    type: '(params: Record<string, any>) => MaybePromise<PagerLoadResult<T>>',
    default: '—',
  },
  {
    name: 'immediate',
    desc: '创建时是否立即调用 loader（仅配置 loader 时生效）',
    type: 'boolean',
    default: 'true',
  },
]

const configColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '210px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '150px' },
  { key: 'default', label: '默认值', code: true, width: '110px' },
]

const configRows = [
  { name: 'pageKey', desc: '页码字段名', type: 'string', default: "'page'" },
  { name: 'sizeKey', desc: '每页条数字段名', type: 'string', default: "'pageSize'" },
  {
    name: 'offsetKey',
    desc: '偏移量字段名，配置后额外注入 offset（从 0 开始）',
    type: 'string',
    default: '—',
  },
  {
    name: 'defaultPageSize',
    desc: '默认每页条数，usePager 未显式传 pageSize 时使用',
    type: 'number',
    default: '10',
  },
]

const configCode = `import { setPagerConfig } from 'elx-vue'

// 全局配置一次：所有 usePager 实例都按这些字段名注入分页参数，并统一默认每页条数
setPagerConfig({ pageKey: 'pageNum', sizeKey: 'pageSize', offsetKey: 'offset', defaultPageSize: 20 })

// 也可按实例覆盖
const pager = usePager({ config: { pageKey: 'current', defaultPageSize: 50 }, loader: ... })`

const pagerColumns: ApiColumn[] = [
  { key: 'name', label: '字段', width: '210px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '190px' },
]

const pagerRows = [
  { name: 'currentPage', desc: '当前页码，可写', type: 'number' },
  { name: 'pageSize', desc: '每页条数，可写（修改后自动回到第 1 页）', type: 'number' },
  {
    name: 'total',
    desc: '总条数，可写（本地数据分页直接赋值；配置 loader 时由返回值写入）',
    type: 'number | undefined',
  },
  {
    name: 'pageCount',
    desc: '总页数，可写（赋值后优先于 total / pageSize 推导，置 undefined 恢复推导）',
    type: 'number | undefined',
  },
  {
    name: 'offset',
    desc: '当前页起始条目偏移量（从 0 开始），可用于 slice / SQL offset',
    type: 'number',
  },
  { name: 'start', desc: '当前页起始条目序号（从 1 开始，total 为 0 时为 0）', type: 'number' },
  { name: 'end', desc: '当前页结束条目序号', type: 'number' },
  { name: 'data', desc: 'loader 加载的当前页数据', type: 'T[]' },
  { name: 'loading', desc: 'loader 是否加载中', type: 'boolean' },
  {
    name: 'load',
    desc: '手动触发 loader 重新加载当前页数据；传入 params 时作为本次请求的临时覆盖参数',
    type: '(params?: Record<string, any>) => Promise<void>',
  },
  {
    name: 'refresh',
    desc: '重新加载当前页数据（不回第 1 页），语义上用于增删改成功后刷新列表',
    type: '() => Promise<void>',
  },
  {
    name: 'params',
    desc: '当前业务查询参数，可直接修改（变化自动回第 1 页并重新加载）',
    type: 'Record<string, any>',
  },
  {
    name: 'search',
    desc: '合并新参数并从第 1 页查询；不传参数时强制重新加载',
    type: '(params?: Record<string, any>) => Promise<void>',
  },
  { name: 'reset', desc: '重置为初始参数并从第 1 页查询', type: '() => Promise<void>' },
]
</script>

<template>
  <div>
    <h1>Pagination 分页</h1>
    <p class="docs-lead">
      在 <code>ElPagination</code> 基础上扩展 <code>render-data</code> 作用域插槽，
      直接输出当前页条目区间、总条数、总页数等分页数据，无需在业务侧重复计算。 分页状态由
      <code>usePager</code> 统一承载，组件只需接收一个 <code>pager</code> 对象，不再暴露
      <code>current-page</code>、<code>page-size</code>、<code>total</code>
      等一堆参数；通过 <code>type</code>（<code>simple</code> / <code>standard</code> /
      <code>full</code>）可快速选择常用分页形态，其余展示属性（如 <code>layout</code>、<code>page-sizes</code>、
      <code>background</code>、<code>small</code>、<code>disabled</code> 等）透传给 ElPagination。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="用 <code>usePager</code> 创建分页对象后直接传给 <code>pager</code>；通过 <code>#render-data</code> 插槽获取 <code>start</code>、<code>end</code>、<code>total</code> 等数据。"
      :code="basicCode"
    >
      <ElxPagination :pager="basicPager" layout="prev, pager, next">
        <template #render-data="{ start, end, total }">
          <span class="demo-pagination-data">第 {{ start }}-{{ end }} 条 / 共 {{ total }} 条</span>
        </template>
      </ElxPagination>
    </DemoBlock>

    <h2>配合表格使用</h2>
    <DemoBlock
      title="配合表格使用"
      description="典型列表页场景：<code>total, sizes, prev, pager, next, jumper</code> 完整布局，用 <code>pager.offset</code> 截取当前页数据，切换每页条数或页码后表格同步更新。"
      :code="tableCode"
    >
      <ElTable :data="pagedRecords" border size="default">
        <ElTableColumn prop="id" label="工号" width="90" />
        <ElTableColumn prop="name" label="姓名" width="110" />
        <ElTableColumn prop="department" label="部门" min-width="130" />
        <ElTableColumn prop="role" label="岗位" min-width="120" />
        <ElTableColumn label="状态" width="100">
          <template #default="{ row }">
            <ElTag :type="statusTagType(row.status)" size="small" disable-transitions>
              {{ row.status }}
            </ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="createdAt" label="入职日期" width="120" />
      </ElTable>
      <div class="demo-table-pagination">
        <ElxPagination
          :pager="tablePager"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </DemoBlock>

    <h2>异步数据</h2>
    <DemoBlock
      title="异步数据 + 查询重置"
      description="服务端分页场景：<code>params</code> 提供初始查询参数，当前参数由 <code>pager.params</code> 承载，可直接绑定表单（变化自动重查）；<code>search()</code> 合并参数回第 1 页查询，<code>reset()</code> 恢复初始参数；loader 收到的 <code>params</code> 已合并分页参数，直接透传给接口。示例用 <code>onSuccess</code> 在写入前把入职日期格式化为中文。"
      :code="asyncCode"
    >
      <div style="display: flex; gap: 8px; margin-bottom: 12px">
        <ElInput
          v-model="asyncPager.params.name"
          placeholder="按姓名搜索，变化自动重新加载"
          clearable
          style="width: 260px"
        />
        <ElButton @click="asyncPager.search()">查询</ElButton>
        <ElButton @click="asyncPager.reset()">重置</ElButton>
      </div>
      <ElTable v-loading="asyncPager.loading" :data="asyncPager.data" border size="default">
        <ElTableColumn prop="id" label="工号" width="90" />
        <ElTableColumn prop="name" label="姓名" width="110" />
        <ElTableColumn prop="department" label="部门" min-width="130" />
        <ElTableColumn prop="role" label="岗位" min-width="120" />
        <ElTableColumn prop="createdAt" label="入职日期" width="130" />
      </ElTable>
      <div class="demo-table-pagination">
        <ElxPagination :pager="asyncPager" layout="total, prev, pager, next" background />
      </div>
    </DemoBlock>

    <h2>更多形态</h2>
    <DemoBlock
      title="更多形态"
      description="透传 <code>small</code> 使用小型分页；已知总页数时给 <code>pager.pageCount</code> 赋值代替 <code>total</code>，插槽数据同样可用。"
      :code="variantsCode"
    >
      <div class="demo-row" style="margin-bottom: 18px">
        <ElxPagination :pager="smallPager" small layout="prev, pager, next" />
      </div>
      <div class="demo-row">
        <ElxPagination :pager="countPager" layout="prev, pager, next">
          <template #render-data="{ currentPage, pageCount }">
            <span class="demo-pagination-data">第 {{ currentPage }} / {{ pageCount }} 页</span>
          </template>
        </ElxPagination>
      </div>
    </DemoBlock>

    <h2>形态预设</h2>
    <DemoBlock
      title="形态预设"
      description="用 <code>type</code> 快速切换常用分页形态：<code>simple</code>（仅页码）、<code>standard</code>（加跳页）、<code>full</code>（总条数 + 每页条数 + 跳页）。默认 <code>simple</code>；若显式传入 <code>layout</code>，则以 <code>layout</code> 为准。"
      :code="typeCode"
    >
      <div class="demo-row" style="margin-bottom: 18px">
        <ElxPagination :pager="typePager" type="simple" />
      </div>
      <div class="demo-row" style="margin-bottom: 18px">
        <ElxPagination :pager="typePager" type="standard" />
      </div>
      <div class="demo-row">
        <ElxPagination :pager="typeFullPager" type="full" :page-sizes="[10, 20, 50]" />
      </div>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>其余属性透传给 <code>ElPagination</code>，完整列表参见 Element Plus Pagination 文档。</p>

    <h3>Events</h3>
    <p>
      页码与每页条数变化直接写入 <code>pager</code>，无需监听事件； 原生事件
      <code>current-change</code>、<code>size-change</code>、 <code>prev-click</code>、<code
        >next-click</code
      >
      亦会透传，可直接监听。
    </p>

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />

    <h3>render-data 插槽参数</h3>
    <ApiTable :columns="scopeColumns" :rows="scopeRows" />
    <p>对应类型 <code>ElxPaginationData</code> 已从包入口导出，可在业务代码中直接引入使用。</p>

    <h3>usePager 配置项</h3>
    <ApiTable :columns="optionsColumns" :rows="optionsRows" />

    <h3>分页参数全局配置</h3>
    <p>
      注入 <code>params</code> 的分页参数默认为 <code>page</code> / <code>pageSize</code>， 用
      <code>setPagerConfig</code> 全局调整字段名以适配后端接口约定，也可按实例用
      <code>config</code> 覆盖。
    </p>
    <CodeBlock :code="configCode" lang="ts" />
    <ApiTable :columns="configColumns" :rows="configRows" />

    <h3>Pager 字段</h3>
    <ApiTable :columns="pagerColumns" :rows="pagerRows" />
    <p>
      <code>usePager</code> 返回响应式对象，类型
      <code>Pager</code>、<code>PageOptions</code>、<code>PagerLoadResult</code>
      均已从包入口导出。总页数缩小时当前页码会自动收回有效范围；连续翻页时过期的 loader
      结果会被丢弃。
    </p>
  </div>
</template>
