import type { ComputedRef, Ref } from 'vue'

/** 可传入原值或 ref 的参数 */
export type TourMaybeRef<T> = T | Ref<T>

/**
 * 引导步骤的内容元信息：可由 v-tour 指令携带，也可由 steps 配置覆盖，
 * 配置侧优先级更高（便于把文案集中管理）。
 */
export interface TourStepMeta {
  /** 步骤标题，透传 ElTourStep */
  title?: string
  /** 步骤描述，透传 ElTourStep；提供同名插槽时插槽优先 */
  description?: string
  /** 卡片相对目标的位置，透传 ElTourStep */
  placement?: TourPlacement
  /** 排序权重，越小越靠前，默认 0；同权重按注册先后 */
  order?: number
  /** 其余透传给 ElTourStep 的属性（mask / gap / showArrow / nextButtonProps 等） */
  stepProps?: Record<string, any>
}

/** ElTourStep 的 placement 取值 */
export type TourPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end'

/** v-tour 指令的对象写法 */
export interface TourDirectiveOptions extends TourStepMeta {
  /** 步骤标识，同一命名空间内唯一；同时作为 ElxTour 具名插槽的插槽名 */
  key: string
}

/** v-tour 指令的绑定值：字符串即 key，对象可携带文案与排序 */
export type TourDirectiveValue = string | number | TourDirectiveOptions

/** 指令在元素上标记的属性名，同时支持用属性选择器手写 target */
export const TOUR_ATTR = 'data-elx-tour'

/** 注册表内的锚点记录 */
export interface TourAnchor {
  /** 锚点自增 id */
  id: number
  /** 注册序号，用于同 order 时的稳定排序 */
  seq: number
  /** 步骤标识 */
  key: string
  /** 绑定的 DOM 节点 */
  el: HTMLElement
  /** 排序权重 */
  order: number
  /** 指令携带的元信息 */
  meta?: TourStepMeta
}

/** 注册锚点时的入参 */
export interface TourAnchorInput {
  key: string
  el: HTMLElement
  order?: number
  meta?: TourStepMeta
}

/** 一个命名空间下的锚点注册表 */
export interface TourRegistry {
  /** 命名空间名 */
  readonly name: string
  /**
   * 注册表版本号：任何注册、注销、元信息变化都会自增。
   * 依赖它可让步骤在目标元素后挂载时重新求值（详见 useTour）。
   */
  readonly revision: Readonly<Ref<number>>
  /** 注册锚点；同一元素重复注册相同 key 时原地更新 */
  add: (input: TourAnchorInput) => void
  /** 更新已注册元素的元信息，不改变其排序位置 */
  update: (el: HTMLElement, patch: Omit<TourAnchorInput, 'el'>) => void
  /** 注销元素对应的锚点 */
  remove: (el: HTMLElement) => void
  /** 该 key 当前的目标节点；未注册、已卸载或尺寸为 0（隐藏）时返回 null */
  getEl: (key: string) => HTMLElement | null
  /** 该 key 的首个锚点（用于读取元信息） */
  getAnchor: (key: string) => TourAnchor | undefined
  /** 已注册的 key，按步骤排序 */
  getKeys: () => string[]
  /** 全部锚点，按 order → 注册序号排序 */
  list: () => TourAnchor[]
  /** 手动使版本号自增（目标可见性变化等场景触发重算） */
  refresh: () => void
  /** 清空注册表 */
  clear: () => void
}

/** useTour 归一化后的单个步骤，可直接绑定 ElTourStep */
export interface TourStep extends TourStepMeta {
  /** 步骤标识 */
  key: string
  /**
   * 目标节点求值函数。每次版本号自增都会产出新的函数实例，
   * 使 ElTour 内部的 watch 能感知并重新计算遮罩位置。
   */
  target: () => HTMLElement | null
}

/** useTour 配置项 */
export interface UseTourOptions {
  /** 命名空间，对应 v-tour 的指令参数；支持 ref 动态切换 */
  ns?: TourMaybeRef<string | undefined>
  /** 按 key 索引的步骤文案配置，优先级高于指令携带的同名字段 */
  steps?: TourMaybeRef<Record<string, TourStepMeta> | undefined>
  /** 显式指定参与引导的 key 及其顺序；不传则取命名空间内全部已注册锚点 */
  keys?: TourMaybeRef<string[] | undefined>
}

/** useTour 返回值 */
export interface UseTourReturn {
  /** 当前生效的命名空间 */
  namespace: ComputedRef<string>
  /** 所属命名空间的注册表 */
  registry: () => TourRegistry
  /** 归一化后的步骤列表 */
  steps: ComputedRef<TourStep[]>
  /** 步骤总数 */
  total: ComputedRef<number>
  /** 当前尚找不到目标节点的 key（元素未挂载或不可见） */
  missing: ComputedRef<string[]>
  /** 目标是否已就绪；不传 key 时判断是否全部就绪 */
  isReady: (key?: string) => boolean
  /** 手动重算步骤（目标元素可见性变化后调用） */
  refresh: () => void
  /** 引导是否显示（不使用 ElxTour 时可直接驱动 ElTour） */
  visible: Ref<boolean>
  /** 当前步骤下标（不使用 ElxTour 时可直接驱动 ElTour） */
  current: Ref<number>
  /** 从指定步骤开始引导 */
  start: (index?: number) => void
  /** 关闭引导 */
  stop: () => void
}
