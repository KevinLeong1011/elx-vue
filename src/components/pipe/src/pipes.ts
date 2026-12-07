import type { PipeInput, PipeSpec, PipeTransform } from './types'
import {
  capitalize,
  camelCase,
  kebabCase,
  snakeCase,
  escapeHtml,
  unescapeHtml,
  escapeRegExp,
  template,
  truncate,
  toArray,
  uniq,
  uniqBy,
  compact,
  chunk,
  groupBy,
  keyBy,
  pluck,
  difference,
  intersection,
  last,
  shuffle,
  move,
  sortBy,
  pick,
  omit,
  get,
  deepClone,
  isObject,
  isEmpty,
  isNil,
} from '../../../utils'
import { numx } from '../../../utils'

const registry = new Map<string, PipeTransform>()

/**
 * 注册自定义管道，同名覆盖
 */
export function registerPipe(name: string, transform: PipeTransform): void {
  registry.set(name, transform)
}

/**
 * 批量注册自定义管道
 */
export function registerPipes(pipes: Record<string, PipeTransform>): void {
  Object.entries(pipes).forEach(([name, transform]) => registerPipe(name, transform))
}

/**
 * 获取已注册的管道转换函数
 */
export function getPipe(name: string): PipeTransform | undefined {
  return registry.get(name)
}

/** 解析单个参数：优先 JSON（数字/布尔/数组/对象/双引号字符串），其次单引号字符串，最后按原始字符串 */
function parseArg(source: string): any {
  const text = source.trim()
  const singleQuoted = /^'([\s\S]*)'$/.exec(text)
  if (singleQuoted) return singleQuoted[1]
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

/** 按分隔符切分表达式，忽略引号与括号内部的分隔符 */
function splitTopLevel(source: string, separator: string): string[] {
  const parts: string[] = []
  let current = ''
  let quote: string | null = null
  let depth = 0
  for (const ch of source) {
    if (quote) {
      current += ch
      if (ch === quote) quote = null
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      current += ch
      continue
    }
    if (ch === '[' || ch === '{' || ch === '(') depth++
    if (ch === ']' || ch === '}' || ch === ')') depth--
    if (ch === separator && depth === 0) {
      parts.push(current)
      current = ''
      continue
    }
    current += ch
  }
  parts.push(current)
  return parts
}

function applySpec(value: any, spec: PipeSpec): any {
  if (typeof spec === 'function') return spec(value)
  if (typeof spec !== 'string' || !spec.trim()) return value
  return splitTopLevel(spec, '|').reduce((acc, segment) => {
    const text = segment.trim()
    if (!text) return acc
    const colon = text.indexOf(':')
    const name = (colon === -1 ? text : text.slice(0, colon)).trim()
    const args = colon === -1 ? [] : splitTopLevel(text.slice(colon + 1), ':').map(parseArg)
    const transform = registry.get(name)
    if (!transform) {
      console.warn(`[ElxPipe] 未注册的管道: ${name}`)
      return acc
    }
    return transform(acc, ...args)
  }, value)
}

/**
 * 对值执行管道（链），可在组件外独立使用
 *
 * @example
 * applyPipe('hello world', 'truncate:5 | uppercase') // => 'HELLO…'
 */
export function applyPipe<T = any>(value: any, pipe?: PipeInput): T {
  if (pipe == null || pipe === '') return value
  const specs = Array.isArray(pipe) ? pipe : [pipe]
  return specs.reduce((acc, spec) => applySpec(acc, spec), value)
}

function toDate(value: any): Date | null {
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function toNumber(value: any): number | null {
  const num = Number(value)
  return value == null || value === '' || Number.isNaN(num) ? null : num
}

/** 千分位分隔（直接处理字符串，保留小数末尾的 0） */
function groupDigits(value: string, separator: string): string {
  const [int, dec] = value.split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, separator)
  return dec ? `${grouped}.${dec}` : grouped
}

/**
 * 内置管道集合
 */
export const builtinPipes: Record<string, PipeTransform> = {
  /** 转大写 */
  uppercase: (value) => String(value ?? '').toUpperCase(),
  /** 转小写 */
  lowercase: (value) => String(value ?? '').toLowerCase(),
  /** 单词首字母大写 */
  titlecase: (value) =>
    String(value ?? '').replace(
      /\w\S*/g,
      (word) => word[0].toUpperCase() + word.slice(1).toLowerCase(),
    ),
  /** 去除首尾空白 */
  trim: (value) => String(value ?? '').trim(),
  /** 截断文本，truncate:长度:后缀（默认 30 与 …） */
  truncate: (value, length = 30, suffix = '…') => truncate(String(value ?? ''), length, suffix),
  /** 空值兜底，default:兜底值（null / undefined / 空字符串时生效） */
  default: (value, fallback = '-') => (value == null || value === '' ? fallback : value),
  /** 序列化为 JSON，json:缩进空格数 */
  json: (value, indent = 0) => JSON.stringify(value, null, indent),
  /** 日期格式化，date:格式（YYYY MM DD HH mm ss，含 : 的格式需加引号） */
  date: (value, format = 'YYYY-MM-DD') => {
    const date = toDate(value)
    if (value == null || !date) return String(value ?? '')
    const pad = (n: number) => String(n).padStart(2, '0')
    const tokens: Record<string, string> = {
      YYYY: String(date.getFullYear()),
      MM: pad(date.getMonth() + 1),
      DD: pad(date.getDate()),
      HH: pad(date.getHours()),
      mm: pad(date.getMinutes()),
      ss: pad(date.getSeconds()),
    }
    return String(format).replace(/YYYY|MM|DD|HH|mm|ss/g, (token) => tokens[token])
  },
  /** 千分位分隔，number:分隔符（默认 ,） */
  number: (value, separator = ',') => {
    const num = toNumber(value)
    return num == null ? String(value ?? '') : groupDigits(String(num), separator)
  },
  /** 保留小数位，fixed:位数（默认 2） */
  fixed: (value, digits = 2) => {
    const num = toNumber(value)
    return num == null ? String(value ?? '') : Number(num.toFixed(digits))
  },
  /** 货币格式，currency:符号:小数位（默认 ¥ 与 2） */
  currency: (value, symbol = '¥', digits = 2) => {
    const num = toNumber(value)
    return num == null ? String(value ?? '') : symbol + groupDigits(num.toFixed(digits), ',')
  },
  /** 百分比（×100），percent:小数位（默认 0） */
  percent: (value, digits = 0) => {
    const num = toNumber(value)
    return num == null ? String(value ?? '') : `${(num * 100).toFixed(digits)}%`
  },
  /** 数组拼接，join:分隔符（默认 , ） */
  join: (value, separator = ', ') =>
    Array.isArray(value) ? value.join(separator) : String(value ?? ''),
  /** 截取数组或字符串，slice:起点:终点 */
  slice: (value, start = 0, end?: number) =>
    Array.isArray(value) || typeof value === 'string' ? value.slice(start, end) : value,
  /** 取长度（字符串 / 数组） */
  length: (value) => value?.length ?? 0,
  /** 提取对象数组的指定字段，pluck:字段名 */
  pluck: (value, key: string) => (Array.isArray(value) ? pluck(value, key) : value),
  /** 首字母大写 */
  capitalize: (value) => capitalize(String(value ?? '')),
  /** 转驼峰，camelCase */
  camelCase: (value) => camelCase(String(value ?? '')),
  /** 转短横线，kebabCase */
  kebabCase: (value) => kebabCase(String(value ?? '')),
  /** 转下划线，snakeCase */
  snakeCase: (value) => snakeCase(String(value ?? '')),
  /** 转义 HTML 特殊字符 */
  escapeHtml: (value) => escapeHtml(String(value ?? '')),
  /** 还原被转义的 HTML 字符 */
  unescapeHtml: (value) => unescapeHtml(String(value ?? '')),
  /** 转义正则特殊字符 */
  escapeRegExp: (value) => escapeRegExp(String(value ?? '')),
  /** 模板插值，template:数据对象（{{key}} 占位，支持 a.b 路径） */
  template: (value, data: Record<string, unknown> = {}) => template(String(value ?? ''), data),
  /** 包装为数组（null / undefined 返回空数组） */
  toArray: (value) => toArray(value),
  /** 数组去重 */
  uniq: (value) => (Array.isArray(value) ? uniq(value) : value),
  /** 按字段去重，uniqBy:字段名 */
  uniqBy: (value, key: string) =>
    Array.isArray(value) ? uniqBy(value, (item) => item?.[key]) : value,
  /** 过滤数组中的假值（null / undefined / false / 0 / 空串） */
  compact: (value) => (Array.isArray(value) ? compact(value) : value),
  /** 按长度分块，chunk:每块大小（默认 2） */
  chunk: (value, size = 2) => (Array.isArray(value) ? chunk(value, size) : value),
  /** 按字段分组，groupBy:字段名 */
  groupBy: (value, key: string) =>
    Array.isArray(value) ? groupBy(value, (item) => item?.[key]) : value,
  /** 按字段建索引，keyBy:字段名（同键后者覆盖） */
  keyBy: (value, key: string) =>
    Array.isArray(value) ? keyBy(value, (item) => item?.[key]) : value,
  /** 差集，difference:数组（也支持多个散值参数） */
  difference: (value, ...values: any[]) =>
    Array.isArray(value) ? difference(value, ...values.map(toArray)) : value,
  /** 交集，intersection:数组（也支持多个散值参数） */
  intersection: (value, ...values: any[]) =>
    Array.isArray(value) ? intersection(value, ...values.map(toArray)) : value,
  /** 取数组最后一个元素 */
  last: (value) => (Array.isArray(value) ? last(value) : value),
  /** 随机打乱数组 */
  shuffle: (value) => (Array.isArray(value) ? shuffle(value) : value),
  /** 移动元素位置，move:起点:终点 */
  move: (value, from = 0, to = 0) => (Array.isArray(value) ? move(value, from, to) : value),
  /** 按字段升序排序，sortBy:字段名（空值键排末尾） */
  sortBy: (value, key: string) => (Array.isArray(value) ? sortBy(value, key) : value),
  /** 限制数值区间，clamp:最小值:最大值（默认 0 与 100） */
  clamp: (value, min = 0, max = 100) => numx.clamp(numx.toNumber(value), min, max),
  /** 四舍五入，round:小数位（默认 0，正负半值对称） */
  round: (value, digits = 0) => numx.round(numx.toNumber(value), digits),
  /** 安全转数字，toNumber:兜底值（默认 0） */
  toNumber: (value, fallback = 0) => numx.toNumber(value, fallback),
  /** 判断数值是否在 [start, end) 区间，inRange:起点:终点 */
  inRange: (value, start = 0, end?: number) => numx.inRange(numx.toNumber(value), start, end),
  /** 挑选对象字段，pick:键1:键2…（也支持单个数组参数） */
  pick: (value, ...keys: any[]) =>
    isObject(value)
      ? pick(value, keys.length === 1 && Array.isArray(keys[0]) ? keys[0] : keys)
      : value,
  /** 排除对象字段，omit:键1:键2…（也支持单个数组参数） */
  omit: (value, ...keys: any[]) =>
    isObject(value)
      ? omit(value, keys.length === 1 && Array.isArray(keys[0]) ? keys[0] : keys)
      : value,
  /** 按路径取值，get:路径:兜底值（支持 a.b[0].c） */
  get: (value, path: string, fallback?: any) => get(value, path, fallback),
  /** 深拷贝（支持 Date / RegExp / Map / Set 与循环引用） */
  deepClone: (value) => deepClone(value),
  /** 判断是否为空值（null / undefined / 空串 / 空数组 / 空对象） */
  isEmpty: (value) => isEmpty(value),
  /** 判断是否为 null 或 undefined */
  isNil: (value) => isNil(value),
}

registerPipes(builtinPipes)
