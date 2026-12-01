import type { ComputedRef, Ref } from 'vue'

/** 可传入原值或 ref 的参数 */
export type AnchorMaybeRef<T> = T | Ref<T>

/** 指令在元素上标记的属性名，同时支持用属性选择器手写定位目标 */
export const ANCHOR_ATTR = 'data-elx-anchor'

/**
 * v-anchor 指令携带的元信息：决定导航项的展示文案与排序，
 * 与 tour 的 TourStepMeta 同构，让「目标侧声明」成为唯一数据源。
 */
export interface AnchorMeta {
  /** 导航项标题，缺省回退为 key */
  title?: string
  /** 排序权重，越小越靠前，默认 0；同权重按注册先后 */
  order?: number
  /** 层级，1 为一级项，2 为缩进的二级项 */
  level?: 1 | 2
}

/** 注册表内的锚点记录 */
export interface AnchorTarget {
  /** 锚点自增 id */
  id: number
  /** 注册序号，用于同 order 时的稳定排序 */
  seq: number
  /** 锚点标识 */
  key: string
  /** 绑定的 DOM 节点 */
  el: HTMLElement
  /** 排序权重 */
  order: number
  /** 指令携带的元信息 */
  meta?: AnchorMeta
}

/** 注册锚点时的入参 */
export interface AnchorTargetInput {
  key: string
  el: HTMLElement
  order?: number
  meta?: AnchorMeta
}

/** 一个命名空间下的锚点注册表 */
export interface AnchorRegistry {
  /** 命名空间名 */
  readonly name: string
  /**
   * 注册表版本号：任何注册、注销、元信息变化都会自增。
   * 依赖它可让导航项在目标元素后挂载/卸载时重新求值（详见 useAnchor）。
   */
  readonly revision: Readonly<Ref<number>>
  /** 注册锚点；同一元素重复注册相同 key 时原地更新 */
  add: (input: AnchorTargetInput) => void
  /** 更新已注册元素的元信息，不改变其排序位置 */
  update: (el: HTMLElement, patch: Omit<AnchorTargetInput, 'el'>) => void
  /** 注销元素对应的锚点 */
  remove: (el: HTMLElement) => void
  /** 该 key 当前的目标节点；未注册、已卸载或尺寸为 0（隐藏）时返回 null */
  getEl: (key: string) => HTMLElement | null
  /** 该 key 的首个锚点（用于读取元信息） */
  getAnchor: (key: string) => AnchorTarget | undefined
  /** 全部锚点，按 order → 注册序号排序 */
  list: () => AnchorTarget[]
  /** 手动使版本号自增（布局变化、目标可见性变化等场景触发重算） */
  refresh: () => void
  /** 清空注册表 */
  clear: () => void
}

/** v-anchor 指令的对象写法 */
export interface AnchorDirectiveOptions extends AnchorMeta {
  /** 锚点标识，同一命名空间内唯一 */
  key: string
}

/** v-anchor 指令的绑定值：字符串即 key，对象可携带标题与排序 */
export type AnchorDirectiveValue = string | number | AnchorDirectiveOptions

/** useAnchor 归一化后的导航项，可直接渲染链接列表 */
export interface AnchorLink {
  /** 锚点标识 */
  key: string
  /** 展示标题（meta.title 缺省时回退 key） */
  title: string
  /** 层级 */
  level: number
  /** 排序权重 */
  order: number
  /** 目标节点 */
  el: HTMLElement
}

/** useAnchor 配置项 */
export interface UseAnchorOptions {
  /** 命名空间，对应 v-anchor 的指令参数；支持 ref 动态切换 */
  ns?: AnchorMaybeRef<string | undefined>
  /** 滚动容器元素或选择器；不传则从锚点向上自动探测最近的可滚动祖先 */
  container?: AnchorMaybeRef<HTMLElement | string | undefined>
  /** 吸顶修正：容器顶部被固定头部遮挡的高度，单位 px，默认 0 */
  offset?: AnchorMaybeRef<number>
}

/** useAnchor 返回值 */
export interface UseAnchorReturn {
  /** 当前生效的命名空间 */
  namespace: ComputedRef<string>
  /** 所属命名空间的注册表 */
  registry: () => AnchorRegistry
  /** 归一化后的导航项列表（按 order → 注册序号） */
  links: ComputedRef<AnchorLink[]>
  /** 实际生效的滚动容器（自动探测或显式传入） */
  containerEl: ComputedRef<HTMLElement | null>
  /** 当前激活的锚点 key */
  active: Ref<string>
  /** 滚动到指定锚点 */
  scrollTo: (key: string) => void
  /** 手动重算高亮（布局变化、容器内容尺寸变化后调用） */
  refresh: () => void
}
