import { computed, onScopeDispose, ref, unref, watch } from 'vue'
import { DEFAULT_ANCHOR_NAMESPACE, getAnchorRegistry, isAnchorUsable } from './registry'
import type { AnchorLink, AnchorRegistry, UseAnchorOptions, UseAnchorReturn } from './types'

/** 页面根滚动节点（document.scrollingElement 在部分 Safari 下为 body，统一兜底到 html） */
function getRootScroller(): HTMLElement {
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement
}

/** 节点是否为可纵向滚动的容器（滚动条真实存在才算，避免命中 overflow 但无滚动的盒子） */
function isScrollable(node: HTMLElement): boolean {
  const { overflowY } = getComputedStyle(node)
  if (overflowY !== 'auto' && overflowY !== 'scroll' && overflowY !== 'overlay') return false
  return node.scrollHeight > node.clientHeight + 1
}

/**
 * 滚动位置求值的基准线：容器顶边的视口坐标。
 * 页面根滚动器以视口顶部（0）为基准。
 */
function getContainerTop(container: HTMLElement): number {
  return container === getRootScroller() ? 0 : container.getBoundingClientRect().top
}

/**
 * 由 useAnchor 收集到的锚点建立 IntersectionObserver：
 * 目标可见性变化（懒渲染完成、Tab 切走 display:none 等）往往不伴随滚动事件，
 * 借 IO 回调补一次注册表版本自增，让导航列表与高亮态重新求值。
 */

/**
 * 把 v-anchor 指令登记的锚点归一化为导航数据，并驱动 scroll-spy 高亮
 *
 * 全部状态由注册表 + 容器滚动自动推导，无需手写 id / href 配对：
 * - 容器未显式指定时，从首个锚点向上探测最近的可滚动祖先，兜底页面根滚动器；
 * - 高亮判定按「目标顶边越过 容器顶部 + offset 基准线」取最后一项；
 * - 点击滚动自动减掉 offset，期间短暂锁定 spy 避免平滑滚动过程高亮抖动。
 *
 * @example
 * const { links, active, scrollTo } = useAnchor({ ns: 'doc', offset: 56 })
 */
export function useAnchor(options: UseAnchorOptions = {}): UseAnchorReturn {
  const namespace = computed(() => {
    const ns = unref(options.ns)
    return ns ? String(ns) : DEFAULT_ANCHOR_NAMESPACE
  })

  const offset = computed(() => {
    const v = Number(unref(options.offset))
    return Number.isFinite(v) && v > 0 ? v : 0
  })

  const active = ref('')

  function registry(): AnchorRegistry {
    return getAnchorRegistry(namespace.value)
  }

  const links = computed<AnchorLink[]>(() => {
    const store = registry()
    // 读取版本号建立依赖：注册表变动时让导航重新求值
    void store.revision.value
    const seen = new Set<string>()
    const result: AnchorLink[] = []
    for (const target of store.list()) {
      // 同一 key 多个元素（v-for）只出一个导航项
      if (!target.key || seen.has(target.key)) continue
      seen.add(target.key)
      result.push({
        key: target.key,
        title: target.meta?.title ?? target.key,
        level: target.meta?.level ?? 1,
        order: target.order,
        el: target.el,
      })
    }
    return result
  })

  const containerEl = computed<HTMLElement | null>(() => {
    const store = registry()
    void store.revision.value
    void links.value
    const custom = unref(options.container)
    if (typeof custom === 'string') {
      const found = document.querySelector<HTMLElement>(custom)
      if (found) return found
    } else if (custom instanceof HTMLElement) {
      return custom
    }
    // 从首个可用锚点向上找最近的可滚动祖先
    const first = links.value.find((link) => isAnchorUsable(link.el))
    let node = first?.el.parentElement ?? null
    while (node && node !== document.body && node !== document.documentElement) {
      if (isScrollable(node)) return node
      node = node.parentElement
    }
    return getRootScroller()
  })

  /** 点击滚动后的锁定期，期间暂停 spy，避免平滑滚动中途高亮回跳 */
  let lockUntil = 0
  let lockTimer = 0

  function computeActive(): void {
    if (Date.now() < lockUntil) return
    const container = containerEl.value
    // 依赖注册表版本：目标卸载后重算，目标隐藏（rect 为 0）时跳过
    void registry().revision.value
    const list = links.value.filter((link) => isAnchorUsable(link.el))
    if (!container || !list.length) return

    const base = getContainerTop(container) + offset.value
    // 按文档位置排序后，取最后一个「顶边已越过基准线」的锚点
    const ordered = [...list].sort(
      (a, b) => a.el.getBoundingClientRect().top - b.el.getBoundingClientRect().top,
    )
    let index = 0
    for (let i = 0; i < ordered.length; i += 1) {
      if (ordered[i].el.getBoundingClientRect().top - base <= 1) index = i
    }
    // 滚动到底时激活最后一项（末尾区块往往不足一屏，靠位置判定选不中）
    if (container.scrollTop + container.clientHeight >= container.scrollHeight - 2) {
      index = ordered.length - 1
    }
    if (ordered[index].key !== active.value) active.value = ordered[index].key
  }

  let frame = 0
  function onScroll(): void {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      computeActive()
    })
  }

  let observer: IntersectionObserver | null = null
  let boundContainer: HTMLElement | null = null

  function teardown(): void {
    observer?.disconnect()
    observer = null
    boundContainer?.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    if (frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
    boundContainer = null
  }

  function setup(): void {
    teardown()
    const container = containerEl.value
    if (!container) return
    boundContainer = container

    // 目标进出视口不产生滚动事件（如懒内容撑开、Tab 切回），借 IO 补一次版本自增触发重算
    if (typeof IntersectionObserver !== 'undefined') {
      const store = registry()
      observer = new IntersectionObserver(
        () => {
          store.refresh()
          computeActive()
        },
        {
          root: container === getRootScroller() ? null : container,
          // 基准线随 offset 下移，与 computeActive 的判定口径保持一致
          rootMargin: `-${offset.value}px 0px 0px 0px`,
          threshold: [0, 0.1, 0.5, 1],
        },
      )
      for (const link of links.value) observer.observe(link.el)
    }

    container.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    computeActive()
  }

  // 命名空间 / 容器 / offset 变化时重建监听；导航增删靠 IO 回调里的 refresh 兜底
  watch([namespace, containerEl, offset], setup, { flush: 'post' })
  watch(
    () => links.value.map((link) => link.el),
    (els, prev) => {
      // 仅当有新增目标时才重建观察列表，避免 refresh 触发的重算反复重绑
      const added = els.some((el) => !prev?.includes(el))
      if (added) setup()
      else computeActive()
    },
    { flush: 'post' },
  )

  onScopeDispose(() => {
    teardown()
    if (lockTimer) window.clearTimeout(lockTimer)
  })

  function scrollTo(key: string): void {
    const container = containerEl.value
    const link = links.value.find((item) => item.key === key)
    if (!container || !link || !isAnchorUsable(link.el)) return
    const top = Math.max(
      container.scrollTop +
        (link.el.getBoundingClientRect().top - getContainerTop(container)) -
        offset.value,
      0,
    )
    // 锁定 spy 直到平滑滚动大致结束（scrollend 兼容性不足，用超时兜底）
    active.value = key
    lockUntil = Date.now() + 800
    if (lockTimer) window.clearTimeout(lockTimer)
    lockTimer = window.setTimeout(() => {
      lockUntil = 0
      computeActive()
    }, 850)
    container.scrollTo({ top, behavior: 'smooth' })
  }

  function refresh(): void {
    registry().refresh()
    computeActive()
  }

  return { namespace, registry, links, containerEl, active, scrollTo, refresh }
}
