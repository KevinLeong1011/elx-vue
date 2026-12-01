import type { ObjectDirective } from 'vue'
import { DEFAULT_TOUR_NAMESPACE, getTourRegistry } from './registry'
import type { TourDirectiveOptions, TourDirectiveValue, TourStepMeta } from './types'

/** 元素当前生效的注册信息，用于命名空间或 key 变化时清理旧注册表 */
interface AppliedState {
  ns: string
  key: string
}

const applied = new WeakMap<HTMLElement, AppliedState>()

/** 指令参数即命名空间：v-tour:home / v-tour:[nsVar] */
function resolveNamespace(arg: unknown): string {
  return typeof arg === 'string' && arg ? arg : DEFAULT_TOUR_NAMESPACE
}

/** 归一化绑定值，非法取值返回 null */
function resolveOptions(value?: TourDirectiveValue): TourDirectiveOptions | null {
  if (typeof value === 'string') {
    if (!value.trim()) {
      console.warn('[ElxTour] v-tour 的 key 不能为空字符串')
      return null
    }
    return { key: value }
  }
  if (typeof value === 'number') return { key: String(value) }
  if (value && typeof value === 'object') {
    if (typeof value.key === 'string' && value.key) return value
    console.warn('[ElxTour] v-tour 对象写法必须提供非空 key', value)
    return null
  }
  console.warn('[ElxTour] v-tour 的绑定值应为字符串 key 或 { key } 对象', value)
  return null
}

/** 指令绑定值中除 key 外的文案与排序信息 */
function resolveMeta(options: TourDirectiveOptions): { order?: number; meta?: TourStepMeta } {
  const { key: _key, order, title, description, placement, stepProps } = options
  const meta: TourStepMeta = { title, description, placement, stepProps }
  return { order, meta }
}

function apply(el: HTMLElement, ns: string, options: TourDirectiveOptions): void {
  const prev = applied.get(el)
  // 命名空间或 key 变了，先从旧注册表摘除，避免残留导致步骤多出一项
  if (prev && (prev.ns !== ns || prev.key !== options.key)) {
    getTourRegistry(prev.ns).remove(el)
  }
  const { order, meta } = resolveMeta(options)
  // 同 ns 同 key 时 add 内部走原地更新，不会打乱既有排序
  getTourRegistry(ns).add({ key: options.key, el, order, meta })
  applied.set(el, { ns, key: options.key })
}

function release(el: HTMLElement): void {
  const prev = applied.get(el)
  if (!prev) return
  getTourRegistry(prev.ns).remove(el)
  applied.delete(el)
}

/**
 * v-tour 指令：把元素登记进指定命名空间，供 useTour / ElxTour 自动构建引导步骤。
 *
 * @example
 * <ElButton v-tour:home="'save'">保存</ElButton>
 * <ElButton v-tour:home="{ key: 'remove', order: 2, title: '删除' }">删除</ElButton>
 */
export const vTour: ObjectDirective<HTMLElement, TourDirectiveValue> = {
  mounted(el, binding) {
    const options = resolveOptions(binding.value)
    if (!options) return
    apply(el, resolveNamespace(binding.arg), options)
  },
  updated(el, binding) {
    const options = resolveOptions(binding.value)
    // 绑定值被清空（如 key 变为空）时撤销注册
    if (!options) {
      release(el)
      return
    }
    apply(el, resolveNamespace(binding.arg), options)
  },
  unmounted(el) {
    release(el)
  },
}

export default vTour
