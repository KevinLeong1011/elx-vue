/* ==========================================================================
 * 路由核心入口
 *
 * 拆分结构：
 * - types        公共类型与 RouteMeta 模块增强
 * - constants    系统路由名 / 路由名约定
 * - history-patch History API 补丁（createAppRouter 内部调用）
 * - breadcrumbs  面包屑（静态层 + Page 动态层）
 * - access       访问控制（meta 声明式鉴权、守卫、权限点匹配）
 * - menu         菜单 / 页头 tab 推导
 * - helpers      路由参数 / query 辅助
 * - create       createAppRouter 装配
 * ========================================================================== */

export * from './types'
export * from './constants'
export * from './history-patch'
export * from './breadcrumbs'
export * from './access'
export * from './menu'
export * from './helpers'
export * from './create'
