import { shallowRef } from 'vue'
import type { AnchorMeta, AnchorRegistry, AnchorTarget, AnchorTargetInput } from './types'
import { ANCHOR_ATTR } from './types'

/** 未显式指定命名空间时使用的名称 */
export const DEFAULT_ANCHOR_NAMESPACE = 'default'

/** 按命名空间存放的注册表集合 */
const registries = new Map<string, AnchorRegistry>()

let targetId = 0
let targetSeq = 0

/** 节点是否已连接且具备可用尺寸（隐藏元素的 rect 全为 0，滚动定位会失效） */
export function isAnchorUsable(el: HTMLElement): boolean {
  if (!el.isConnected) return false
  const rect = el.getBoundingClientRect()
  return rect.width > 0 || rect.height > 0
}

/** 元信息是否等价，用于避免指令 updated 频繁触发重算 */
function isSameMeta(a?: AnchorMeta, b?: AnchorMeta): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return a.title === b.title && a.order === b.order && a.level === b.level
}

/**
 * 创建一个命名空间注册表
 *
 * 同一 key 允许多个元素注册（v-for 场景），取目标时优先返回可见节点。
 */
export function createAnchorRegistry(name: string): AnchorRegistry {
  /** key -> 锚点列表（按注册先后） */
  const groups = new Map<string, AnchorTarget[]>()
  /** 元素 -> 锚点，用于指令卸载时反查 */
  const byElement = new WeakMap<HTMLElement, AnchorTarget>()
  const revision = shallowRef(0)

  function bump() {
    revision.value += 1
  }

  function sortTargets(list: AnchorTarget[]): AnchorTarget[] {
    return [...list].sort((a, b) => a.order - b.order || a.seq - b.seq)
  }

  function add(input: AnchorTargetInput): void {
    const existed = byElement.get(input.el)
    // 同一元素重复注册同一 key（指令 updated 重入）时原地更新，保住原排序位置
    if (existed) {
      if (existed.key === input.key) {
        update(input.el, input)
        return
      }
      remove(input.el)
    }
    const target: AnchorTarget = {
      id: ++targetId,
      seq: ++targetSeq,
      key: input.key,
      el: input.el,
      order: input.order ?? 0,
      meta: input.meta,
    }
    const list = groups.get(target.key)
    if (list) list.push(target)
    else groups.set(target.key, [target])
    byElement.set(input.el, target)
    input.el.setAttribute(ANCHOR_ATTR, target.key)
    bump()
  }

  function update(el: HTMLElement, patch: Omit<AnchorTargetInput, 'el'>): void {
    const target = byElement.get(el)
    if (!target) return
    const nextOrder = patch.order ?? 0
    if (nextOrder !== target.order || !isSameMeta(target.meta, patch.meta)) {
      target.order = nextOrder
      target.meta = patch.meta
      el.setAttribute(ANCHOR_ATTR, target.key)
      bump()
    }
  }

  function remove(el: HTMLElement): void {
    const target = byElement.get(el)
    if (!target) return
    const list = groups.get(target.key)
    if (list) {
      const index = list.indexOf(target)
      if (index > -1) list.splice(index, 1)
      if (!list.length) groups.delete(target.key)
    }
    byElement.delete(el)
    if (el.getAttribute(ANCHOR_ATTR) === target.key) el.removeAttribute(ANCHOR_ATTR)
    bump()
  }

  function getEl(key: string): HTMLElement | null {
    const list = groups.get(key)
    if (!list || !list.length) return null
    // 同一 key 命中多个元素（v-for）时取首个已连接且有尺寸的节点
    for (const target of sortTargets(list)) {
      if (isAnchorUsable(target.el)) return target.el
    }
    return null
  }

  function getAnchor(key: string): AnchorTarget | undefined {
    const list = groups.get(key)
    return list && list.length ? sortTargets(list)[0] : undefined
  }

  function list(): AnchorTarget[] {
    return sortTargets([...groups.values()].flat())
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
    list,
    refresh: bump,
    clear,
  }
}

/**
 * 取得（不存在则创建）指定命名空间的注册表
 */
export function getAnchorRegistry(name: string = DEFAULT_ANCHOR_NAMESPACE): AnchorRegistry {
  let registry = registries.get(name)
  if (!registry) {
    registry = createAnchorRegistry(name)
    registries.set(name, registry)
  }
  return registry
}

/** 移除命名空间注册表，用于测试或页面级彻底重置 */
export function removeAnchorRegistry(name: string): void {
  const registry = registries.get(name)
  if (!registry) return
  registry.clear()
  registries.delete(name)
}
