import { computed, toValue } from 'vue'
import type { ComputedRef, MaybeRefOrGetter } from 'vue'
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

/** 去掉末斜杠，避免 /project/ 与 /project 判定不一致 */
function normalizeMenuPath(path: string): string {
  return path.replace(/\/+$/, '') || '/'
}

/**
 * 当前路径对应应高亮的菜单 path：先取精确匹配，再退到最长前缀，
 * 让 /project/1024 这类未进菜单的子路由仍归属它所在的菜单项。无命中返回 ''。
 */
export function matchMenuPath(
  items: readonly RouteMenuItem[],
  currentPath: string
): string {
  const current = normalizeMenuPath(currentPath)
  const list = flattenMenuItems(items)
  if (list.some((item) => normalizeMenuPath(item.path) === current)) return current

  let best = ''
  for (const item of list) {
    const path = normalizeMenuPath(item.path)
    if (!path || path === '/') continue
    if (current.startsWith(`${path}/`) && path.length > best.length) best = path
  }
  return best
}

/** 当前路径对应应高亮的菜单 path（响应式，跟随路由变化） */
export function useActiveMenuPath(
  items: MaybeRefOrGetter<RouteMenuItem[]>,
  currentPath: MaybeRefOrGetter<string>
): ComputedRef<string> {
  return computed(() => matchMenuPath(toValue(items), toValue(currentPath)))
}

/** 菜单项 path -> 祖先分组 path 列表，供自动展开父级 */
export function buildMenuParentsMap(
  items: readonly RouteMenuItem[]
): Map<string, string[]> {
  const map = new Map<string, string[]>()
  const walk = (list: readonly RouteMenuItem[], parents: string[]) => {
    for (const item of list) {
      map.set(item.path, parents)
      if (item.children?.length) walk(item.children, [...parents, item.path])
    }
  }
  walk(items, [])
  return map
}
