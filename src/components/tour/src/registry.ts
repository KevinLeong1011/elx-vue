import { shallowRef } from 'vue'
import type { TourAnchor, TourAnchorInput, TourRegistry, TourStepMeta } from './types'
import { TOUR_ATTR } from './types'

/** 未显式指定命名空间时使用的名称 */
export const DEFAULT_TOUR_NAMESPACE = 'default'

/** 按命名空间存放的注册表集合 */
const registries = new Map<string, TourRegistry>()

let anchorId = 0
let anchorSeq = 0

/** 节点是否已连接且具备可用尺寸（隐藏元素的 rect 全为 0，会让遮罩塌成一个点） */
function isUsable(el: HTMLElement): boolean {
  if (!el.isConnected) return false
  const rect = el.getBoundingClientRect()
  return rect.width > 0 || rect.height > 0
}

/** 元信息是否等价，用于避免指令 updated 频繁触发重算 */
function isSameMeta(a?: TourStepMeta, b?: TourStepMeta): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return (
    a.title === b.title &&
    a.description === b.description &&
    a.placement === b.placement &&
    JSON.stringify(a.stepProps ?? null) === JSON.stringify(b.stepProps ?? null)
  )
}

/**
 * 创建一个命名空间注册表
 *
 * 同一 key 允许多个元素注册（v-for 场景），取目标时优先返回可见节点。
 */
export function createTourRegistry(name: string): TourRegistry {
  /** key -> 锚点列表（按注册先后） */
  const groups = new Map<string, TourAnchor[]>()
  /** 元素 -> 锚点，用于指令卸载时反查 */
  const byElement = new WeakMap<HTMLElement, TourAnchor>()
  const revision = shallowRef(0)

  function bump() {
    revision.value += 1
  }

  function sortAnchors(list: TourAnchor[]): TourAnchor[] {
    return [...list].sort((a, b) => a.order - b.order || a.seq - b.seq)
  }

  function add(input: TourAnchorInput): void {
    const existed = byElement.get(input.el)
    // 同一元素重复注册同一 key（指令 updated 重入）时原地更新，保住原排序位置
    if (existed) {
      if (existed.key === input.key) {
        update(input.el, input)
        return
      }
      remove(input.el)
    }
    const anchor: TourAnchor = {
      id: ++anchorId,
      seq: ++anchorSeq,
      key: input.key,
      el: input.el,
      order: input.order ?? 0,
      meta: input.meta,
    }
    const list = groups.get(anchor.key)
    if (list) list.push(anchor)
    else groups.set(anchor.key, [anchor])
    byElement.set(input.el, anchor)
    input.el.setAttribute(TOUR_ATTR, anchor.key)
    bump()
  }

  function update(el: HTMLElement, patch: Omit<TourAnchorInput, 'el'>): void {
    const anchor = byElement.get(el)
    if (!anchor) return
    const nextOrder = patch.order ?? 0
    if (nextOrder !== anchor.order || !isSameMeta(anchor.meta, patch.meta)) {
      anchor.order = nextOrder
      anchor.meta = patch.meta
      el.setAttribute(TOUR_ATTR, anchor.key)
      bump()
    }
  }

  function remove(el: HTMLElement): void {
    const anchor = byElement.get(el)
    if (!anchor) return
    const list = groups.get(anchor.key)
    if (list) {
      const index = list.indexOf(anchor)
      if (index > -1) list.splice(index, 1)
      if (!list.length) groups.delete(anchor.key)
    }
    byElement.delete(el)
    if (el.getAttribute(TOUR_ATTR) === anchor.key) el.removeAttribute(TOUR_ATTR)
    bump()
  }

  function getEl(key: string): HTMLElement | null {
    const list = groups.get(key)
    if (!list || !list.length) return null
    // 同一 key 命中多个元素（v-for）时取首个已连接且尺寸的节点
    for (const anchor of sortAnchors(list)) {
      if (isUsable(anchor.el)) return anchor.el
    }
    // 均不可用：返回 null 让 ElTour 退化为居中卡片，避免 0 尺寸遮罩贴在页面左上角
    return null
  }

  function getAnchor(key: string): TourAnchor | undefined {
    const list = groups.get(key)
    return list && list.length ? sortAnchors(list)[0] : undefined
  }

  function list(): TourAnchor[] {
    return sortAnchors([...groups.values()].flat())
  }

  function getKeys(): string[] {
    return list()
      .map((anchor) => anchor.key)
      .filter(unique)
  }

  function unique(key: string, index: number, arr: string[]): boolean {
    return arr.indexOf(key) === index
  }

  function clear(): void {
    if (!groups.size) return
    groups.clear()
    bump()
  }

  return {
    name,
    revision,
    add,
    update,
    remove,
    getEl,
    getAnchor,
    getKeys,
    list,
    refresh: bump,
    clear,
  }
}

/**
 * 取得（不存在则创建）指定命名空间的注册表
 */
export function getTourRegistry(name: string = DEFAULT_TOUR_NAMESPACE): TourRegistry {
  let registry = registries.get(name)
  if (!registry) {
    registry = createTourRegistry(name)
    registries.set(name, registry)
  }
  return registry
}

/** 移除命名空间注册表，用于测试或页面级彻底重置 */
export function removeTourRegistry(name: string): void {
  const registry = registries.get(name)
  if (!registry) return
  registry.clear()
  registries.delete(name)
}
