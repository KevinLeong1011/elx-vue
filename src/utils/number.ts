/**
 * 数字工具
 */

/** 将数值限制在 [min, max] 区间内 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** 判断数值是否在 [start, end) 区间内（支持倒序区间） */
export function inRange(value: number, start: number, end?: number): boolean {
  const from = end === undefined ? 0 : start
  const to = end === undefined ? start : end
  const [min, max] = from <= to ? [from, to] : [to, from]
  return value >= min && value < max
}

/** 生成 [min, max] 区间内的随机整数（含两端） */
export function randomInt(min: number, max: number): number {
  const lower = Math.ceil(Math.min(min, max))
  const upper = Math.floor(Math.max(min, max))
  return lower + Math.floor(Math.random() * (upper - lower + 1))
}

/** 四舍五入到指定小数位（修正浮点误差与科学计数法，正负半值对称：round(-1.005, 2) => -1.01） */
export function round(value: number, digits = 0): number {
  if (!Number.isFinite(value)) return value
  const [mantissa, exp = '0'] = String(value).split('e')
  const shifted = Number(`${mantissa}e${Number(exp) + digits}`)
  const rounded = Math.sign(shifted) * Math.round(Math.abs(shifted))
  const [m, e = '0'] = String(rounded).split('e')
  return Number(`${m}e${Number(e) - digits}`)
}

/** 千分位分隔：1234567.89 => '1,234,567.89' */
export function toThousands(value: number, separator = ','): string {
  const [int, dec] = String(value).split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, separator)
  return dec ? `${grouped}.${dec}` : grouped
}

/** 安全转数字：转换失败或为空时返回兜底值（默认 0） */
export function toNumber(value: unknown, fallback = 0): number {
  if (value == null || value === '') return fallback
  const num = Number(value)
  return Number.isNaN(num) ? fallback : num
}

/** 保留 n 位小数 */
export function fixed(value: number, n: number = 3) {
  if (isNaN(value)) return value
  return Number(value.toFixed(n))
}
