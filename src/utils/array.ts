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

/** 排序（升序），迭代器可返回数字或字符串，空值键排在末尾，返回新数组 */
export function sortBy<T>(list: T[], iteratee: ((item: T) => number | string) | keyof T): T[] {
  const getValue = isFunction(iteratee) ? iteratee : (item: T) => item?.[iteratee] as number | string
  return list.slice().sort((a, b) => {
    const va = getValue(a)
    const vb = getValue(b)
    const aNil = va == null
    const bNil = vb == null
    if (aNil && bNil) return 0
    if (aNil) return 1
    if (bNil) return -1
    if (va === vb) return 0
    return va > vb ? 1 : -1
  })
}