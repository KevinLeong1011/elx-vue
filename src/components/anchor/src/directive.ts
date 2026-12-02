import type { ObjectDirective } from 'vue'
import { DEFAULT_ANCHOR_NAMESPACE, getAnchorRegistry } from './registry'
import type { AnchorDirectiveOptions, AnchorDirectiveValue, AnchorMeta } from './types'

/** 元素当前生效的注册信息，用于命名空间或 key 变化时清理旧注册表 */
interface AppliedState {
  ns: string
  key: string
}

const applied = new WeakMap<HTMLElement, AppliedState>()

/** 指令参数即命名空间：v-anchor:doc / v-anchor:[nsVar] */
function resolveNamespace(arg: unknown): string {
  return typeof arg === 'string' && arg ? arg : DEFAULT_ANCHOR_NAMESPACE
}

/** 归一化绑定值，非法取值返回 null */
function resolveOptions(value?: AnchorDirectiveValue): AnchorDirectiveOptions | null {
  if (typeof value === 'string') {
    if (!value.trim()) {
      console.warn('[ElxAnchor] v-anchor 的 key 不能为空字符串')
      return null
    }
    return { key: value }
  }
  if (typeof value === 'number') return { key: String(value) }
  if (value && typeof value === 'object') {
    if (typeof value.key === 'string' && value.key) return value
    console.warn('[ElxAnchor] v-anchor 对象写法必须提供非空 key', value)
    return null
  }
  console.warn('[ElxAnchor] v-anchor 的绑定值应为字符串 key 或 { key } 对象', value)
  return null
}

/** 指令绑定值中除 key 外的展示与排序信息 */
function resolveMeta(options: AnchorDirectiveOptions): { order?: number; meta?: AnchorMeta } {
  const { key: _key, title, order, level } = options
  const meta: AnchorMeta = { title, level }
  return { order, meta }
}

function apply(el: HTMLElement, ns: string, options: AnchorDirectiveOptions): void {
  const prev = applied.get(el)
  // 命名空间或 key 变了，先从旧注册表摘除，避免残留导致导航多出一项
  if (prev && (prev.ns !== ns || prev.key !== options.key)) {
    getAnchorRegistry(prev.ns).remove(el)
  }
  const { order, meta } = resolveMeta(options)
  // 同 ns 同 key 时 add 内部走原地更新，不会打乱既有排序
  getAnchorRegistry(ns).add({ key: options.key, el, order, meta })
  applied.set(el, { ns, key: options.key })
}

function release(el: HTMLElement): void {
  const prev = applied.get(el)
  if (!prev) return
  getAnchorRegistry(prev.ns).remove(el)
  applied.delete(el)
}

/**
 * v-anchor 指令：把元素登记进指定命名空间，供 ElxAnchor / useAnchor 自动构建锚点导航。
 *
 * @example
 * <section v-anchor:doc="'overview'">...</section>
 * <section v-anchor:doc="{ key: 'api', title: 'API', level: 2 }">...</section>
 */
export const vAnchor: ObjectDirective<HTMLElement, AnchorDirectiveValue> = {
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

export default vAnchor
