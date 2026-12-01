import { createRouter, createWebHistory } from 'vue-router'
import type { Router, RouteRecordRaw, RouterScrollBehavior } from 'vue-router'
import { installAccessGuard, setActiveRouter } from './access'
import { configureBreadcrumbs, formatCrumbTitle, prunePageCrumbs } from './breadcrumbs'
import { patchHistoryApi } from './history-patch'
import { SYSTEM_ROUTE_NAMES } from './constants'
import type { AppRouterOptions, GuardRoute } from './types'

/* ==========================================================================
 * 路由核心 - 装配
 *
 * 能力：
 *   1. 权限：meta 声明式（access / perms / anyPerms），鉴权与 store 解耦。
 *   2. 匿名可控：默认「白名单模式」，可切「宽松模式」或运行时 bypass。
 *   3. 面包屑：路由静态层 + Page 动态层自动合并，支持参数插值。
 *   4. 异常路由：由业务侧提供页面组件后经 systemRoutes 传入（见 ./constants 命名约定）。
 *   5. 菜单：buildMenuItems 从路由表推导（见 ./menu）。
 *
 * 用法（业务 src/router/index.ts）：
 *   import { createAppRouter } from 'elx-vue'
 *   import { routes } from './routes'
 *   import { useAppStore } from '@shared/stores/app'
 *
 *   const router = createAppRouter({
 *     routes,
 *     base: import.meta.env.BASE_URL,
 *     // 异常页组件由业务侧提供，命名沿用 SYSTEM_ROUTE_NAMES
 *     systemRoutes: [
 *       { path: '/403', name: SYSTEM_ROUTE_NAMES.forbidden, component: Exception403, meta: { access: 'public', breadcrumb: false } },
 *       // ... 404 / 500
 *     ],
 *     // 可选：注入鉴权适配器（AccessCheck），不传则不安装访问控制守卫
 *     auth: {
 *       isLoggedIn: () => useAppStore().logged,
 *       perms: () => useAppStore().permCodes,
 *       bootstrap: () => useAppStore().restore()  // 刷新后恢复用户信息，只执行一次
 *     },
 *     title: { template: (t) => (t ? `${t} - ${useAppStore().appName}` : useAppStore().appName) }
 *   })
 *   app.use(router)
 * ========================================================================== */

/**
 * 默认异常路由兜底：未匹配统一落到 404（SYSTEM_ROUTE_NAMES.notFound），
 * 并保留原始地址便于排查。业务侧未传 systemRoutes 时启用。
 */
export const defaultSystemRoutes: RouteRecordRaw[] = [
  {
    path: '/:pathMatch(.*)*',
    name: 'sysUnmatched',
    redirect: (to) => ({ name: SYSTEM_ROUTE_NAMES.notFound, query: { from: to.fullPath } }),
  },
]

const defaultScrollBehavior: RouterScrollBehavior = (to, _from, saved) =>
  to.hash ? { el: to.hash, behavior: 'smooth' } : (saved ?? { top: 0 })

/** 取叶子级 meta */
function leafMeta(route: GuardRoute) {
  return route.matched[route.matched.length - 1]?.meta
}

/**
 * 创建应用路由：合并业务/异常路由，安装鉴权、标题、面包屑与异常兜底守卫。
 */
export function createAppRouter(options: AppRouterOptions): Router {
  const {
    routes,
    systemRoutes: builtIn = defaultSystemRoutes,
    base,
    history,
    breadcrumb,
    title = {},
    recoverChunkError = true,
  } = options

  configureBreadcrumbs(breadcrumb)
  patchHistoryApi()

  const router = createRouter({
    history: history ?? createWebHistory(base ?? '/'),
    scrollBehavior:
      options.scrollBehavior === false
        ? undefined
        : (options.scrollBehavior ?? defaultScrollBehavior),
    routes: [...routes, ...(builtIn === false ? [] : builtIn)],
  })

  setActiveRouter(router)

  if (options.auth) installAccessGuard(router, options.auth, options.access)

  // document.title
  if (title.enable !== false) {
    router.afterEach((to) => {
      if (typeof document === 'undefined') return
      const meta = leafMeta(to)
      if (!meta?.title) return
      const text = formatCrumbTitle(meta.title, to)
      document.title = title.template ? title.template(text, to) : text
    })
  }

  // 面包屑：清理上一页残留的动态发布
  router.afterEach((to) => prunePageCrumbs(to.path))

  // 异常兜底
  router.onError((error, to) => {
    if (recoverChunkError && isChunkError(error) && markChunkReload()) {
      console.log('chunk error, reloading...')
      window.location.reload()
      return
    }
    if (options.onError) {
      options.onError(error, to, router.currentRoute.value)
      return
    }
    console.error('[router] 导航异常', error)
  })

  return router
}

/** 懒加载 chunk 失效（发版后旧页面命中已删除的 hash 文件） */
function isChunkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '')
  return /dynamically imported module|Importing a module script failed|Failed to fetch|ChunkLoadError|error loading dynamically imported/i.test(
    message,
  )
}

const RELOAD_FLAG = 'elx:chunk-reload'

/** 60s 内只允许因 chunk 失败自动刷新一次，避免循环刷新 */
function markChunkReload(): boolean {
  const now = Date.now()
  let last = 0
  try {
    last = Number(sessionStorage.getItem(RELOAD_FLAG)) || 0
  } catch {
    /* ignore */
  }
  if (last && now - last < 60_000) return false
  try {
    sessionStorage.setItem(RELOAD_FLAG, String(now))
  } catch {
    /* ignore */
  }
  return true
}
