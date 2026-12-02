/**
 * 类型判断工具
 */

/** 是否为 null 或 undefined */
export function isNil(value: unknown): value is null | undefined {
  return value == null
}

/** 是否已定义（非 null 且非 undefined） */
export function isDef<T>(value: T | null | undefined): value is T {
  return value != null
}

/** 是否为字符串 */
export function isString(value: unknown): value is string {
  return typeof value === 'string'
}

/** 是否为有效数字（排除 NaN 与 Infinity） */
export function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

/** 是否为布尔值 */
export function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean'
}

/** 是否为函数 */
export function isFunction(value: unknown): value is (...args: any[]) => any {
  return typeof value === 'function'
}

/** 是否为对象（含数组，排除 null） */
export function isObject(value: unknown): value is Record<string, any> {
  return value !== null && typeof value === 'object'
}

/** 是否为普通对象（字面量或 Object 构造） */
export function isPlainObject(value: unknown): value is Record<string, any> {
  if (!isObject(value)) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

/** 是否为日期对象 */
export function isDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime())
}

/** 是否为 Promise */
export function isPromise<T = any>(value: unknown): value is Promise<T> {
  return (
    isObject(value) &&
    isFunction((value as Promise<T>).then) &&
    isFunction((value as Promise<T>).catch)
  )
}

/**
 * 是否为空值：null / undefined / 空字符串 / 空数组 / 空对象（Map、Set 按 size 判断）
 */
export function isEmpty(value: unknown): boolean {
  if (isNil(value)) return true
  if (isString(value) || Array.isArray(value)) return value.length === 0
  if (value instanceof Map || value instanceof Set) return value.size === 0
  if (isObject(value)) return Object.keys(value).length === 0
  return false
}
