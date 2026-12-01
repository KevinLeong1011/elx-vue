/**
 * 随机工具
 */
import { shuffle } from './array'
import { randomInt, round } from './number'

/** 从数组中随机获取一个元素，空数组返回 undefined */
export function randomItem<T>(list: T[]): T | undefined {
  if (!list.length) return undefined
  return list[randomInt(0, list.length - 1)]
}

/** 随机获取 count 个不重复元素（count 超出长度时返回打乱的完整副本） */
export function randomItems<T>(list: T[], count: number): T[] {
  return shuffle(list).slice(0, Math.max(0, count))
}

/** 随机布尔值，probabilityTrue 为 true 的概率（默认 0.5） */
export function randomBoolean(probabilityTrue = 0.5): boolean {
  return Math.random() < probabilityTrue
}

/** [min, max] 区间内的随机浮点数（支持倒序传参），可选保留小数位 */
export function randomFloat(min: number, max: number, precision?: number): number {
  const lo = Math.min(min, max)
  const hi = Math.max(min, max)
  const value = Math.random() * (hi - lo) + lo
  return precision === undefined ? value : round(value, precision)
}

/** 按权重随机选择元素，权重和为非正数或列表为空时返回 undefined */
export function weightedRandom<T>(items: Array<{ item: T; weight: number }>): T | undefined {
  const total = items.reduce((sum, current) => sum + current.weight, 0)
  if (total <= 0) return undefined
  let rest = Math.random() * total
  for (const { item, weight } of items) {
    if (rest < weight) return item
    rest -= weight
  }
  // 浮点误差兜底
  return items[items.length - 1]?.item
}

/** 随机颜色：hex 如 '#a1b2c3'，rgb 如 'rgb(1, 2, 3)' */
export function randomColor(format: 'hex' | 'rgb' = 'hex'): string {
  if (format === 'rgb') {
    return `rgb(${randomInt(0, 255)}, ${randomInt(0, 255)}, ${randomInt(0, 255)})`
  }
  return `#${randomInt(0, 0xffffff).toString(16).padStart(6, '0')}`
}

/** 从对象中随机选择一个键值对，空对象返回 undefined */
export function randomEntry<T>(obj: Record<string, T>): [string, T] | undefined {
  const key = randomItem(Object.keys(obj))
  return key === undefined ? undefined : [key, obj[key] as T]
}

/** [start, end] 区间内的随机日期（含毫秒） */
export function randomDate(start: Date, end: Date): Date {
  return new Date(randomInt(start.getTime(), end.getTime()))
}
