/**
 * 数组工具（均为纯函数，不修改原数组）
 */
import { isFunction } from './is'

/** 将值包装为数组：数组原样返回，null / undefined 返回空数组，其余包装为单元素数组 */
export function toArray<T>(value: T | T[] | null | undefined): T[] {
  if (value == null) return []
  return Array.isArray(value) ? value : [value]
}

/** 数组去重 */
export function uniq<T>(list: T[]): T[] {
  return Array.from(new Set(list))
}

/** 按迭代器结果去重，保留首次出现的元素 */
export function uniqBy<T>(list: T[], iteratee: (item: T) => unknown): T[] {
  const seen = new Set<unknown>()
  return list.filter((item) => {
    const key = iteratee(item)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** 过滤掉 null / undefined / false / 0 / '' 等假值 */
export function compact<T>(list: T[]): Array<Exclude<T, null | undefined | false | 0 | ''>> {
  return list.filter(Boolean) as Array<Exclude<T, null | undefined | false | 0 | ''>>
}

/** 按固定长度分块 */
export function chunk<T>(list: T[], size: number): T[][] {
  if (size < 1) return []
  const result: T[][] = []
  for (let i = 0; i < list.length; i += size) {
    result.push(list.slice(i, i + size))
  }
  return result
}

/** 按迭代器结果分组 */
export function groupBy<T>(list: T[], iteratee: (item: T) => string | number): Record<string, T[]> {
  const result: Record<string, T[]> = {}
  list.forEach((item) => {
    const key = String(iteratee(item))
    ;(result[key] ??= []).push(item)
  })
  return result
}

/** 按迭代器结果建立索引，同键后者覆盖前者 */
export function keyBy<T>(list: T[], iteratee: (item: T) => string | number): Record<string, T> {
  const result: Record<string, T> = {}
  list.forEach((item) => {
    result[String(iteratee(item))] = item
  })
  return result
}

/** 提取对象数组的指定字段 */
export function pluck<T, K extends keyof T>(list: T[], key: K): Array<T[K]> {
  return list.map((item) => item?.[key]) as Array<T[K]>
}

/** 差集：在 list 中但不在 values 中的元素 */
export function difference<T>(list: T[], ...values: T[][]): T[] {
  const exclude = new Set(values.flat())
  return list.filter((item) => !exclude.has(item))
}

/** 交集：同时存在于所有数组中的元素（去重） */
export function intersection<T>(list: T[], ...values: T[][]): T[] {
  const sets = values.map((arr) => new Set(arr))
  return uniq(list).filter((item) => sets.every((set) => set.has(item)))
}

/** 取最后一个元素，空数组返回 undefined */
export function last<T>(list: T[]): T | undefined {
  return list[list.length - 1]
}

/** 生成区间数组：range(3) => [0, 1, 2]，range(1, 4) => [1, 2, 3]，支持步长 */
export function range(start: number, end?: number, step = 1): number[] {
  const from = end === undefined ? 0 : start
  const to = end === undefined ? start : end
  if (step === 0) return []
  const result: number[] = []
  if (step > 0) {
    for (let i = from; i < to; i += step) result.push(i)
  } else {
    for (let i = from; i > to; i += step) result.push(i)
  }
  return result
}

/** 随机打乱（Fisher-Yates），返回新数组 */
export function shuffle<T>(list: T[]): T[] {
  const result = list.slice()
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** 将元素从 from 位置移动到 to 位置，返回新数组（越界自动收敛） */
export function move<T>(list: T[], from: number, to: number): T[] {
  const result = list.slice()
  if (from < 0 || from >= result.length || from === to) return result
  const target = Math.max(0, Math.min(to, result.length - 1))
  const [item] = result.splice(from, 1)
  result.splice(target, 0, item)
  return result
}

/** 比较单个排序键：空值（null / undefined）键排在末尾，保证比较器反对称性 */
function compareKey(va: unknown, vb: unknown): number {
  const aNil = va == null
  const bNil = vb == null
  if (aNil && bNil) return 0
  if (aNil) return 1
  if (bNil) return -1
  if (va === vb) return 0
  return va > vb ? 1 : -1
}

/** 排序（升序），迭代器可返回数字或字符串，空值键排在末尾，返回新数组 */
export function sortBy<T>(list: T[], iteratee: ((item: T) => number | string) | keyof T): T[] {
  const getValue = isFunction(iteratee)
    ? iteratee
    : (item: T) => item?.[iteratee] as number | string
  return list.slice().sort((a, b) => compareKey(getValue(a), getValue(b)))
}

/**
 * 多键排序：迭代器可为取值函数或字段名，orders 与迭代器一一对应（默认全 asc）
 * 空值键无论升降序均排在末尾，返回新数组
 */
export function orderBy<T>(
  list: T[],
  iteratees: Array<((item: T) => unknown) | keyof T>,
  orders?: Array<'asc' | 'desc'>,
): T[] {
  const getters = iteratees.map((it) =>
    isFunction(it) ? (it as (item: T) => unknown) : (item: T) => item?.[it as keyof T],
  )
  return list.slice().sort((a, b) => {
    for (let i = 0; i < getters.length; i++) {
      const va = getters[i]!(a)
      const vb = getters[i]!(b)
      const diff = compareKey(va, vb)
      if (diff !== 0) {
        // 涉及空值时保持空值在末尾，不随方向翻转
        if (orders?.[i] === 'desc' && va != null && vb != null) return -diff
        return diff
      }
    }
    return 0
  })
}

/** 安全获取指定索引的元素，支持负数索引（从末尾倒数），越界返回 undefined */
export function at<T>(list: T[], index: number): T | undefined {
  const i = index < 0 ? list.length + index : index
  return i < 0 || i >= list.length ? undefined : list[i]
}

/** 取满足条件的第一个元素（省略 predicate 时取首个），不存在返回 undefined */
export function firstOrDefault<T>(list: T[], predicate?: (item: T) => boolean): T | undefined {
  return predicate ? list.find(predicate) : list[0]
}

/** 取满足条件的最后一个元素（省略 predicate 时取末个），不存在返回 undefined */
export function lastOrDefault<T>(list: T[], predicate?: (item: T) => boolean): T | undefined {
  if (!predicate) return list[list.length - 1]
  for (let i = list.length - 1; i >= 0; i--) {
    const item = list[i]!
    if (predicate(item)) return item
  }
  return undefined
}

/** 列表是否包含目标集合中的任意元素 */
export function containsAny<T>(list: T[], values: T[]): boolean {
  const set = new Set(list)
  return values.some((item) => set.has(item))
}

/** 数组转 Map：keyValue 返回 [key, value] 元组，返回空值时跳过该元素 */
export function toMap<T, K, V>(
  list: T[],
  keyValue: (item: T) => [K, V] | null | undefined,
): Map<K, V> {
  const result = new Map<K, V>()
  list.forEach((item) => {
    const entry = keyValue(item)
    if (entry) result.set(entry[0], entry[1])
  })
  return result
}

/** 将键数组与值数组按索引配对成对象，缺失的键补 undefined */
export function zipMap<K extends string, V>(keys: K[], values: V[]): Record<K, V | undefined> {
  const result = {} as Record<K, V | undefined>
  keys.forEach((key, i) => {
    result[key] = values[i]
  })
  return result
}

/** 在指定索引处插入元素，返回新数组（越界自动收敛到首/尾） */
export function insert<T>(list: T[], index: number, item: T): T[] {
  const i = Math.max(0, Math.min(index, list.length))
  return [...list.slice(0, i), item, ...list.slice(i)]
}
