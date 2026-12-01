import { computed } from 'vue'
import type { ComputedRef } from 'vue'
import type { Router, RouteRecordRaw } from 'vue-router'
import type { RouteMenuItem, RouteTabItem } from './types'

/* ==========================================================================
 * 路由核心 - 菜单 / 页头 tab 推导
 *
 * buildMenuItems 从路由表推导菜单，布局组件不再各写一份、也不写死演示菜单。
 * ========================================================================== */

/** 拼接父子路径，子级为 '' 时沿用父级 */
function joinPath(base: string, path: string): string {
  if (!path) return base || '/'
  if (path.startsWith('/')) return path
  return `${base.replace(/\/+$/, '')}/${path}`
}

/**
 * 递归遍历路由表生成菜单：只看本级 meta.showAs，是 catelog / menu 就加入，
 * 其余（tab / 未声明）本级不占一级但继续往下找，不限层级、不做上提等特殊处理。
 */
export function buildMenuItems(records: readonly RouteRecordRaw[], base = ''): RouteMenuItem[] {
  const out: RouteMenuItem[] = []
  for (const record of records) {
    const path = joinPath(base, record.path)
    const meta = record.meta ?? {}
    const children = record.children ? buildMenuItems(record.children, path) : []

    if (meta.showAs !== 'catelog' && meta.showAs !== 'menu') {
      out.push(...children)
      continue
    }

    out.push({
      routeName: record.name as string,
      path,
      title: meta.title ?? '',
      kind: meta.showAs,
      ...(meta.icon ? { icon: meta.icon as string } : null),
      children,
    })
  }
  return out
}

/** 取当前路由表下的菜单（布局组件未传 menus 时的回落） */
export function useRouterMenus(router: Router): ComputedRef<RouteMenuItem[]> {
  return computed(() => buildMenuItems(router.options.routes as readonly RouteRecordRaw[]))
}

/**
 * 扫路由表收集页头路由 tab（meta.showAs==='tab'），
 * 与菜单推导不同：不看父级形态，只看本级声明；blank 布局与无标题自动排除。
 */
export function buildTabItems(records: readonly RouteRecordRaw[], base = ''): RouteTabItem[] {
  const out: RouteTabItem[] = []
  for (const record of records) {
    const path = joinPath(base, record.path)
    const meta = record.meta ?? {}
    if (meta.showAs === 'tab' && meta.title) {
      out.push({
        routeName: record.name as string,
        path,
        title: meta.title as string,
        ...(meta.icon ? { icon: meta.icon as string } : null),
      })
    }
    if (record.children) out.push(...buildTabItems(record.children, path))
  }
  return out
}

/** 当前路由表下所有 tab 项，供页头 tab 栏直接消费 */
export function useRouteTabs(router: Router): ComputedRef<RouteTabItem[]> {
  return computed(() => buildTabItems(router.options.routes as readonly RouteRecordRaw[]))
}

/** 按层级展开成一级列表，用于高亮匹配等不关心嵌套的场景 */
export function flattenMenuItems(items: readonly RouteMenuItem[]): RouteMenuItem[] {
  return items.flatMap((item) => [item, ...(item.children ? flattenMenuItems(item.children) : [])])
}
