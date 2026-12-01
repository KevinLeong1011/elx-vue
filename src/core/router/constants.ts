/* ==========================================================================
 * 路由核心 - 常量
 * ========================================================================== */

export const SYSTEM_ROUTE_NAMES = {
  forbidden: 'sysForbidden',
  notFound: 'sysNotFound',
  error: 'sysError',
} as const

/** 路由名约定，供守卫与业务侧共用 */
export const ROUTE_NAMES = { login: 'login', home: 'home' } as const
