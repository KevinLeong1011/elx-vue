import type { MaybeRefOrGetter } from 'vue'
import type {
  LocationQuery,
  RouteLocationRaw,
  RouteRecordRaw,
  RouterHistory,
  RouterScrollBehavior,
} from 'vue-router'
import type { RouteLocationNormalized, RouteLocationNormalizedLoaded, RouteMeta } from 'vue-router'

/** 守卫内 to 与已加载路由两种位置对象的并集 */
export type GuardRoute = RouteLocationNormalized | RouteLocationNormalizedLoaded

/* ==========================================================================
 * 路由核心 - 公共类型
 *
 * 对 vue-router 的 RouteMeta 做模块增强：只要业务侧从 'elx-vue' 导入本模块
 * 任意 API，扩展即在全项目生效。若只想引入类型，可写
 * `import type { ... } from 'elx-vue'` 或确保模块被至少引用一次。
 * ========================================================================== */

declare module 'vue-router' {
  interface RouteMeta {
    /** 页面标题，用于面包屑与 document.title，支持 `:param` / `{param}` 插值 */
    title?: string
    /** 图标名（菜单、面包屑自取） */
    icon?: string
    /**
     * 面包屑控制：
     * - false        隐藏本级（纯布局层常用）
     * - CrumbInput[] 整段覆盖本级，可一次写多级，如 ['项目管理', '项目详情']
     */
    breadcrumb?: false | CrumbInput[]
    /**
     * 访问要求，就近继承父级（标在父级即整个子树生效）：
     * - public 匿名可访问，已登录也能停留在本页
     * - guest  仅未登录可访问（登录 / 注册页），已登录访问会自动跳回首页
     * - auth   需要登录，并继续校验 perms / anyPerms
     *
     * 未标记时由 defaultRequireAuth 决定：true（白名单模式）按 auth，false 按 public。
     */
    access?: RouteAccessKind
    /** 需要全部命中的权限点 */
    perms?: string | string[]
    /** 命中其一即可的权限点 */
    anyPerms?: string | string[]
    /** 本级权限不足时的跳转目标，覆盖全局 forbidden */
    denyTo?: RouteLocationRaw
    /** 是否参与 keep-alive 缓存 */
    keepAlive?: boolean
    /**
     * 显示形态：
     * - catelog 侧栏/顶部菜单中的分组节点（el-sub-menu）
     * - menu    侧栏/顶部菜单中的叶子项（el-menu-item），默认
     * - tab     不进菜单，在页头以路由 tab 呈现（详情页/子页常用）
     */
    showAs?: 'catelog' | 'menu' | 'tab'
  }
}

/** 一条面包屑 */
export interface BreadcrumbItem {
  title: string
  /** 有值表示可点击；缺省为纯文本（一般是末级当前页） */
  to?: RouteLocationRaw
  icon?: string
  /** 业务自定义附加数据 */
  data?: unknown
}

/** 面包屑入参，字符串是 { title } 的语法糖 */
export type CrumbInput = string | BreadcrumbItem | null | undefined | false

/** 访问要求：public 匿名可访问 / guest 仅未登录 / auth 需登录 */
export type RouteAccessKind = 'public' | 'guest' | 'auth'

/** meta.showAs 联合，路由菜单独有的两态另起别名便于渲染判定 */
export type RouteShowAs = NonNullable<RouteMeta['showAs']>
export type RouteMenuKind = Extract<RouteShowAs, 'catelog' | 'menu'>

/** 一条菜单项，由路由记录推导 */
export interface RouteMenuItem {
  routeName: string
  /** 完整路径，用作 el-menu 的 index */
  path: string
  /** 菜单显示名，取自 meta.title */
  title: string
  /** 图标名，取自 meta.icon */
  icon?: string
  /** 渲染形态：catelog → el-sub-menu（分组），menu → el-menu-item（叶子） */
  kind: RouteMenuKind
  /** 递归收集到的子级菜单项（catelog / menu），没有则为空 */
  children?: RouteMenuItem[]
}

/** 一条页头路由 tab，由 meta.showAs==='tab' 的记录推导 */
export interface RouteTabItem {
  routeName: string
  /** 完整路径 */
  path: string
  /** tab 标题，取自 meta.title */
  title: string
  /** 图标名，取自 meta.icon */
  icon?: string
}

/** 解析后的访问要求 */
export interface RouteAccess {
  kind: RouteAccessKind
  /** 需全部命中 */
  perms: string[]
  /** 命中其一即可 */
  anyPerms: string[]
  /** 拒绝时的跳转覆盖 */
  denyTo?: RouteLocationRaw
}

/** 鉴权适配器：把 router 与具体 store 解耦 */
export interface AccessCheck {
  /** 是否已登录，可直接传 store 的 computed */
  isLoggedIn: () => boolean
  /** 权限点全集；未提供 hasPerm 时用于校验 */
  perms?: MaybeRefOrGetter<string[] | undefined>
  /** 自定义权限点校验 */
  hasPerm?: (code: string) => Awaitable<boolean>
  /**
   * 首次导航前的一次性初始化（如刷新后恢复用户信息与权限）。
   * 并发共享同一个 Promise，失败后清空以便下次导航重试。
   */
  bootstrap?: () => Awaitable<unknown>
}

/** 访问控制守卫配置 */
export interface AccessGuardOptions {
  /** 总开关，false 时全部放行（演示 / 开发模式） */
  enabled: boolean
  /** 未标记 meta.access 的路由是否默认要求登录，默认 true（白名单模式） */
  defaultRequireAuth: boolean
  /** 登录页；缺省时按 loginRouteName 自动探测 */
  login: RouteLocationRaw | null
  /** 登录路由名，默认 'login' */
  loginRouteName: string
  /** 登录后落地页，默认 '/' */
  home: RouteLocationRaw
  /** 权限不足落地页，默认系统 403 */
  forbidden: RouteLocationRaw
  /** redirect query 键名，false 表示不携带，默认 'redirect' */
  redirectQueryKey: string | false
  /**
   * 已登录但权限不足时的兜底：返回 false 取消导航，返回 Location 跳指定页，
   * 不返回则走 meta.denyTo / 全局 forbidden。
   */
  onDenied?: (ctx: {
    to: GuardRoute
    from: GuardRoute
    access: RouteAccess
  }) => Awaitable<RouteLocationRaw | false | void>
}

/** installAccessGuard 返回值 */
export interface AccessGuardHandle {
  beforeEach: (
    to: RouteLocationNormalized,
    from: RouteLocationNormalizedLoaded,
  ) => Awaitable<RouteLocationRaw | false | void>
  setOptions: (patch: Partial<AccessGuardOptions>) => void
  bypass: () => () => void
  invalidate: () => void
}

/** 访问判定结果 */
export interface AccessVerdict {
  ok: boolean
  reason?: 'anonymous' | 'perm'
  missing?: string[]
}

/** 面包屑全局配置 */
export interface BreadcrumbOptions {
  /** 根节点，传 false 关闭，默认「首页」 */
  home: CrumbInput
  /** 是否展示末级（当前页），默认 true */
  showLast: boolean
  /** 末级是否可点击，默认 false */
  linkLast: boolean
  /** 中间层级是否可点击，默认 true */
  linkIntermediate: boolean
  /** 标题插值，默认把 `:id` / `{id}` 替换为路由参数 */
  formatTitle: (title: string, route: GuardRoute) => string
}

/** createAppRouter 配置 */
export interface AppRouterOptions {
  /** 业务路由，由业务侧提供 */
  routes: Readonly<RouteRecordRaw[]>
  /** 异常路由（403/404/500 + 通配兜底），传 false 关闭；页面组件由业务侧提供 */
  systemRoutes?: Readonly<RouteRecordRaw[]> | false
  /** 自定义 history，优先级高于 base */
  history?: RouterHistory
  /** 部署基础路径，一般传 import.meta.env.BASE_URL */
  base?: string
  /** 传 false 关闭默认滚动行为 */
  scrollBehavior?: RouterScrollBehavior | false
  /** 鉴权适配器，不传则不安装访问控制守卫 */
  auth?: AccessCheck
  access?: Partial<AccessGuardOptions>
  breadcrumb?: Partial<BreadcrumbOptions>
  /** document.title 维护 */
  title?: { enable?: boolean; template?: (title: string, to: GuardRoute) => string }
  /** 导航异常回调，缺省时仅打印 */
  onError?: (error: unknown, to: GuardRoute, from: GuardRoute) => void
  /** 发版后旧 chunk 加载失败时整页刷新一次，默认开启 */
  recoverChunkError?: boolean
}

/** 守卫内可等待返回 */
export type Awaitable<T> = T | PromiseLike<T>

/** query 位置参数类型引用（便于业务侧标注） */
export type { LocationQuery }
