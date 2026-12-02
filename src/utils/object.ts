/**
 * 对象工具
 */
import { isPlainObject } from './is'

/** 挑选指定字段，返回新对象（忽略不存在的键） */
export function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const result = {} as Pick<T, K>
  keys.forEach((key) => {
    if (key in obj) result[key] = obj[key]
  })
  return result
}

/** 排除指定字段，返回新对象 */
export function omit<T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
  const result = { ...obj }
  keys.forEach((key) => {
    delete result[key]
  })
  return result
}

/** 将 'a.b[0].c' 形式的路径解析为键数组 */
function toPath(path: string | Array<string | number>): Array<string | number> {
  if (Array.isArray(path)) return path
  return path
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter(Boolean)
}

/**
 * 按路径安全取值：get(obj, 'a.b[0].c', 兜底值)
 * 路径不存在时返回兜底值（默认 undefined）
 */
export function get<T = any>(
  obj: unknown,
  path: string | Array<string | number>,
  fallback?: T,
): T | undefined {
  const value = toPath(path).reduce<any>((acc, key) => (acc == null ? undefined : acc[key]), obj)
  return value === undefined ? fallback : value
}

/**
 * 深拷贝：支持 Date / RegExp / Map / Set / 数组 / 普通对象，可处理循环引用
 * 函数与类实例按引用返回
 */
export function deepClone<T>(value: T, seen = new WeakMap<object, any>()): T {
  if (value === null || typeof value !== 'object') return value
  const obj = value as unknown as object
  if (seen.has(obj)) return seen.get(obj)

  if (value instanceof Date) return new Date(value.getTime()) as T
  if (value instanceof RegExp) {
    const result = new RegExp(value.source, value.flags)
    result.lastIndex = value.lastIndex
    return result as T
  }

  if (value instanceof Map) {
    const result = new Map()
    seen.set(obj, result)
    value.forEach((v, k) => result.set(deepClone(k, seen), deepClone(v, seen)))
    return result as T
  }
  if (value instanceof Set) {
    const result = new Set()
    seen.set(obj, result)
    value.forEach((v) => result.add(deepClone(v, seen)))
    return result as T
  }
  if (Array.isArray(value)) {
    const result: any[] = []
    seen.set(obj, result)
    value.forEach((item, index) => {
      result[index] = deepClone(item, seen)
    })
    return result as T
  }
  if (isPlainObject(value)) {
    const result: Record<string | symbol, any> = {}
    seen.set(obj, result)
    Reflect.ownKeys(value).forEach((key) => {
      if (Object.prototype.propertyIsEnumerable.call(value, key)) {
        result[key] = deepClone((value as Record<string | symbol, any>)[key], seen)
      }
    })
    return result as T
  }
  return value
}
