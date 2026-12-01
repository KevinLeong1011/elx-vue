/* ==========================================================================
 * 路由核心 - History API 补丁
 * ========================================================================== */

let patched = false

/**
 * 修复浏览器无法最小化的问题（replaceState 携带 state / undefined title 的兼容性写法）。
 * 必须早于 createWebHistory() 执行，createAppRouter 会在建路由前调用；
 * SSR / 自测环境下自动跳过，重复调用无副作用。
 */
export function patchHistoryApi(): void {
  if (patched) return
  if (typeof window === 'undefined' || !window.history) return

  patched = true
  const originalReplaceState = window.history.replaceState
  window.history.replaceState = function (_state, title, url) {
    return originalReplaceState.call(this, null, title || '', url || '')
  }
}
