import { computed, nextTick, reactive, ref, watch } from 'vue'
import type { Ref } from 'vue'

/** loader 返回的数据结果，返回的字段会自动写入 pager */
export interface PageResult<T = any> {
  /** 总条数 */
  total?: number
  /** 总页数（与 total 二选一） */
  pageCount?: number
  /** 当前页数据 */
  data?: T[]
}

/** 分页参数字段配置，决定注入 params 的字段名 */
export interface PagerConfig {
  /** 页码字段名，默认 'page' */
  pageKey: string
  /** 每页条数字段名，默认 'pageSize' */
  sizeKey: string
  /** 偏移量字段名，配置后额外注入 offset（从 0 开始） */
  offsetKey?: string
  /** 默认每页条数，usePager 未显式传 pageSize 时使用，默认 10 */
  defaultPageSize?: number
}

const globalPagerConfig: PagerConfig = {
  pageKey: 'page',
  sizeKey: 'pageSize',
  defaultPageSize: 10,
}

/** 全局配置分页参数字段名与默认每页条数，对所有 usePager 实例生效 */
export function setPagerConfig(config: Partial<PagerConfig>): void {
  Object.assign(globalPagerConfig, config)
}

/** usePager 配置项 */
export interface PageOptions<T = any, P extends object = Record<string, any>> {
  /** 初始页码，默认 1 */
  currentPage?: number
  /** 初始每页条数，默认 10 */
  pageSize?: number
  /** 初始业务查询参数，克隆为 pager.params；后续用 search / reset 或直接修改 pager.params */
  params?: P
  /** 数据加载器，params 为业务参数 + 分页参数，返回结果写入 pager */
  loader?: (params: P & Record<string, any>) => PageResult<T> | Promise<PageResult<T>>
  /** 页码或每页条数变化时触发，常用于重新拉取列表数据 */
  onChange?: (pager: Pager<T, P>) => void
  /** loader 成功后触发，可返回转换后的结果（返回值写入 pager）；无返回值时写入原始结果 */
  onSuccess?: (result: PageResult<T>, pager: Pager<T, P>) => PageResult<T> | void
  /** loader 失败时触发；未配置时错误继续抛出 */
  onError?: (error: unknown, pager: Pager<T, P>) => void
  /** 分页参数字段配置，覆盖全局 setPagerConfig */
  config?: Partial<PagerConfig>
  /** 创建时是否立即调用 loader，默认 true（仅配置 loader 时生效） */
  immediate?: boolean
  /** params 变化是否自动触发回第 1 页并重载，默认 true；置 false 后需手动调用 search() */
  autoSearch?: boolean
}

/** 响应式分页对象，可直接传递给 ElxPagination 的 pager 属性 */
export interface Pager<T = any, P extends object = Record<string, any>> {
  /** 当前页码，可写 */
  currentPage: number
  /** 每页条数，可写（修改后自动回到第 1 页） */
  pageSize: number
  /** 总条数，可写（本地数据分页直接赋值；配置 loader 时由返回值写入） */
  total: number | undefined
  /** 总页数，可写（赋值后优先于 total / pageSize 推导；置 undefined 恢复推导） */
  pageCount: number | undefined
  /** 当前页起始条目的偏移量（从 0 开始），可直接用于 slice / SQL offset */
  readonly offset: number
  /** 当前页起始条目的序号（从 1 开始，total 为 0 时为 0） */
  readonly start: number
  /** 当前页结束条目的序号 */
  readonly end: number
  /** loader 加载的当前页数据 */
  data: T[]
  /** loader 是否加载中 */
  readonly loading: boolean
  /** 手动触发 loader 重新加载当前页数据（未配置 loader 时为空操作）；传入 params 时作为本次请求的临时覆盖参数合并（不落库、不改页码） */
  load: (params?: Partial<P>) => Promise<void>
  /** 重新加载当前页数据（不回第 1 页），语义上用于操作成功后刷新列表 */
  refresh: () => Promise<void>
  /** 当前业务查询参数，可直接修改（变化自动回第 1 页并重新加载） */
  params: P
  /** 合并新参数并从第 1 页查询；不传参数时强制重新加载 */
  search: (params?: Partial<P>) => Promise<void>
  /** 重置为初始参数并从第 1 页查询 */
  reset: () => Promise<void>
}

/**
 * 创建响应式分页对象
 *
 * @example
 * const pager = usePager({
 *   params: { name: '' },
 *   loader: (params) => api.getList(params),
 * })
 * pager.search({ name: '陈' }) // 合并参数并从第 1 页查询
 * pager.reset() // 重置为初始参数
 * // 模板中：<ElxPagination :pager="pager" />
 */
export function usePager<T = any, P extends object = Record<string, any>>(options: PageOptions<T, P> = {}): Pager<T, P> {
  const currentPage = ref(options.currentPage ?? 1)
  // 每页条数：显式传值 > 实例 config > 全局 config > 内置 10
  const pageSize = ref(
    options.pageSize ??
      options.config?.defaultPageSize ??
      globalPagerConfig.defaultPageSize ??
      10,
  )
  const total = ref<number | undefined>(undefined)
  const pageCountOption = ref<number | undefined>(undefined)

  const pageCount = computed({
    get: () => {
      if (pageCountOption.value !== undefined) return pageCountOption.value
      if (total.value !== undefined) {
        return Math.max(1, Math.ceil(total.value / pageSize.value))
      }
      return undefined
    },
    set: (value) => (pageCountOption.value = value),
  })

  // 总页数缩小时把当前页码收回有效范围
  watch(pageCount, (count) => {
    if (count !== undefined && currentPage.value > count) {
      currentPage.value = Math.max(1, count)
    }
  })

  // 每页条数变化后回到第 1 页
  watch(pageSize, () => {
    currentPage.value = 1
  })

  const data = ref([]) as Ref<T[]>
  const loading = ref(false)
  // 请求令牌：翻页连续触发时丢弃过期结果
  let loadToken = 0

  // 初始参数快照，pager.params 承载当前参数
  const initialParams = { ...options.params }
  const params = reactive<Record<string, any>>({ ...initialParams })

  // 同一 tick 内的多次触发（页码、参数、search）合并为一次请求
  let scheduled: Promise<void> | null = null
  function scheduleLoad(): Promise<void> {
    if (!scheduled) {
      scheduled = nextTick(() => {
        scheduled = null
        return load()
      })
    }
    return scheduled
  }

  // 业务参数 + 分页参数，字段名由全局 / 实例配置决定
  // override 为本次请求的临时覆盖参数，仅合并进此次请求，不写回 pager.params
  function buildParams(override?: Record<string, any>): Record<string, any> {
    const config = { ...globalPagerConfig, ...options.config }
    const merged: Record<string, any> = { ...params, ...override }
    merged[config.pageKey] = currentPage.value
    merged[config.sizeKey] = pageSize.value
    if (config.offsetKey) {
      merged[config.offsetKey] = (currentPage.value - 1) * pageSize.value
    }
    return merged
  }

  async function load(override?: Record<string, any>): Promise<void> {
    if (!options.loader) return
    const token = ++loadToken
    loading.value = true
    try {
      const raw = await options.loader(buildParams(override) as P & Record<string, any>)
      if (token !== loadToken) return
      // onSuccess 可转换数据：返回值作为最终写入的结果
      const result = options.onSuccess?.(raw, pager as unknown as Pager<T, P>) ?? raw
      if (result.total !== undefined) total.value = result.total
      if (result.pageCount !== undefined) pageCountOption.value = result.pageCount
      if (result.data !== undefined) data.value = result.data
    } catch (error) {
      // 过期请求的失败不上报，避免误导
      if (token !== loadToken) return
      if (options.onError) options.onError(error, pager as unknown as Pager<T, P>)
      else throw error
    } finally {
      if (token === loadToken) loading.value = false
    }
  }

  const pager = reactive({
    currentPage,
    pageSize,
    total,
    pageCount,
    offset: computed(() => (currentPage.value - 1) * pageSize.value),
    start: computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * pageSize.value + 1)),
    end: computed(() => {
      const end = currentPage.value * pageSize.value
      return total.value !== undefined ? Math.min(end, total.value) : end
    }),
    data,
    loading,
    load,
    refresh,
    params,
    search,
    reset,
  })

  /** 重新加载当前页数据，常用于增删改成功后刷新列表 */
  function refresh(): Promise<void> {
    return load()
  }

  /** 合并新参数并从第 1 页查询 */
  async function search(next?: Record<string, any>): Promise<void> {
    if (next) Object.assign(params, next)
    if (currentPage.value !== 1) currentPage.value = 1
    return scheduleLoad()
  }

  /** 重置为初始参数并从第 1 页查询 */
  async function reset(): Promise<void> {
    for (const key of Object.keys(params)) {
      if (!(key in initialParams)) delete params[key]
    }
    Object.assign(params, initialParams)
    if (currentPage.value !== 1) currentPage.value = 1
    return scheduleLoad()
  }

  if (options.onChange || options.loader) {
    watch([currentPage, pageSize], () => {
      options.onChange?.(pager as unknown as Pager<T, P>)
      void scheduleLoad()
    })
  }

  // 参数变化：回第 1 页并重新加载（autoSearch 关闭时跳过）
  if (options.autoSearch !== false) {
    watch(
      params,
      () => {
        if (currentPage.value !== 1) currentPage.value = 1
        else void scheduleLoad()
      },
      { deep: true },
    )
  }

  if (options.loader && options.immediate !== false) {
    void load()
  }

  return pager as unknown as Pager<T, P>
}
