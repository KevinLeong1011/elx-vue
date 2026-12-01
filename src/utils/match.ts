/**
 * Mongo 风格对象查询匹配器，可用于列表的本地条件过滤（如表格高级查询）
 * 支持操作符：$eq / $ne / $gt / $gte / $lt / $lte / $in / $nin / $regex / $exists 及 $and / $or 逻辑组合
 * 键支持点表示法嵌套路径；值为 undefined 的条件视为未填写并跳过
 */
import { get } from './object'

/** 查询条件对象，如 { status: 'done', score: { $gte: 60 }, $or: [{ a: 1 }, { b: 2 }] } */
export type QueryObject = Record<string, any>

/** 判断是否是逻辑操作符对象（仅含单个 $and / $or 键） */
function isLogicOperator(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object') return false
  const keys = Object.keys(obj)
  return keys.length === 1 && (keys[0] === '$and' || keys[0] === '$or')
}

/** 判断条件对象是否是操作符对象（任意键以 $ 开头） */
function isOperatorObject(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object') return false
  return Object.keys(obj).some((key) => key.startsWith('$'))
}

/** 数值/字符串均可比较，其余类型视为不可比 */
function isComparable(value: unknown): value is number | string {
  return typeof value === 'number' || typeof value === 'string'
}

/** 评估单个字段的条件（操作符对象或简单等值） */
function evaluateCondition(value: any, condition: any): boolean {
  if (!condition || typeof condition !== 'object') {
    return value === condition
  }
  if (condition instanceof RegExp) {
    return typeof value === 'string' && condition.test(value)
  }
  if (Object.keys(condition).length === 0) return true

  for (const [operator, expected] of Object.entries(condition)) {
    switch (operator) {
      case '$eq':
        if (value !== expected) return false
        break
      case '$ne':
        if (value === expected) return false
        break
      case '$gt':
        if (!isComparable(value) || !isComparable(expected) || value <= expected) return false
        break
      case '$gte':
        if (!isComparable(value) || !isComparable(expected) || value < expected) return false
        break
      case '$lt':
        if (!isComparable(value) || !isComparable(expected) || value >= expected) return false
        break
      case '$lte':
        if (!isComparable(value) || !isComparable(expected) || value > expected) return false
        break
      case '$in':
        if (!Array.isArray(expected) || !expected.includes(value)) return false
        break
      case '$nin':
        if (!Array.isArray(expected) || expected.includes(value)) return false
        break
      case '$regex':
        if (typeof value !== 'string' || !(expected instanceof RegExp) || !expected.test(value))
          return false
        break
      case '$exists': {
        const shouldExist = Boolean(expected)
        const exists = value !== null && value !== undefined
        if (shouldExist !== exists) return false
        break
      }
      default:
        if (operator.startsWith('$')) {
          throw new Error(`Unsupported operator: ${operator}`)
        }
        return false
    }
  }
  return true
}

/** 对象是否匹配查询条件；多键之间为 AND 关系 */
export function matches(obj: any, query: QueryObject): boolean {
  if (!query || typeof query !== 'object') return false

  if (isLogicOperator(query)) {
    const logic = query as { $and?: QueryObject[]; $or?: QueryObject[] }
    const conditions = logic.$and ?? logic.$or
    if (!Array.isArray(conditions)) return false
    return logic.$and
      ? conditions.every((condition) => matches(obj, condition))
      : conditions.some((condition) => matches(obj, condition))
  }

  for (const [key, condition] of Object.entries(query)) {
    // 未填写的条件（undefined）视为不启用，跳过而非中断整体匹配
    if (condition === undefined) continue

    if (key.includes('.')) {
      if (!evaluateCondition(get(obj, key), condition)) return false
      continue
    }

    if (condition && typeof condition === 'object' && !Array.isArray(condition)) {
      if (isOperatorObject(condition)) {
        if (!evaluateCondition(get(obj, key), condition)) return false
      } else if (!matches(obj ? obj[key] : undefined, condition as QueryObject)) {
        return false
      }
      continue
    }

    if (!evaluateCondition(get(obj, key), { $eq: condition })) return false
  }

  return true
}

/** 创建查询匹配器函数，便于传入 filter/find 等高阶函数 */
export function createMatcher<T extends object>(query: QueryObject): (obj: T) => boolean {
  return (obj: T) => matches(obj, query)
}

/** 过滤出匹配查询条件的元素 */
export function filterByQuery<T extends object>(list: T[], query: QueryObject): T[] {
  return list.filter((item) => matches(item, query))
}

/** 查找第一个匹配查询条件的元素 */
export function findByQuery<T extends object>(list: T[], query: QueryObject): T | undefined {
  return list.find((item) => matches(item, query))
}
