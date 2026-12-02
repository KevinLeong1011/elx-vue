import { describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { computedAsyncWithState, intialComputed, watchedRef } from '../../src/core/vuex'

/** 等待微任务与已排队的调度全部执行完 */
const tick = async () => {
  await nextTick()
  await nextTick()
}

describe('intialComputed', () => {
  it('返回指定初始值的计算属性', () => {
    expect(intialComputed<number>(1).value).toBe(1)
    expect(intialComputed().value).toBeUndefined()
  })

  it('运行时可写（声明为 ComputedRef，需按可写引用使用）', () => {
    const value = intialComputed<number>(1)
    // 原实现把 computed({get,set}) 断言成了只读的 ComputedRef，这里按运行时真实能力写入
    ;(value as unknown as { value: number }).value = 2
    expect(value.value).toBe(2)
  })
})

describe('computedAsyncWithState', () => {
  it('立即求值，完成后写入结果并复位 loading', async () => {
    let release!: (value: number) => void
    const state = computedAsyncWithState(
      () =>
        new Promise<number>((resolve) => {
          release = resolve
        }),
      { lazy: false, shallow: false },
    )

    await tick()
    expect(state.value).toBeUndefined()
    expect(state.loading).toBe(true)

    release(42)
    await tick()
    expect(state.value).toBe(42)
    expect(state.loading).toBe(false)
  })

  it('refresh 触发重新求值', async () => {
    let calls = 0
    const state = computedAsyncWithState(async () => ++calls, { lazy: false, shallow: false })

    await tick()
    expect(state.value).toBe(1)

    state.refresh()
    await tick()
    expect(state.value).toBe(2)
  })

  it('回调内的响应式依赖变化时自动重新求值', async () => {
    const source = ref(1)
    const state = computedAsyncWithState(async () => source.value * 10, {
      lazy: false,
      shallow: false,
    })

    await tick()
    expect(state.value).toBe(10)

    source.value = 2
    await tick()
    expect(state.value).toBe(20)
  })

  it('lazy 下首次读取才触发求值', async () => {
    const fn = vi.fn(async () => 'done')
    const state = computedAsyncWithState(fn, { lazy: true, shallow: false })

    await tick()
    expect(fn).not.toHaveBeenCalled()
    expect(state.value).toBeUndefined()

    await tick()
    expect(fn).toHaveBeenCalledTimes(1)
    expect(state.value).toBe('done')
  })

  it('依赖连续变化时丢弃过期结果', async () => {
    const releases: ((value: string) => void)[] = []
    const source = ref('a')
    const state = computedAsyncWithState(
      () => {
        // 建立依赖，使 source 变化能触发新一轮求值
        void source.value
        return new Promise<string>((resolve) => {
          releases.push(resolve)
        })
      },
      { initialValue: source.value, lazy: false, shallow: false },
    )

    await tick()
    source.value = 'b'
    await tick()
    expect(releases).toHaveLength(2)

    releases[0]('stale')
    await tick()
    expect(state.value).toBe('a')

    releases[1]('fresh')
    await tick()
    expect(state.value).toBe('fresh')
  })
})

describe('watchedRef', () => {
  it('创建时触发 onInitial，变更后触发 onChanged', async () => {
    const onInitial = vi.fn()
    const onChanged = vi.fn()
    const value = watchedRef<string>({ value: 'a', onInitial, onChanged })

    expect(onInitial).toHaveBeenCalledWith('a')
    expect(onChanged).not.toHaveBeenCalled()

    value.value = 'b'
    await tick()
    expect(onChanged).toHaveBeenCalledWith({ oldValue: 'a', newValue: 'b' })
  })
})
