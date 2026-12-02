import type { ComputedRef, InjectionKey, MaybeRefOrGetter } from 'vue'
import { computed, inject, provide, toValue } from 'vue'
import { isPlainObject } from '../utils'
import type { ElxLocaleMessages, PartialLocaleMessages } from './types'
import { zhCn } from './zh-cn'

/** 语言包来源：静态对象、ref 或 getter 皆可（允许传 undefined，便于组件 locale prop 未填时回落） */
export type LocaleSource = MaybeRefOrGetter<PartialLocaleMessages | undefined>

/** provide/inject key：祖先下发已合并的语言包，子组件在其上继续叠加 */
export const ELX_LOCALE_KEY = Symbol('elx-locale') as InjectionKey<LocaleSource>

/** 剔除值为 undefined 的键，避免显式 undefined 把默认文案抹成空 */
function compact(source: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(source)) {
    if (value !== undefined) result[key] = value
  }
  return result
}

/** 把一层局部语言包合并进完整语言包：命名空间内逐键覆盖，其余键保持默认 */
function mergePart(messages: ElxLocaleMessages, part: PartialLocaleMessages): ElxLocaleMessages {
  const merged: Record<string, unknown> = { ...messages }
  for (const [key, patch] of Object.entries(part)) {
    if (patch === undefined || patch === null) continue
    const current = merged[key]
    // 命名空间做浅合并，标量（如 name）直接覆盖
    merged[key] =
      isPlainObject(patch) && isPlainObject(current) ? { ...current, ...compact(patch) } : patch
  }
  return merged as unknown as ElxLocaleMessages
}

/**
 * 以默认包 zhCn 为基底，按参数顺序依次叠加若干局部语言包。
 *
 * 纯函数，供 provide/inject 与组件级 prop 复用，也便于单独测试合并语义。
 */
export function resolveLocale(...parts: (PartialLocaleMessages | undefined)[]): ElxLocaleMessages {
  return parts.reduce<ElxLocaleMessages>(
    (messages, part) => (part ? mergePart(messages, part) : messages),
    zhCn,
  )
}

/**
 * 在当前组件树下发语言包：与祖先已下发的内容合并，因此可以嵌套局部覆盖
 *
 * 需在 setup 中调用；想在应用根部对整棵树生效，也可直接 `app.provide(ELX_LOCALE_KEY, ...)`。
 *
 * @param locale 局部语言包，对象 / ref / getter 均可
 */
export function provideLocale(locale: LocaleSource): void {
  const parent = inject(ELX_LOCALE_KEY, undefined)
  provide(
    ELX_LOCALE_KEY,
    computed(() => resolveLocale(parent ? toValue(parent) : undefined, toValue(locale))),
  )
}

/**
 * 读取合并后的语言包：默认包 → 注入的语言包 → 组件级覆盖，后者逐级胜出
 *
 * 需在 setup 中调用。
 *
 * @param override 组件级覆盖，通常传 `() => props.locale` 以保持响应式
 */
export function useLocale(override?: LocaleSource): ComputedRef<ElxLocaleMessages> {
  const injected = inject(ELX_LOCALE_KEY, undefined)
  return computed(() =>
    resolveLocale(
      injected ? toValue(injected) : undefined,
      override ? toValue(override) : undefined,
    ),
  )
}
