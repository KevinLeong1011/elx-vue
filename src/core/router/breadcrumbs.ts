import type { ComputedRef, MaybeRefOrGetter } from 'vue'
import { computed, onScopeDispose, shallowRef, toValue } from 'vue'
import { useRoute } from 'vue-router'
import type { RouteLocationRaw } from 'vue-router'
import type { BreadcrumbItem, BreadcrumbOptions, CrumbInput, GuardRoute } from './types'

/* ==========================================================================
 * 路由核心 - 面包屑
 *
 * 静态层：由路由 matched 的 meta（title / breadcrumb / icon）推导；
 * 动态层：自定义 Page 组件通过 publishPageCrumbs 发布，自动合并。
 * ========================================================================== */

const crumbDefaults: BreadcrumbOptions = {
  home: { title: '首页', to: '/' },
  showLast: true,
  linkLast: false,
  linkIntermediate: true,
  formatTitle: (title, route) => interpolate(title, route.params),
}

let crumbOptions: BreadcrumbOptions = { ...crumbDefaults }

/** 内置默认配置，业务侧可在此基础上覆盖 */
export const BREADCRUMB_DEFAULTS: BreadcrumbOptions = crumbDefaults

/** 覆盖面包屑全局配置（createAppRouter 会代为调用，也可单独使用） */
export function configureBreadcrumbs(options: Partial<BreadcrumbOptions> = {}): void {
  crumbOptions = { ...crumbOptions, ...options }
}

/** 按当前配置插值标题（面包屑与 document.title 共用） */
export function formatCrumbTitle(title: string, route: GuardRoute): string {
  return crumbOptions.formatTitle(title, route)
}

/** 入参规整为 BreadcrumbItem[] */
export function normalizeCrumbs(input: CrumbInput | CrumbInput[]): BreadcrumbItem[] {
  const list = Array.isArray(input) ? input : [input]
  return list
    .map((item) => (typeof item === 'string' ? { title: item } : item))
    .filter((item): item is BreadcrumbItem => !!item && !!item.title)
}

/** `:id` / `{id}` 形式的参数插值 */
function interpolate(text: string, params: Record<string, unknown>): string {
  if (!text) return text
  return text
    .replace(/:([A-Za-z_][\w-]*)/g, (raw, key: string) => formatParam(params[key], raw))
    .replace(/\{([\w-]+)\}/g, (raw, key: string) => formatParam(params[key], raw))
}

function formatParam(value: unknown, raw: string): string {
  if (value === undefined || value === null) return raw
  return Array.isArray(value) ? value.join(',') : String(value)
}

/** 只由路由 matched 推导的静态面包屑 */
export function resolveRouteCrumbs(route: GuardRoute): BreadcrumbItem[] {
  const records = route.matched
  const out: BreadcrumbItem[] = []
  const home = normalizeCrumbs(crumbOptions.home)

  if (home.length) out.push({ ...home[0]!, to: home[0]!.to ?? '/' })

  records.forEach((record, index) => {
    const meta = record.meta
    if (meta.breadcrumb === false) return

    const isLast = index === records.length - 1
    const path = isLast ? route.fullPath : interpolate(record.path, route.params)
    const linkTo = isLast
      ? crumbOptions.linkLast
        ? path
        : undefined
      : crumbOptions.linkIntermediate
        ? path
        : undefined

    if (Array.isArray(meta.breadcrumb)) {
      // 整段覆盖：末条落在本页，其余视为说明性层级不可点
      const list = normalizeCrumbs(meta.breadcrumb)
      list.forEach((item, offset) => {
        out.push({ ...item, to: item.to ?? (offset === list.length - 1 ? linkTo : undefined) })
      })
      return
    }

    // 纯布局层没有 title 就不占一级
    if (!meta.title) return

    out.push({
      title: crumbOptions.formatTitle(meta.title, route),
      to: linkTo,
      ...(meta.icon ? { icon: meta.icon } : null),
    })
  })

  if (!crumbOptions.showLast && out.length > 1) out.pop()

  return dedupeCrumbs(out)
}

/** 去掉连续的重复层级 */
function dedupeCrumbs(list: BreadcrumbItem[]): BreadcrumbItem[] {
  const out: BreadcrumbItem[] = []
  list.forEach((item) => {
    const prev = out[out.length - 1]
    if (prev && prev.title === item.title && crumbKey(prev.to) === crumbKey(item.to)) return
    out.push(item)
  })
  if (!crumbOptions.linkLast && out.length) delete out[out.length - 1]!.to
  return out
}

function crumbKey(to?: RouteLocationRaw): string {
  if (!to) return ''
  if (typeof to === 'string') return to
  if ('path' in to && to.path) return to.path
  if ('name' in to && to.name) return String(to.name)
  return ''
}

/* --------------------------- 动态层：自定义 Page -------------------------- */

interface CrumbSource {
  id: number
  /** 嵌套深度，越大越靠后，用于多个 Page 的排序 */
  depth: number
  /** 起始下标，支持负数（-1 表示替换末级） */
  at: number
  items: ComputedRef<BreadcrumbItem[]>
  /** 发布时所在路径，用于切页后清理 transition 期间未卸载的残留 */
  ownerPath: string
}

let crumbSeq = 0
const crumbSources = shallowRef<CrumbSource[]>([])

/**
 * 在自定义 Page 组件的 setup 中调用，把 Page 的标题发布进面包屑栈。
 * 分工：路由 meta 负责祖先层级，Page 负责自己这一段（可含动态标题，如「项目 #12 → 张三负责的项目」）。
 *
 * @param source        标题或标题数组，支持 ref / getter，值变化会同步刷新面包屑
 * @param options.at    起始替换下标，默认 -1（替换末级）；正数按静态面包屑绝对下标，越界自动收敛
 * @param options.depth 嵌套深度，默认取 matched 长度；内层 Page 传更大值即可覆盖外层
 */
export function publishPageCrumbs(
  source: MaybeRefOrGetter<CrumbInput | CrumbInput[]>,
  options: { at?: number; depth?: number } = {},
): void {
  const route = useRoute()
  const id = ++crumbSeq

  crumbSources.value = [
    ...crumbSources.value,
    {
      id,
      at: options.at ?? -1,
      depth: options.depth ?? route.matched.length,
      items: computed(() => normalizeCrumbs(toValue(source))),
      ownerPath: route.path,
    },
  ]

  onScopeDispose(() => {
    crumbSources.value = crumbSources.value.filter((item) => item.id !== id)
  })
}

/** 当前面包屑（静态层 + Page 动态层合并结果） */
export function useBreadcrumbs(
  route: GuardRoute | ComputedRef<GuardRoute> = useRoute(),
): ComputedRef<BreadcrumbItem[]> {
  const current = computed(() => toValue(route))
  return computed(() => mergeCrumbs(resolveRouteCrumbs(current.value), crumbSources.value))
}

/** 非组件场景（守卫、埋点）直接取一次 */
export function getBreadcrumbs(route: GuardRoute): BreadcrumbItem[] {
  return mergeCrumbs(resolveRouteCrumbs(route), crumbSources.value)
}

/** 清空所有 Page 发布记录（单测 / 路由整体重建场景） */
export function resetPageCrumbs(): void {
  crumbSources.value = []
}

/** 切页后清理不属于指定路径的残留发布（createAppRouter 的 afterEach 会自动调用，也可手动使用） */
export function prunePageCrumbs(path: string): void {
  const kept = crumbSources.value.filter((item) => item.ownerPath === path)
  if (kept.length !== crumbSources.value.length) crumbSources.value = kept
}

function mergeCrumbs(base: BreadcrumbItem[], sources: CrumbSource[]): BreadcrumbItem[] {
  return [...sources]
    .sort((a, b) => a.depth - b.depth || a.id - b.id)
    .reduce<BreadcrumbItem[]>((acc, src) => {
      const items = src.items.value
      if (!items.length) return acc
      const at = src.at < 0 ? Math.max(0, acc.length + src.at) : Math.min(src.at, acc.length)
      const patch = items.map((item, offset) => ({
        ...item,
        // Page 只改标题时沿用被覆盖层级的跳转，避免出现不可点的中间层
        to: item.to ?? acc[at + offset]?.to,
      }))
      return [...acc.slice(0, at), ...patch]
    }, base)
}
