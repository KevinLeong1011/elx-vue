import { computed, ref, unref } from 'vue'
import { DEFAULT_TOUR_NAMESPACE, getTourRegistry } from './registry'
import type { TourAnchor, TourStep, UseTourOptions, UseTourReturn } from './types'

/**
 * 把 v-tour 指令登记的锚点归一化为 ElTourStep 可用的步骤列表
 *
 * 步骤完全由注册表驱动，无需手工声明 ref / target：
 * - 目标元素后挂载（v-if、异步组件、keep-alive）时步骤会自动补上；
 * - 每次注册表变化都会生成新的 target 函数实例，使 ElTour 内部
 *   `watch([open, target])` 重新求值，遮罩镂空区域随之刷新。
 *
 * @example
 * const { steps } = useTour({ ns: 'home', steps: { save: { title: '保存' } } })
 * // 模板中自行驱动 ElTour 时使用
 */
export function useTour(options: UseTourOptions = {}): UseTourReturn {
  const namespace = computed(() => {
    const ns = unref(options.ns)
    return ns ? String(ns) : DEFAULT_TOUR_NAMESPACE
  })

  const steps = computed<TourStep[]>(() => {
    const registry = getTourRegistry(namespace.value)
    // 读取版本号建立依赖：注册表变动时让本 computed 重算
    void registry.revision.value

    const config = unref(options.steps) ?? {}
    const keys = unref(options.keys)
    const explicit = Array.isArray(keys)

    const source: Array<{ key: string; anchor?: TourAnchor; index: number }> = explicit
      ? keys.map((key, index) => ({ key, anchor: registry.getAnchor(key), index }))
      : registry.list().map((anchor, index) => ({ key: anchor.key, anchor, index }))

    const seen = new Set<string>()
    const result: TourStep[] = []
    for (const item of source) {
      // keys 允许写出尚未注册的对象，注册后版本号自增会自动补上目标
      if (!item.key || seen.has(item.key)) continue
      seen.add(item.key)
      const key = item.key
      const meta = item.anchor?.meta
      const override = config[key]
      result.push({
        key,
        // 每次重算都创建新闭包，函数引用变化才能触发 ElTour 重算遮罩
        target: () => registry.getEl(key),
        title: override?.title ?? meta?.title,
        description: override?.description ?? meta?.description,
        placement: override?.placement ?? meta?.placement,
        // 显式 keys 时以数组顺序为准，否则按 order 权重（注册表已排序，这里补上配置覆盖）
        order: explicit ? item.index : (override?.order ?? item.anchor?.order ?? item.index),
        stepProps: { ...meta?.stepProps, ...override?.stepProps },
      })
    }

    if (!explicit) result.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    return result
  })

  const total = computed(() => steps.value.length)

  const missing = computed(() => {
    // 依赖注册表版本号：元素卸载后重新计算缺失项
    void getTourRegistry(namespace.value).revision.value
    return steps.value.filter((step) => !step.target()).map((step) => step.key)
  })

  const visible = ref(false)
  const current = ref(0)

  function registry() {
    return getTourRegistry(namespace.value)
  }

  function isReady(key?: string): boolean {
    const store = registry()
    if (key !== undefined) return !!store.getEl(key)
    return steps.value.every((step) => !!step.target())
  }

  function refresh(): void {
    registry().refresh()
  }

  function start(index = 0): void {
    current.value = index
    visible.value = true
  }

  function stop(): void {
    visible.value = false
  }

  return {
    namespace,
    registry,
    steps,
    total,
    missing,
    isReady,
    refresh,
    visible,
    current,
    start,
    stop,
  }
}
