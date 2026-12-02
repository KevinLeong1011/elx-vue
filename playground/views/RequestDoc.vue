<script setup lang="ts">
import { ref } from 'vue'
import { AxiosError, AxiosHeaders } from 'axios'
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import { ApiError, createRequest } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import CodeBlock from '../components/CodeBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

const emit = defineEmits<{
  (e: 'navigate', page: string): void
}>()

/* ------------------------------- 代码示例 ------------------------------- */

const quickStartCode = `import { createRequest } from 'elx-vue'

export const http = createRequest({
  baseURL: import.meta.env.VITE_API_BASE,
  // 从 store / localStorage 取 token，返回空值则不注入
  getToken: () => useAppStore().token,
  // 401 时统一跳登录，业务侧无需逐处判断
  onUnauthorized: () => router.push({ name: 'login' }),
  // 任意 axios 原生配置原样透传
  config: { withCredentials: true, headers: { 'X-Client': 'web' } },
})`

const unwrapCode = `import type { PageResult } from 'elx-vue'

// 后端信封 { code: '0', message: 'ok', data: ... } 在拦截器里被拆开，
// 因此各方法直接 resolve 业务 data，无需再写 response.data.data
const user = await http.get<User>('/user/1')
const page = await http.get<PageResult<Project>>('/projects', {
  params: { page: 1, pageSize: 20 },
})

await http.post('/projects', payload)
await http.put<void>('/projects/1', payload)   // 无返回体时用 void
await http.delete('/projects/1')`

const errorHandlingCode = `import { ApiError } from 'elx-vue'
import { AxiosError } from 'axios'

try {
  await http.patch('/projects/1', payload)
} catch (e) {
  if (e instanceof ApiError) {
    // 业务失败：HTTP 200 但 code 非成功码，携带原始信封
    ElMessage.error(e.message)
    if (e.code === '4001') reload()
  } else if (e instanceof AxiosError) {
    // HTTP / 网络 / 超时：message 已归一化成可直接展示的中文
    ElMessage.error(e.message)
  }
}`

const envelopeCode = `// 对应多个后端时，各自命名注册
const legacy = createRequest({
  name: 'legacy',        // 实例名，默认 'default'
  baseURL: '/legacy-api',
  successCode: '200',
  resultKeys: { code: 'retCode', message: 'retMsg', data: 'result' },
})

// 自定义鉴权头（如网关要求 token 无前缀）
const gateway = createRequest({
  name: 'gateway',
  getToken: () => sessionStorage.getItem('gw_token'),
  tokenHeader: 'X-Token',
  tokenPrefix: '',
})

// 在任意组件 / store 中按名获取已注册实例，无需层层传递
import { useRequest } from 'elx-vue'
const legacy = useRequest('legacy')
const gateway = useRequest('gateway')
const http   = useRequest()          // 等价于 useRequest('default')

// 文件下载：响应不是信封时原样透传，配合 responseType 使用
const blob = await gateway.get('/export', { responseType: 'blob' })`

const demoCode = `// 演示用假后端适配器（config.adapter），无需真实网络即可复现四类分支
const http = createRequest({
  getToken: () => 'demo-token',
  onUnauthorized: () => unauthorizedCount++,
  config: { adapter: mockAdapter },
})

const data = await http.get('/user/1')        // -> 直接是业务 data
try {
  await http.get('/user/denied')               // -> 抛 ApiError（code 4001）
} catch (e) {
  console.log((e as ApiError).code)
}
await http.get('/user/unauthorized')           // -> 401，触发 onUnauthorized
await http.get('/file/blob')                   // -> 非信封，原样透传`

/* --------------------------- 在线示例：拦截器行为 --------------------------- */

const unauthorizedCount = ref(0)
const sentAuthorization = ref('')

interface RunLog {
  ok: boolean
  title: string
  detail: string
}

const log = ref<RunLog[]>([])

function respond(config: InternalAxiosRequestConfig, data: unknown, status = 200): AxiosResponse {
  return {
    data,
    status,
    statusText: status < 400 ? 'OK' : 'Error',
    headers: new AxiosHeaders(),
    config,
  }
}

/** 按 url 关键字模拟不同后端行为 */
function mockAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  sentAuthorization.value = String(config.headers.get('Authorization') ?? '')
  const url = config.url ?? ''

  if (url.includes('/list')) {
    return Promise.resolve(
      respond(config, {
        code: '0',
        message: 'ok',
        data: {
          list: [
            { id: 1, name: 'Atlas' },
            { id: 2, name: 'Nova' },
          ],
          total: 42,
          page: 1,
          pageSize: 20,
        },
      }),
    )
  }
  if (url.includes('/denied')) {
    return Promise.resolve(
      respond(config, { code: '4001', message: '该项目已归档，不可编辑', data: null }),
    )
  }
  if (url.includes('/unauthorized')) {
    return Promise.reject(
      new AxiosError(
        'Request failed with status code 401',
        'ERR_BAD_REQUEST',
        config,
        {},
        respond(config, { code: 'A0230', message: '登录已过期，请重新登录', data: null }, 401),
      ),
    )
  }
  if (url.includes('/blob')) {
    // 非信封结构：没有 code 字段，拦截器原样透传
    return Promise.resolve(respond(config, { fileName: 'report.xlsx', size: 20480 }))
  }
  if (url.includes('/offline')) {
    return Promise.reject(new AxiosError('Network Error', 'ERR_NETWORK', config, {}))
  }
  return Promise.resolve(
    respond(config, { code: '0', message: 'ok', data: { id: 1, name: '张三', role: 'PM' } }),
  )
}

const http = createRequest({
  getToken: () => 'demo-token',
  onUnauthorized: () => {
    unauthorizedCount.value += 1
    ElMessage.warning('onUnauthorized 已触发，实际项目里在此跳转登录页')
  },
  config: { baseURL: '/api', adapter: mockAdapter },
})

function describe(error: unknown): string {
  const err = error as ApiError | AxiosError
  const name = err instanceof ApiError ? 'ApiError' : 'AxiosError'
  const code = 'code' in err && err.code ? String(err.code) : ''
  return [name, code, err.message].filter(Boolean).join(' · ')
}

async function run(title: string, url: string) {
  try {
    const data = await http.get(url)
    log.value = [{ ok: true, title, detail: JSON.stringify(data) }, ...log.value].slice(0, 6)
  } catch (e) {
    log.value = [{ ok: false, title, detail: describe(e) }, ...log.value].slice(0, 6)
  }
}

const cases: { title: string; url: string; type?: 'warning' | 'danger'; plain?: boolean }[] = [
  { title: '成功解包', url: '/user/1' },
  { title: '分页数据', url: '/user/list' },
  { title: '非信封透传', url: '/file/blob' },
  { title: '业务失败', url: '/user/denied', type: 'warning' },
  { title: '401 未授权', url: '/user/unauthorized', type: 'danger' },
  { title: '网络错误', url: '/offline', type: 'danger', plain: true },
]

/* ------------------------------- API 表格 ------------------------------- */

const optionsColumns: ApiColumn[] = [
  { key: 'name', label: '参数', code: true, width: '170px' },
  { key: 'type', label: '类型', code: true, width: '230px' },
  { key: 'desc', label: '说明' },
]

const optionsRows = [
  {
    name: 'name',
    type: 'string',
    desc: "实例名称，用于 useRequest(name) 按名获取，默认 'default'",
  },
  { name: 'baseURL', type: 'string', desc: '接口基础地址，优先级高于 config.baseURL' },
  { name: 'timeout', type: 'number', desc: '请求超时时间（ms），默认 15000' },
  {
    name: 'config',
    type: 'AxiosRequestConfig',
    desc: '原生 axios 配置基底：headers、withCredentials、responseType、adapter 等全部透传',
  },
  {
    name: 'successCode',
    type: 'string',
    desc: "视为成功的业务状态码，默认 '0'，其余值抛 ApiError",
  },
  {
    name: 'resultKeys',
    type: '{ code, message, data }',
    desc: '信封字段名映射，默认 code / message / data',
  },
  {
    name: 'getToken',
    type: '() => string | null | Promise',
    desc: '请求拦截器注入的 token，支持异步（如刷新后重试）',
  },
  { name: 'tokenHeader', type: 'string', desc: 'token 的 header 名，默认 Authorization' },
  { name: 'tokenPrefix', type: 'string', desc: "token 前缀，默认 'Bearer '，网关要求裸值时传空串" },
  { name: 'onUnauthorized', type: '() => void', desc: 'HTTP 401 回调，一般用于跳登录 / 清理会话' },
]

const modelColumns: ApiColumn[] = [
  { key: 'name', label: '导出', code: true, width: '170px' },
  { key: 'type', label: '种类', width: '110px' },
  { key: 'desc', label: '说明' },
]

const modelRows = [
  { name: 'createRequest', type: '函数', desc: '请求实例工厂，创建并注册实例，返回 HttpRequest' },
  {
    name: 'useRequest',
    type: '函数',
    desc: '按名称获取已注册的实例，默认 \"default\"；未注册则抛错',
  },
  {
    name: 'HttpRequest',
    type: '类型',
    desc: '扩展 AxiosInstance：各方法直接 resolve 业务数据 T，而非 AxiosResponse',
  },
  { name: 'ApiResult', type: '类型', desc: '统一响应信封，code 为 string（后端返回数字会归一化）' },
  {
    name: 'PageResult',
    type: '类型',
    desc: '分页响应模型 { list, total, page?, pageSize? }，与 usePager 约定一致',
  },
  { name: 'ApiError', type: '类', desc: '业务失败抛出的错误，含 code / response / request' },
]

const errorColumns: ApiColumn[] = [
  { key: 'scene', label: '场景', width: '180px' },
  { key: 'throwAs', label: '抛出', code: true, width: '140px' },
  { key: 'desc', label: '处理方式' },
]

const errorRows = [
  {
    scene: 'code 非成功码',
    throwAs: 'ApiError',
    desc: '保留原始信封，message 取后端提示，可按 code 分支处理',
  },
  {
    scene: 'HTTP 4xx / 5xx',
    throwAs: 'AxiosError',
    desc: '优先用后端信封 message，否则按状态码兜底为中文提示',
  },
  { scene: 'HTTP 401', throwAs: 'AxiosError', desc: '额外触发 onUnauthorized，用于统一跳登录' },
  { scene: '超时', throwAs: 'AxiosError', desc: 'ECONNABORTED 归一化为「请求超时，请稍后重试」' },
  { scene: '断网 / 无响应', throwAs: 'AxiosError', desc: '归一化为「网络连接失败，请检查网络」' },
]
</script>

<template>
  <div>
    <h1>Request 请求核心</h1>
    <p class="docs-lead">
      <code>createRequest</code> 是一个基于 axios 的请求实例工厂：在原生配置之上装配了 token
      注入、统一响应信封解包与错误归一化。业务代码里
      <code>http.get&lt;T&gt;()</code> 直接得到业务数据 <code>T</code>，失败一律
      <code>throw</code>，因此不需要在每个调用点重复写 <code>res.data.data</code> 和
      <code>code === '0'</code> 的判断。
    </p>

    <h2>快速开始</h2>
    <p>
      在业务的 <code>src/http.ts</code> 中创建一次实例并导出，全站复用。axios 作为 peer
      dependency，由业务侧安装，库本身不会重复打包。
    </p>
    <CodeBlock :code="quickStartCode" lang="ts" label="src/http.ts" />

    <h2>响应信封与自动解包</h2>
    <p>
      响应拦截器按 <code>resultKeys</code> 提取信封：<code>code</code> 命中
      <code>successCode</code> 时只返回 <code>data</code>；否则抛 <code>ApiError</code>。响应体没有
      <code>code</code>
      字段（文件流、第三方接口）时原样透传，不会误判。业务状态码统一为
      <code>string</code>，后端返回数字会在提取时归一化。
    </p>
    <CodeBlock :code="unwrapCode" lang="ts" label="TS" />

    <h2>错误处理</h2>
    <p>
      失败分两类：HTTP
      层（<code>AxiosError</code>，含网络、超时、4xx/5xx）与业务层（<code>ApiError</code>，HTTP
      正常但
      <code>code</code> 非成功码）。两者的 <code>message</code> 都已处理成可直接
      <code>ElMessage.error(e.message)</code> 展示的文案。
    </p>
    <CodeBlock :code="errorHandlingCode" lang="ts" label="TS" />
    <ApiTable :columns="errorColumns" :rows="errorRows" />

    <h2>拦截器行为演示</h2>
    <p>
      下面通过 axios 的
      <code>adapter</code>
      挂了一个假后端，无需真实网络即可复现各条分支。点击按钮查看解析结果，同时可确认 token
      是否被请求拦截器注入、<code>onUnauthorized</code> 是否被 401 触发：
    </p>
    <DemoBlock title="解包 / 抛错 / 注入 / 透传" :code="demoCode" lang="ts">
      <div class="request-demo">
        <div class="request-demo__actions">
          <ElButton
            v-for="item in cases"
            :key="item.url"
            :type="item.type ?? 'primary'"
            :plain="item.plain"
            @click="run(item.title, item.url)"
          >
            {{ item.title }}
          </ElButton>
        </div>
        <div class="request-demo__meta">
          <span>最近一次请求头 <code>Authorization</code>：</span>
          <code>{{ sentAuthorization || '—' }}</code>
          <ElTag v-if="unauthorizedCount" type="danger" effect="light" size="small">
            onUnauthorized 已触发 {{ unauthorizedCount }} 次
          </ElTag>
        </div>
        <ul class="request-demo__log">
          <li v-for="(item, index) in log" :key="index" class="request-demo__row">
            <ElTag :type="item.ok ? 'success' : 'danger'" effect="plain" size="small">
              {{ item.ok ? 'resolved' : 'rejected' }}
            </ElTag>
            <span class="request-demo__title">{{ item.title }}</span>
            <code class="request-demo__detail">{{ item.detail }}</code>
          </li>
          <li v-if="!log.length" class="request-demo__empty">
            点击上方按钮，查看拦截器解包与错误归一化的实际结果
          </li>
        </ul>
      </div>
    </DemoBlock>

    <h2>鉴权与多实例</h2>
    <p>
      token 由 <code>getToken</code> 提供，可以是异步函数（例如内部先刷新再返回）；注入的 header
      名与前缀均可调整。需要对接多个后端（老系统字段名不同、网关鉴权方式不同）时，通过
      <code>createRequest({ name: 'xxx' })</code> 注册不同实例，在任意组件 / store 中用
      <code>useRequest('xxx')</code> 按名获取，无需层层传递。
    </p>
    <CodeBlock :code="envelopeCode" lang="ts" label="TS" />

    <h2>createRequest 配置</h2>
    <p>
      合并策略：<code>config</code> 作为基底，显式的 <code>baseURL</code> /
      <code>timeout</code> 仅在传入时覆盖，<code>timeout</code> 最终兜底 <code>15000</code>，避免
      <code>undefined</code> 冲掉已有配置。
    </p>
    <ApiTable :columns="optionsColumns" :rows="optionsRows" />

    <h2>API 一览</h2>
    <ApiTable :columns="modelColumns" :rows="modelRows" />

    <p class="request-tip">
      相关文档：
      <a class="request-link" @click="emit('navigate', 'router')">Router 路由核心</a>
      的 <code>onUnauthorized</code> 跳登录依赖本页的路由名约定，
      <a class="request-link" @click="emit('navigate', 'pagination')">Pagination 分页</a>
      的 <code>usePager</code> 则直接消费 <code>PageResult</code> 结构。
    </p>
  </div>
</template>

<style scoped>
.request-demo {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.request-demo__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.request-demo__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.request-demo__meta code {
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--el-fill-color-light);
  color: var(--el-color-primary);
}

.request-demo__log {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.request-demo__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}

.request-demo__title {
  min-width: 84px;
  color: var(--el-text-color-regular);
  font-weight: 500;
}

.request-demo__detail {
  flex: 1;
  min-width: 200px;
  padding: 2px 8px;
  border-radius: 4px;
  background: var(--el-fill-color-lighter);
  word-break: break-all;
}

.request-demo__empty {
  font-size: 13px;
  color: var(--el-text-color-placeholder);
}

.request-tip {
  margin-top: 24px;
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--el-color-primary-light-9);
  color: var(--el-text-color-regular);
}

.request-link {
  color: var(--el-color-primary);
  cursor: pointer;
  font-weight: 500;
}

.request-link:hover {
  text-decoration: underline;
}
</style>
