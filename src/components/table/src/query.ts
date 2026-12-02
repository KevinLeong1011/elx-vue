import type { TableQueryCondition, TableQueryOperator, TableQueryState } from './types'
import { get, deepClone } from '../../../utils'

/** 操作符选项（高级查询下拉） */
export const operatorOptions: { value: TableQueryOperator; label: string }[] = [
  { value: 'contains', label: '包含' },
  { value: 'eq', label: '等于' },
  { value: 'ne', label: '不等于' },
  { value: 'gt', label: '大于' },
  { value: 'ge', label: '大于等于' },
  { value: 'lt', label: '小于' },
  { value: 'le', label: '小于等于' },
  { value: 'between', label: '介于' },
  { value: 'empty', label: '为空' },
  { value: 'notEmpty', label: '不为空' },
]

/** 创建空查询参数 */
export function createQuery(): TableQueryState {
  return {}
}

/** 深拷贝查询参数，避免受控 props 与内部状态互相污染 */
export function cloneQuery(query: TableQueryState): TableQueryState {
  return deepClone(query)
}

/** 本地查询模型，仅用于解析查询参数并执行前端过滤 */
interface LocalQueryState {
  keyword: string
  logic: 'and' | 'or'
  conditions: TableQueryCondition[]
}

const operators = new Set<string>(operatorOptions.map((option) => option.value))

/** 将 `字段__操作符` 查询参数解析为本地条件模型，无法识别的 key 不参与本地过滤 */
function parseLocalQuery(query: TableQueryState): LocalQueryState {
  const conditions: TableQueryCondition[] = []
  for (const [key, value] of Object.entries(query)) {
    if (key === 'keyword' || key === 'logic') continue
    const separator = key.lastIndexOf('__')
    if (separator <= 0) continue
    const field = key.slice(0, separator)
    const operator = key.slice(separator + 2)
    if (!operators.has(operator)) continue
    conditions.push({ field, operator: operator as TableQueryOperator, value })
  }
  return {
    keyword: typeof query.keyword === 'string' ? query.keyword : '',
    logic: query.logic === 'or' ? 'or' : 'and',
    conditions,
  }
}

/** 条件是否完整可执行（字段已选、需要值的操作符已填值） */
export function isConditionReady(condition: TableQueryCondition): boolean {
  if (!condition.field) return false
  if (condition.operator === 'empty' || condition.operator === 'notEmpty') return true
  if (condition.operator === 'between') {
    return (
      Array.isArray(condition.value) &&
      condition.value.length === 2 &&
      condition.value.every((v) => v != null && v !== '')
    )
  }
  return condition.value != null && condition.value !== ''
}

/** 统计生效的高级条件数 */
export function countConditions(query: TableQueryState): number {
  return parseLocalQuery(query).conditions.filter(isConditionReady).length
}

/** 数值优先比较，双方可转数值时按数值，否则按字符串 */
function compare(a: any, b: any): number {
  const na = Number(a)
  const nb = Number(b)
  if (a != null && a !== '' && b != null && b !== '' && !Number.isNaN(na) && !Number.isNaN(nb)) {
    return na === nb ? 0 : na > nb ? 1 : -1
  }
  const sa = String(a ?? '')
  const sb = String(b ?? '')
  return sa === sb ? 0 : sa > sb ? 1 : -1
}

/** 判断单行是否满足条件 */
export function matchCondition(row: any, condition: TableQueryCondition): boolean {
  const value = get(row, condition.field)
  const target = condition.value
  switch (condition.operator) {
    case 'contains':
      return String(value ?? '')
        .toLowerCase()
        .includes(String(target ?? '').toLowerCase())
    case 'eq':
      return compare(value, target) === 0
    case 'ne':
      return compare(value, target) !== 0
    case 'gt':
      return compare(value, target) > 0
    case 'ge':
      return compare(value, target) >= 0
    case 'lt':
      return compare(value, target) < 0
    case 'le':
      return compare(value, target) <= 0
    case 'between':
      return compare(value, target?.[0]) >= 0 && compare(value, target?.[1]) <= 0
    case 'empty':
      return value == null || value === ''
    case 'notEmpty':
      return value != null && value !== ''
    default:
      return true
  }
}

/**
 * 按查询参数过滤行数据（前端模式）
 *
 * 关键词在 fields 字段间任一命中即通过；高级条件按 logic 组合；两者之间为 AND。
 */
export function filterRows<T = any>(rows: T[], query: TableQueryState, fields: string[]): T[] {
  const localQuery = parseLocalQuery(query)
  const keyword = localQuery.keyword.trim().toLowerCase()
  const conditions = localQuery.conditions.filter(isConditionReady)
  if (!keyword && !conditions.length) return rows
  return rows.filter((row) => {
    if (keyword) {
      const hit = fields.some((field) =>
        String(get(row, field) ?? '')
          .toLowerCase()
          .includes(keyword),
      )
      if (!hit) return false
    }
    if (!conditions.length) return true
    return localQuery.logic === 'or'
      ? conditions.some((condition) => matchCondition(row, condition))
      : conditions.every((condition) => matchCondition(row, condition))
  })
}
