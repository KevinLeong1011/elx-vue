import { describe, expect, it, vi } from 'vitest'
import { usePager } from '../../src/components/pagination/src/use-pager'
import type { PagerLoadResult } from '../../src/components/pagination/src/use-pager'

/** 排空微任务与 nextTick 队列 */
function settle(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

/** 手动控制的 loader 结果 Promise，用于编排请求完成顺序 */
function createDeferred() {
  let resolve!: (result: PagerLoadResult<string>) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<PagerLoadResult<string>>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('usePager - 请求令牌丢弃过期响应', () => {
  it('过期请求晚于新请求完成时，其成功结果不写入 pager', async () => {
    const d1 = createDeferred()
    const d2 = createDeferred()
    const queue = [d1.promise, d2.promise]
    const loader = vi.fn(() => queue.shift()!)

    const pager = usePager<string>({ loader, immediate: false })
    const p1 = pager.load()
    const p2 = pager.load()
    expect(pager.loading).toBe(true)

    // 后发起的请求 #2 先完成：正常写入
    d2.resolve({ data: ['B'], total: 200 })
    await p2
    expect(pager.data).toEqual(['B'])
    expect(pager.total).toBe(200)
    expect(pager.loading).toBe(false)

    // 过期请求 #1 后完成：令牌不匹配，结果被丢弃且不得翻转 loading
    d1.resolve({ data: ['A'], total: 100 })
    await p1
    expect(pager.data).toEqual(['B'])
    expect(pager.total).toBe(200)
    expect(pager.loading).toBe(false)
  })

  it('过期请求的失败不上报 onError（快速翻页旧请求中断不误导）', async () => {
    const d1 = createDeferred()
    const d2 = createDeferred()
    const queue = [d1.promise, d2.promise]
    const onError = vi.fn()
    const loader = vi.fn(() => queue.shift()!)

    const pager = usePager<string>({ loader, onError, immediate: false })
    const p1 = pager.load()
    const p2 = pager.load()

    d2.resolve({ data: ['B'], total: 20 })
    await p2
    expect(pager.data).toEqual(['B'])

    // 过期请求失败：静默丢弃，promise 正常结束，不触发 onError
    d1.reject(new Error('canceled'))
    await p1
    expect(onError).not.toHaveBeenCalled()
    expect(pager.data).toEqual(['B'])
    expect(pager.total).toBe(20)
    expect(pager.loading).toBe(false)
  })

  it('当前请求失败触发 onError；未配置时错误继续抛出', async () => {
    const err = new Error('boom')
    const onError = vi.fn()
    const failing = usePager({
      loader: async () => {
        throw err
      },
      onError,
      immediate: false,
    })
    await failing.load()
    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError.mock.calls[0]![0]).toBe(err)
    expect(failing.loading).toBe(false)

    const strict = usePager({
      loader: async () => {
        throw new Error('x')
      },
      immediate: false,
    })
    await expect(strict.load()).rejects.toThrow('x')
    expect(strict.loading).toBe(false)
  })

  it('onSuccess 返回值作为最终写入数据（写入前转换）', async () => {
    const pager = usePager<string>({
      loader: async () => ({ data: ['raw'], total: 2 }),
      onSuccess: (result) => ({ ...result, data: result.data?.map((r) => r.toUpperCase()) }),
      immediate: false,
    })
    await pager.load()
    expect(pager.data).toEqual(['RAW'])
    expect(pager.total).toBe(2)
  })
})

describe('usePager - autoSearch 开关', () => {
  it('autoSearch: false 时 params 变化不触发加载，需手动 search()', async () => {
    const loader = vi.fn(async (_params: Record<string, any>) => ({ data: [], total: 0 }))
    const pager = usePager<any, Record<string, any>>({ loader, immediate: false, params: { name: '' }, autoSearch: false })

    // 直接修改参数不应触发请求
    pager.params.name = 'chen'
    await settle()
    expect(loader).not.toHaveBeenCalled()

    // 手动调用 search 才触发
    await pager.search()
    expect(loader).toHaveBeenCalledTimes(1)
    expect(loader.mock.calls[0]![0]).toMatchObject({ name: 'chen', page: 1 })
  })

  it('autoSearch: false 时页码变化仍自动加载', async () => {
    const loader = vi.fn(async (_params: Record<string, any>) => ({ data: [], total: 1000 }))
    const pager = usePager<any, Record<string, any>>({ loader, immediate: false, autoSearch: false })

    pager.currentPage = 2
    await settle()
    expect(loader).toHaveBeenCalledTimes(1)
    expect(loader.mock.calls[0]![0]).toMatchObject({ page: 2 })
  })
})

describe('usePager - scheduleLoad 同帧合并触发', () => {
  it('默认 immediate：创建时发起一次加载', async () => {
    const loader = vi.fn(async () => ({ data: ['a'], total: 1 }))
    const pager = usePager<string>({ loader })
    await settle()
    expect(loader).toHaveBeenCalledTimes(1)
    expect(pager.data).toEqual(['a'])
  })

  it('search 同时改动参数与页码，多个 watch 合并为一次请求', async () => {
    // total 足够大避免 pageCount 收缩页码引入额外请求
    // 声明入参以保留 loader 收到的参数类型供断言
    const loader = vi.fn(async (_params: Record<string, any>) => ({ data: [], total: 1000 }))
    const pager = usePager<any, Record<string, any>>({ loader, immediate: false, params: { name: '' } })

    pager.currentPage = 3
    await settle()
    expect(loader).toHaveBeenCalledTimes(1)

    // 同一 tick 内：params 深度 watch 与 currentPage 3→1 的页码 watch 均触发
    await pager.search({ name: 'chen', status: 1 })
    expect(loader).toHaveBeenCalledTimes(2)
    expect(pager.currentPage).toBe(1)
    // 本次请求参数 = 业务参数 + 分页参数
    expect(loader.mock.calls[1]![0]).toMatchObject({
      name: 'chen',
      status: 1,
      page: 1,
      pageSize: 10,
    })
  })

  it('同一 tick 内连续 search / reset 只发起一次请求', async () => {
    const loader = vi.fn(async () => ({ data: [], total: 0 }))
    const pager = usePager<any, Record<string, any>>({ loader, immediate: false, params: { name: '' } })

    const p1 = pager.search({ tag: 'a' })
    const p2 = pager.reset()
    const p3 = pager.search({ tag: 'b' })
    await Promise.all([p1, p2, p3])

    expect(loader).toHaveBeenCalledTimes(1)
    // reset 清掉新增字段后又合并 tag: 'b'
    expect({ ...pager.params }).toEqual({ name: '', tag: 'b' })
  })

  it('pageSize 变化：回到第 1 页且仅触发一次加载', async () => {
    const loader = vi.fn(async (_params: Record<string, any>) => ({ data: [], total: 1000 }))
    const pager = usePager({ loader, immediate: false })

    pager.currentPage = 3
    await settle()
    expect(loader).toHaveBeenCalledTimes(1)

    pager.pageSize = 20
    await settle()
    expect(pager.currentPage).toBe(1)
    expect(loader).toHaveBeenCalledTimes(2)
    expect(loader.mock.calls[1]![0]).toMatchObject({ page: 1, pageSize: 20 })
  })

  it('load(params) 临时覆盖参数仅作用于此次请求，不落库、不改页码', async () => {
    const loader = vi.fn(async (_params: Record<string, any>) => ({ data: [], total: 0 }))
    const pager = usePager<any, Record<string, any>>({ loader, immediate: false, params: { name: '' } })

    await pager.load({ extra: 1 })
    expect(loader.mock.calls[0]![0]).toMatchObject({ name: '', extra: 1, page: 1, pageSize: 10 })
    expect({ ...pager.params }).toEqual({ name: '' })
    expect(pager.currentPage).toBe(1)
  })

  it('refresh 保持当前页重新加载，不回第 1 页', async () => {
    const loader = vi.fn(async (_params: Record<string, any>) => ({ data: [], total: 1000 }))
    const pager = usePager<any, Record<string, any>>({ loader, immediate: false, params: { name: '' } })

    pager.currentPage = 3
    await settle()
    expect(loader).toHaveBeenCalledTimes(1)

    await pager.refresh()
    expect(pager.currentPage).toBe(3)
    expect(loader).toHaveBeenCalledTimes(2)
    expect(loader.mock.calls[1]![0]).toMatchObject({ name: '', page: 3, pageSize: 10 })
  })
})
