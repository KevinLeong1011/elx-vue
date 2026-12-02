import type { ComputedRef, InjectionKey, MaybeRefOrGetter } from 'vue'
import { computed, inject, provide, toValue } from 'vue'
import { isPlainObject } from '../utils'
import { defaultConfig } from './defaults'
import type { ConfigNamespaces, Defined, ElxGlobalConfig, PartialGlobalConfig } from './types'

/** 全局配置来源：静态对象、ref 或 getter 皆可（允许传 undefined） */
export type ConfigSource = MaybeRefOrGetter<PartialGlobalConfig | undefined>

/** provide/inject key：祖先下发已合并的配置，子树在其上继续叠加 */
export const ELX_CONFIG_KEY = Symbol('elx-config') as InjectionKey<ConfigSource>

/** 剔除值为 undefined 的键，避免显式 undefined 把上层配置抹掉 */
function compact(source: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(source)) {
    if (value !== undefined) result[key] = value
  }
  return result
}

/** 把一层局部配置合并进完整配置：命名空间内逐键覆盖，其余键保持 */
function mergePart(config: ElxGlobalConfig, part: PartialGlobalConfig): ElxGlobalConfig {
  const merged: Record<string, unknown> = { ...config }
  for (const [key, patch] of Object.entries(part)) {
    if (patch === undefined || patch === null) continue
    const current = merged[key]
    merged[key] =
      isPlainObject(patch) && isPlainObject(current) ? { ...current, ...compact(patch) } : patch
  }
  return merged as unknown as ElxGlobalConfig
}

/**
 * 以内置默认值 defaultConfig 为基底，按参数顺序依次叠加若干局部配置。
 *
 * 纯函数，供 provide/inject 与组件解析复用，也便于单独测试合并语义。
 */
export function mergeConfig(...parts: (PartialGlobalConfig | undefined)[]): ElxGlobalConfig {
  return parts.reduce<ElxGlobalConfig>(
    (config, part) => (part ? mergePart(config, part) : config),
    defaultConfig,
  )
}

/**
 * 解析组件的这批键：显式 prop > 全局配置 > 内置默认值。
 *
 * 纯函数；调用方需保证被解析的 prop 在没有值时为 undefined（不要在 withDefaults 里预填默认值）。
 */
export function resolveProps<N extends keyof ConfigNamespaces>(
  namespace: N,
  props: Partial<ConfigNamespaces[N]>,
  config: ElxGlobalConfig,
  keys: readonly (keyof ConfigNamespaces[N])[],
): Defined<ConfigNamespaces[N]> {
  const own = props as Record<string, unknown>
  const fromConfig = (config[namespace] ?? {}) as Record<string, unknown>
  const fallback = (defaultConfig[namespace] ?? {}) as Record<string, unknown>
  const resolved: Record<string, unknown> = {}
  for (const key of keys) {
    const name = String(key)
    resolved[name] = own[name] ?? fromConfig[name] ?? fallback[name]
  }
  return resolved as Defined<ConfigNamespaces[N]>
}

/**
 * 在当前组件树下发自定义默认值：与祖先已下发的内容合并，因此可以嵌套局部覆盖
 *
 * 需在 setup 中调用；想在应用根部对整棵树生效，也可直接 `app.provide(ELX_CONFIG_KEY, ...)`。
 *
 * @param config 局部配置，对象 / ref / getter 均可
 */
export function provideConfig(config: ConfigSource): void {
  const parent = inject(ELX_CONFIG_KEY, undefined)
  provide(
    ELX_CONFIG_KEY,
    computed(() => mergeConfig(parent ? toValue(parent) : undefined, toValue(config))),
  )
}

/** 读取合并后的全局配置：内置默认值 → 注入的配置，后者覆盖前者 */
export function useGlobalConfig(): ComputedRef<ElxGlobalConfig> {
  const injected = inject(ELX_CONFIG_KEY, undefined)
  return computed(() => mergeConfig(injected ? toValue(injected) : undefined))
}

/**
 * 按命名空间解析一批 prop 的有效值，供组件内部替代直接使用 props 使用
 *
 * 需在 setup 中调用。
 *
 * @param namespace 配置命名空间（组件名，如 table）
 * @param props 组件自身的 props
 * @param keys 需要接入全局默认值的 prop 名
 */
export function useConfiguredProps<N extends keyof ConfigNamespaces>(
  namespace: N,
  props: Partial<ConfigNamespaces[N]>,
  keys: readonly (keyof ConfigNamespaces[N])[],
): ComputedRef<Defined<ConfigNamespaces[N]>> {
  const config = useGlobalConfig()
  return computed(() => resolveProps(namespace, props, config.value, keys))
}
