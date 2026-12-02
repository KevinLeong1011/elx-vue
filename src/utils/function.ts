/**
 * 函数工具
 */

/** 带 cancel 方法的包装函数 */
export type Cancelable<T extends (...args: any[]) => any> = ((...args: Parameters<T>) => void) & {
  /** 取消尚未执行的调用 */
  cancel: () => void
}

/**
 * 防抖：停止调用 wait 毫秒后才执行，期间重复调用重新计时
 */
export function debounce<T extends (...args: any[]) => any>(fn: T, wait = 200): Cancelable<T> {
  let timer: ReturnType<typeof setTimeout> | null = null
  const debounced = (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      timer = null
      fn(...args)
    }, wait)
  }
  debounced.cancel = () => {
    if (timer) clearTimeout(timer)
    timer = null
  }
  return debounced
}

/**
 * 节流：wait 毫秒内最多执行一次（首次立即执行，尾次触发补执行）
 */
export function throttle<T extends (...args: any[]) => any>(fn: T, wait = 200): Cancelable<T> {
  let timer: ReturnType<typeof setTimeout> | null = null
  let lastArgs: Parameters<T> | null = null
  const throttled = (...args: Parameters<T>) => {
    if (timer) {
      lastArgs = args
      return
    }
    fn(...args)
    timer = setTimeout(() => {
      timer = null
      if (lastArgs) {
        const pending = lastArgs
        lastArgs = null
        throttled(...pending)
      }
    }, wait)
  }
  throttled.cancel = () => {
    if (timer) clearTimeout(timer)
    timer = null
    lastArgs = null
  }
  return throttled
}

/** 只执行一次，之后返回首次结果 */
export function once<T extends (...args: any[]) => any>(fn: T): T {
  let called = false
  let result: ReturnType<T>
  return function (this: unknown, ...args: Parameters<T>) {
    if (!called) {
      called = true
      result = fn.apply(this, args)
    }
    return result
  } as T
}

/** 等待指定毫秒，可与 await 配合使用 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
