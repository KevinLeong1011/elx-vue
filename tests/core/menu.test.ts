import { describe, expect, it } from 'vitest'
import {
  buildMenuItems,
  buildMenuParentsMap,
  flattenMenuItems,
  matchMenuPath,
} from '../../src/core/router/menu'
import type { RouteMenuItem } from '../../src/core/router/types'
import type { RouteRecordRaw } from 'vue-router'

const routes = [
  {
    path: '/project',
    name: 'project',
    meta: { title: '项目管理', showAs: 'catelog' },
    children: [
      { path: 'list', name: 'project-list', meta: { title: '项目列表', showAs: 'menu' } },
      {
        path: 'archive',
        name: 'project-archive',
        meta: { title: '归档', showAs: 'catelog' },
        children: [{ path: '2024', name: 'archive-2024', meta: { title: '2024', showAs: 'menu' } }],
      },
    ],
  },
  // tab 不进菜单，但子级仍继续收集
  {
    path: '/board',
    name: 'board',
    meta: { title: '看板', showAs: 'tab' },
    children: [{ path: 'today', name: 'board-today', meta: { title: '今日', showAs: 'menu' } }],
  },
  { path: '/', name: 'home', meta: { title: '首页', showAs: 'menu' } },
] as unknown as RouteRecordRaw[]

const menus = buildMenuItems(routes)

describe('buildMenuItems', () => {
  it('按本级 meta.showAs 收集，tab 本级不占位但继续下探', () => {
    expect(menus.map((m) => m.path)).toEqual(['/project', '/board/today', '/'])
    expect(menus[1].title).toBe('今日')
  })

  it('父级路径参与拼接', () => {
    const archive = menus[0].children?.[1]
    expect(archive?.path).toBe('/project/archive')
    expect(archive?.children?.[0].path).toBe('/project/archive/2024')
  })
})

describe('matchMenuPath', () => {
  it('精确命中优先，并忽略末斜杠', () => {
    expect(matchMenuPath(menus, '/project/list')).toBe('/project/list')
    expect(matchMenuPath(menus, '/project/list/')).toBe('/project/list')
  })

  it('未进菜单的子路由退到最长前缀', () => {
    const deep: RouteMenuItem[] = [
      { routeName: 'a', path: '/project', title: 'A', kind: 'menu' },
      { routeName: 'b', path: '/project/list', title: 'B', kind: 'menu' },
    ]
    expect(matchMenuPath(deep, '/project/1024')).toBe('/project')
    expect(matchMenuPath(deep, '/project/list/1024')).toBe('/project/list')
  })

  it('首页不参与前缀匹配，无命中返回空串', () => {
    expect(matchMenuPath(menus, '/unknown')).toBe('')
    expect(matchMenuPath(menus, '/board')).toBe('')
    expect(matchMenuPath([], '/project')).toBe('')
  })
})

describe('buildMenuParentsMap', () => {
  it('记录各级祖先', () => {
    const map = buildMenuParentsMap(menus)
    expect(map.get('/project')).toEqual([])
    expect(map.get('/project/list')).toEqual(['/project'])
    expect(map.get('/project/archive/2024')).toEqual(['/project', '/project/archive'])
  })

  it('与 flattenMenuItems 覆盖同一批节点', () => {
    const map = buildMenuParentsMap(menus)
    expect([...map.keys()].sort()).toEqual(
      flattenMenuItems(menus)
        .map((i) => i.path)
        .sort(),
    )
  })
})
