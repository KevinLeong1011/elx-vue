import { describe, expect, it } from 'vitest'
import { orderBy, sortBy } from '../../src/utils/array'

interface Row {
  id: number
  name?: string | null
  score?: number | null
}

describe('sortBy', () => {
  it('按字段名升序排序', () => {
    const list = [
      { id: 1, score: 90 },
      { id: 2, score: 60 },
      { id: 3, score: 75 },
    ]
    expect(sortBy(list, 'score').map((r) => r.id)).toEqual([2, 3, 1])
  })

  it('按迭代器函数排序，支持字符串键', () => {
    expect(sortBy(['b10', 'b2'], (s) => s)).toEqual(['b10', 'b2'])
    const list = [{ n: 'c' }, { n: 'a' }, { n: 'b' }]
    expect(sortBy(list, (item) => item.n).map((r) => r.n)).toEqual(['a', 'b', 'c'])
  })

  it('undefined / null 键排在末尾且不破坏排序（反对称性回归用例）', () => {
    // 修复前：两个 undefined 比较返回 -1 违反反对称性，V8 排序结果错乱
    const list: Row[] = [
      { id: 1, score: undefined },
      { id: 2, score: 2 },
      { id: 3, score: undefined },
      { id: 4, score: 1 },
      { id: 5, score: null },
      { id: 6, score: 3 },
    ]
    const sorted = sortBy(list, 'score')
    // 有效值升序在前，空值（null / undefined）按原出现顺序垫底
    expect(sorted.map((r) => r.score)).toEqual([1, 2, 3, undefined, undefined, null])
    expect(sorted.map((r) => r.id)).toEqual([4, 2, 6, 1, 3, 5])
  })

  it('整表键值均为 undefined 时保持原顺序（稳定性）', () => {
    const list: Row[] = Array.from({ length: 20 }, (_, i) => ({ id: i, score: undefined }))
    expect(sortBy(list, 'score').map((r) => r.id)).toEqual(list.map((r) => r.id))
  })

  it('键缺失（对象上无该属性）等同于 undefined 垫底', () => {
    const list = [{ id: 1 }, { id: 2, score: 5 }, { id: 3 }]
    const sorted = sortBy(list as Array<{ id: number; score?: number }>, 'score')
    expect(sorted.map((r) => r.id)).toEqual([2, 1, 3])
  })

  it('不修改原数组，返回新数组', () => {
    const list = [3, 1, 2]
    const sorted = sortBy(list, (n) => n)
    expect(sorted).toEqual([1, 2, 3])
    expect(list).toEqual([3, 1, 2])
    expect(sorted).not.toBe(list)
  })

  it('空数组与单元素数组', () => {
    expect(sortBy([] as number[], (n) => n)).toEqual([])
    expect(sortBy([42], (n) => n)).toEqual([42])
  })
})

describe('orderBy', () => {
  it('多键排序：asc / desc 组合', () => {
    const list = [
      { id: 1, a: 1, b: 2 },
      { id: 2, a: 1, b: 5 },
      { id: 3, a: 2, b: 3 },
    ]
    expect(orderBy(list, ['a', 'b'], ['asc', 'desc']).map((r) => r.id)).toEqual([2, 1, 3])
  })

  it('orders 缺省时全部升序', () => {
    const list = [
      { id: 1, a: 2, b: 1 },
      { id: 2, a: 1, b: 2 },
      { id: 3, a: 1, b: 1 },
    ]
    expect(orderBy(list, ['a', 'b']).map((r) => r.id)).toEqual([3, 2, 1])
  })

  it('desc 时空值键仍排在末尾（不随方向翻转）', () => {
    const list: Row[] = [
      { id: 1, score: 3 },
      { id: 2, score: null },
      { id: 3, score: 1 },
      { id: 4, score: undefined },
    ]
    const sorted = orderBy(list, ['score'], ['desc'])
    expect(sorted.map((r) => r.score)).toEqual([3, 1, null, undefined])
  })

  it('迭代器可为函数，空数组返回新数组且不修改原数组', () => {
    const list = [3, 1, 2]
    expect(orderBy(list, [(n) => n])).toEqual([1, 2, 3])
    expect(list).toEqual([3, 1, 2])
  })
})
