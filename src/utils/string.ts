/**
 * 字符串工具
 */

/** 首字母大写，其余不变 */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** 按单词边界切分：支持 camelCase、kebab-case、snake_case 与空格分隔 */
function splitWords(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[\s_-]+/)
    .filter(Boolean)
}

/** 转驼峰：hello world => helloWorld */
export function camelCase(text: string): string {
  return splitWords(text)
    .map((word, index) =>
      index === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    )
    .join('')
}

/** 转短横线：helloWorld => hello-world */
export function kebabCase(text: string): string {
  return splitWords(text)
    .map((word) => word.toLowerCase())
    .join('-')
}

/** 转下划线：helloWorld => hello_world */
export function snakeCase(text: string): string {
  return splitWords(text)
    .map((word) => word.toLowerCase())
    .join('_')
}

/** 截断文本，超出长度追加后缀（默认 …） */
export function truncate(text: string, length: number, suffix = '…'): string {
  return text.length > length ? text.slice(0, length) + suffix : text
}

/** 转义 HTML 特殊字符，防止注入 */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** 还原被转义的 HTML 特殊字符 */
export function unescapeHtml(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
}

/** 转义正则特殊字符，便于将文本安全嵌入 RegExp */
export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 生成指定长度的随机字符串（默认字母数字） */
export function randomString(
  length: number,
  chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
): string {
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * 简单模板插值：template('你好 {{name}}', { name: '张三' }) => '你好 张三'
 * 未提供的占位符保留原样
 */
export function template(text: string, data: Record<string, unknown>): string {
  return text.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (raw, key: string) => {
    const value = key.split('.').reduce<any>((acc, part) => acc?.[part], data)
    return value == null ? raw : String(value)
  })
}

/** 字符串是否为整数（允许前导负号） */
export function isInteger(text: string): boolean {
  return /^-?\d+$/.test(text)
}

/** 字符串是否为数值（允许小数，不含科学计数法） */
export function isNumeric(text: string): boolean {
  return /^-?\d+(\.\d+)?$/.test(text)
}

/** 去除首部字符：未传 chars 等同 trimStart，传入时剥离所有出现在字符集中的首字符 */
export function stripStart(text: string, chars?: string): string {
  if (!chars) return text.trimStart()
  let i = 0
  while (i < text.length && chars.includes(text[i])) i++
  return text.slice(i)
}

/** 去除尾部字符：未传 chars 等同 trimEnd，传入时剥离所有出现在字符集中的尾字符 */
export function stripEnd(text: string, chars?: string): string {
  if (!chars) return text.trimEnd()
  let i = text.length
  while (i > 0 && chars.includes(text[i - 1])) i--
  return text.slice(0, i)
}

/** 去除两端字符：未传 chars 等同 trim，传入时剥离所有出现在字符集中的首尾字符 */
export function strip(text: string, chars?: string): string {
  return stripEnd(stripStart(text, chars), chars)
}
