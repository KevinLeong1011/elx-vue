import { toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { Router, RouteLocationRaw, LocationQuery } from 'vue-router'
import { ROUTE_NAMES, SYSTEM_ROUTE_NAMES } from './constants'
import type {
  AccessCheck,
  AccessGuardHandle,
  AccessGuardOptions,
  AccessVerdict,
  Awaitable,
  GuardRoute,
  RouteAccess,
  RouteAccessKind,
} from './types'

/* ==========================================================================
 * 路由核心 - 访问控制
 *
 * meta 声明式（access / perms / anyPerms）：access 就近继承父级、
 * 权限点沿 matched 累积；鉴权逻辑与 store 解耦，靠 AccessCheck 适配器注入。
 * ========================================================================== */

const accessDefaults: AccessGuardOptions = {
  enabled: true,
  defaultRequireAuth: true,
  login: null,
  loginRouteName: ROUTE_NAMES.login,
  home: '/',
  forbidden: { name: SYSTEM_ROUTE_NAMES.forbidden },
  redirectQueryKey: 'redirect',
}

let accessOptions: AccessGuardOptions = { ...accessDefaults }
let activeCheck: AccessCheck | null = null
let bootstrapTask: Promise<unknown> | null = null
let activeRouter: Router | undefined

/** createAppRouter 建好路由后注入，供登录页 / 403 探测用 */
export function setActiveRouter(router: Router): void {
  activeRouter = router
}

/** 当前生效的路由实例 */
export function getActiveRouter(): Router | undefined {
  return activeRouter
}

/** 配置访问控制（router 创建之后也可随时调整） */
export function configureAccessGuard(
  check?: AccessCheck,
  options: Partial<AccessGuardOptions> = {},
): void {
  if (check && check !== activeCheck) {
    activeCheck = check
    // 换了适配器（重建 router、重新登录）就要让 bootstrap 重新跑一次
    bootstrapTask = null
  }
  accessOptions = { ...accessOptions, ...options }
}

/** 临时以匿名模式放行全部鉴权，返回还原函数 */
export function bypassAccessGuard(): () => void {
  const prev = accessOptions.enabled
  accessOptions = { ...accessOptions, enabled: false }
  return () => {
    accessOptions = { ...accessOptions, enabled: prev }
  }
}

/** 登出后调用，使 bootstrap 在下次导航重新执行 */
export function invalidateAccessBootstrap(): void {
  bootstrapTask = null
}

/** 当前生效的鉴权适配器（菜单、按钮权限复用同一份数据源） */
export function useAccessCheck(): AccessCheck | null {
  return activeCheck
}

function toList(value?: string | string[]): string[] {
  if (!value) return []
  return Array.isArray(value) ? value : [value]
}

/**
 * 读 meta 链得出访问要求：
 * access 从叶子往根找第一个显式声明，没有则用全局默认；权限点沿链累积。
 */
export function resolveRouteAccess(
  route: GuardRoute,
  defaultRequireAuth: boolean = accessOptions.defaultRequireAuth,
): RouteAccess {
  const records = route.matched
  let kind: RouteAccessKind = defaultRequireAuth ? 'auth' : 'public'
  let denyTo: RouteLocationRaw | undefined
  const perms: string[] = []
  const anyPerms: string[] = []

  records.forEach((record) => {
    const meta = record.meta
    if (meta.perms) perms.push(...toList(meta.perms))
    if (meta.anyPerms) anyPerms.push(...toList(meta.anyPerms))
  })

  for (let i = records.length - 1; i >= 0; i--) {
    const meta = records[i]!.meta
    if (!meta.access) continue

    kind = meta.access
    denyTo = denyTo ?? meta.denyTo
    break
  }

  if (kind !== 'auth') return { kind, perms: [], anyPerms: [] }
  return { kind, perms, anyPerms, denyTo }
}

/** 权限点匹配：支持 '*'、'*:*:*' 超管与 'a:b:*' 前缀通配 */
export function matchPerm(code: string, owned: readonly string[]): boolean {
  if (!code) return true
  if (owned.includes('*') || owned.includes('*:*') || owned.includes('*:*:*')) return true
  return owned.some(
    (item) => item === code || (item.endsWith(':*') && code.startsWith(item.slice(0, -1))),
  )
}

async function listValue(getter?: MaybeRefOrGetter<string[] | undefined>): Promise<string[]> {
  if (!getter) return []
  return (await Promise.resolve(toValue(getter))) ?? []
}

/** 判定访问要求是否满足 */
export async function checkRouteAccess(
  access: RouteAccess,
  check: AccessCheck | null = activeCheck,
): Promise<AccessVerdict> {
  if (access.kind !== 'auth' || !check) return { ok: true }
  if (!toValue(check.isLoggedIn)) return { ok: false, reason: 'anonymous' }

  const [ownedPerms] = await Promise.all([listValue(check.perms)])
  const permHit = (code: string) =>
    check.hasPerm ? check.hasPerm(code) : matchPerm(code, ownedPerms)

  if (access.anyPerms.length) {
    const hit = (await Promise.all(access.anyPerms.map(permHit))).some(Boolean)
    if (!hit) return { ok: false, reason: 'perm', missing: access.anyPerms }
  }
  for (const code of access.perms) {
    if (!(await permHit(code))) return { ok: false, reason: 'perm', missing: [code] }
  }
  return { ok: true }
}

/** 菜单 / 按钮级复用：当前用户能否访问该路由 */
export async function canAccessRoute(route: GuardRoute): Promise<boolean> {
  if (!accessOptions.enabled) return true
  return (await checkRouteAccess(resolveRouteAccess(route))).ok
}

/** 单个权限点校验，未注册适配器时按放行处理 */
export async function hasPerm(code: string): Promise<boolean> {
  const check = activeCheck
  if (!accessOptions.enabled || !check) return true
  if (!toValue(check.isLoggedIn)) return false
  const owned = await listValue(check.perms)
  return check.hasPerm ? check.hasPerm(code) : matchPerm(code, owned)
}

/** 安装访问控制守卫；createAppRouter 会自动调用，也可单独使用 */
export function installAccessGuard(
  router: Router,
  check: AccessCheck,
  options: Partial<AccessGuardOptions> = {},
): AccessGuardHandle {
  configureAccessGuard(check, options)

  const ensureBootstrap = () => {
    if (!activeCheck?.bootstrap) return undefined
    bootstrapTask ??= Promise.resolve()
      .then(() => activeCheck!.bootstrap!())
      .catch((err) => {
        bootstrapTask = null
        throw err
      })
    return bootstrapTask
  }

  const beforeEach = async (to: GuardRoute, from: GuardRoute) => {
    const opts = accessOptions
    if (!opts.enabled || !activeCheck) return

    try {
      await ensureBootstrap()
    } catch (err) {
      console.error('[router] 用户信息初始化失败', err)
      return denyLocation(to, resolveRouteAccess(to))
    }

    const access = resolveRouteAccess(to)
    const logged = activeCheck.isLoggedIn()

    if (access.kind === 'public') return
    // 登录页：已登录直接回首页，避免来回弹
    if (access.kind === 'guest') return logged ? loginLanding(to) : undefined
    if (!logged) return loginLocation(to)

    const verdict = await checkRouteAccess(access)
    if (verdict.ok) return

    if (opts.onDenied) {
      const handled = await opts.onDenied({ to, from, access })
      if (handled === false) return false
      if (handled) return handled
    }
    return denyLocation(to, access)
  }

  router.beforeEach((to, from) => beforeEach(to, from))

  return {
    beforeEach,
    setOptions: (patch) => configureAccessGuard(undefined, patch),
    bypass: bypassAccessGuard,
    invalidate: invalidateAccessBootstrap,
  }
}

/** 登录页跳转：自动探测路由名并携带站内 redirect */
function loginLocation(to: GuardRoute): RouteLocationRaw | false {
  const opts = accessOptions
  let login = opts.login
  if (!login) {
    login = activeRouter?.hasRoute(opts.loginRouteName) ? { name: opts.loginRouteName } : null
  }
  if (!login) {
    console.warn(
      `[router] 未找到登录路由 "${opts.loginRouteName}"，请用 configureAccessGuard({ login }) 指定`,
    )
    return false
  }

  const base = typeof login === 'string' ? { path: login } : { ...login }
  // 已在登录页则放行，避免回环
  if (resolvePathOf(base) === to.path) return false

  const key = opts.redirectQueryKey
  if (!key) return base
  const query = { ...(base.query as LocationQuery | undefined), [key]: to.fullPath }
  return { ...base, query }
}

/** 已登录访问 access: 'guest' 页时的回落地址，优先用 redirect 参数 */
function loginLanding(to: GuardRoute): RouteLocationRaw {
  const redirect = sanitizeRedirect(to.query.redirect)
  if (redirect) return { path: redirect }
  return accessOptions.home
}

/** 权限不足跳转：meta.denyTo 优先，其次带 from 信息的系统 403 */
function denyLocation(to: GuardRoute, access?: RouteAccess): RouteLocationRaw | false {
  if (access?.denyTo) return access.denyTo

  const target = accessOptions.forbidden
  const name = typeof target === 'object' && 'name' in target ? String(target.name) : ''
  if (name && activeRouter?.hasRoute(name)) {
    return { name, query: { from: to.fullPath } }
  }
  return target
}

/** 解析任意位置的 path，无法解析时返回 undefined */
function resolvePathOf(location: { path?: string }): string | undefined {
  if (location.path) return location.path
  if (!activeRouter) return undefined
  try {
    return activeRouter.resolve(location as RouteLocationRaw).path
  } catch {
    return undefined
  }
}

/**
 * 校验 redirect 参数，防开放重定向：只接受站内绝对路径，
 * 排除 `//host`、`/\host` 与带协议的外链写法。
 */
export function sanitizeRedirect(raw: unknown, fallback?: string): string | undefined {
  if (typeof raw !== 'string' || !raw) return fallback
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return fallback
  if (/^[a-z][a-z\d+\-.]*:/i.test(raw)) return fallback
  return raw
}
