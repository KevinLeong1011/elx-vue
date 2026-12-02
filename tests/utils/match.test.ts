import { describe, expect, it } from 'vitest'
import { createMatcher, filterByQuery, findByQuery, matches } from '../../src/utils/match'

interface Doc {
  a?: number | null
  name?: string
  score?: number
  status?: string
  tags?: string[]
  user?: { name?: string; profile?: { age?: number; city?: string | null } }
}

const list: Doc[] = [
  { a: 1, name: 'alice', score: 90, status: 'done' },
  { a: 2, name: 'bob', score: 60, status: 'todo' },
  { a: 3, name: 'carol', score: 75, status: 'done' },
  { name: 'dave' },
]

describe('matches - undefined 条件键（历史 bug 回归）', () => {
  it('值为 undefined 的条件视为未填写并跳过，而非提前返回', () => {
    expect(matches({ a: 1, b: 2 }, { a: 1, b: undefined, c: undefined })).toBe(true)
    expect(matches({ a: 1 }, { a: undefined })).toBe(true)
    expect(matches({}, { a: undefined })).toBe(true)
  })

  it('undefined 键被跳过后，后续键仍继续参与匹配', () => {
    // 修复前：遇到 undefined 条件提前 return，后面的 $gte:90 不会被评估
    expect(matches({ a: 1, score: 80 }, { a: undefined, score: { $gte: 90 } })).toBe(false)
    expect(matches({ a: 1, score: 95 }, { a: undefined, score: { $gte: 90 } })).toBe(true)
  })

  it('null 条件不是"未填写"，按等值匹配处理', () => {
    expect(matches({ a: null }, { a: null })).toBe(true)
    expect(matches({ a: 1 }, { a: null })).toBe(false)
    expect(matches({}, { a: null })).toBe(false)
  })
})

describe('matches - 操作符', () => {
  it('比较操作符 $gt / $gte / $lt / $lte', () => {
    expect(matches({ score: 60 }, { score: { $gte: 60, $lt: 90 } })).toBe(true)
    expect(matches({ score: 60 }, { score: { $gt: 60 } })).toBe(false)
    expect(matches({ score: 100 }, { score: { $lte: 90 } })).toBe(false)
  })

  it('字符串比较同样可用，非可比类型返回 false', () => {
    expect(matches({ name: 'b' }, { name: { $gt: 'a' } })).toBe(true)
    expect(matches({ a: { x: 1 } }, { a: { $gt: 1 } })).toBe(false)
  })

  it('$in / $nin', () => {
    expect(matches({ status: 'done' }, { status: { $in: ['done', 'doing'] } })).toBe(true)
    expect(matches({ status: 'todo' }, { status: { $in: ['done', 'doing'] } })).toBe(false)
    expect(matches({ status: 'todo' }, { status: { $nin: ['done'] } })).toBe(true)
    expect(matches({ a: null }, { a: { $in: [null, 1] } })).toBe(true)
  })

  it('$regex 仅作用于字符串', () => {
    expect(matches({ name: 'Alice' }, { name: { $regex: /^ali/i } })).toBe(true)
    expect(matches({ a: 1 }, { a: { $regex: /1/ } })).toBe(false)
  })

  it('$exists：null 与 undefined 均视为不存在', () => {
    expect(matches({ a: 0 }, { a: { $exists: true } })).toBe(true)
    expect(matches({ a: null }, { a: { $exists: true } })).toBe(false)
    expect(matches({ a: null }, { a: { $exists: false } })).toBe(true)
    expect(matches({}, { a: { $exists: false } })).toBe(true)
  })

  it('多操作符之间为 AND 关系', () => {
    expect(matches({ score: 70 }, { score: { $gte: 60, $lte: 80 } })).toBe(true)
    expect(matches({ score: 90 }, { score: { $gte: 60, $lte: 80 } })).toBe(false)
  })

  it('空操作符对象视为恒真', () => {
    expect(matches({ a: 1 }, { a: {} })).toBe(true)
  })

  it('不支持的 $ 操作符抛出异常', () => {
    expect(() => matches({ a: 1 }, { a: { $foo: 1 } })).toThrow('Unsupported operator: $foo')
  })
})

describe('matches - 路径与嵌套', () => {
  it('点表示法嵌套路径', () => {
    const doc: Doc = { user: { name: 'chen', profile: { age: 20, city: null } } }
    expect(matches(doc, { 'user.name': 'chen' })).toBe(true)
    expect(matches(doc, { 'user.profile.age': { $gte: 18 } })).toBe(true)
    expect(matches(doc, { 'user.profile.city': { $exists: true } })).toBe(false)
    expect(matches(doc, { 'user.missing.deep': { $exists: false } })).toBe(true)
  })

  it('路径中间节点为空时安全返回兜底而不抛错', () => {
    expect(matches({ user: undefined }, { 'user.profile.age': 20 })).toBe(false)
    expect(matches(undefined, { 'a.b': 1 })).toBe(false)
    expect(matches(null, { 'a.b': { $exists: false } })).toBe(true)
  })

  it('非操作符对象递归匹配嵌套字段', () => {
    const doc: Doc = { user: { name: 'chen', profile: { age: 20 } } }
    expect(matches(doc, { user: { name: 'chen' } })).toBe(true)
    expect(matches(doc, { user: { profile: { age: 20 } } })).toBe(true)
    expect(matches(doc, { user: { name: 'li' } })).toBe(false)
  })

  it('顶层多键之间为 AND 关系', () => {
    expect(matches({ a: 1, status: 'done' }, { a: 1, status: 'done' })).toBe(true)
    expect(matches({ a: 1, status: 'todo' }, { a: 1, status: 'done' })).toBe(false)
  })
})

describe('matches - 逻辑操作符', () => {
  it('$or 任一子条件命中即真，空数组为假', () => {
    expect(matches({ score: 90 }, { $or: [{ score: { $lt: 60 } }, { score: { $gte: 90 } }] })).toBe(
      true,
    )
    expect(matches({ score: 70 }, { $or: [{ score: { $lt: 60 } }, { score: { $gte: 90 } }] })).toBe(
      false,
    )
    expect(matches({ score: 70 }, { $or: [] })).toBe(false)
  })

  it('$and 全部子条件命中才真，空数组为真', () => {
    expect(
      matches({ score: 70 }, { $and: [{ score: { $gte: 60 } }, { score: { $lte: 80 } }] }),
    ).toBe(true)
    expect(
      matches({ score: 90 }, { $and: [{ score: { $gte: 60 } }, { score: { $lte: 80 } }] }),
    ).toBe(false)
    expect(matches({ score: 70 }, { $and: [] })).toBe(true)
  })

  it('非法 query（非对象）返回 false', () => {
    expect(matches({}, undefined as never)).toBe(false)
    expect(matches({}, 'a' as never)).toBe(false)
  })
})

describe('辅助函数', () => {
  it('createMatcher 返回可复用的匹配函数', () => {
    const isDone = createMatcher<Doc>({ status: 'done' })
    expect(list.filter(isDone).map((d) => d.name)).toEqual(['alice', 'carol'])
  })

  it('filterByQuery 组合 undefined 跳过与操作符', () => {
    expect(
      filterByQuery(list, { status: undefined, score: { $gte: 75 } }).map((d) => d.name),
    ).toEqual(['alice', 'carol'])
  })

  it('findByQuery 返回第一个命中项，无命中返回 undefined', () => {
    expect(findByQuery(list, { score: { $lt: 80 } })?.name).toBe('bob')
    expect(findByQuery(list, { score: { $gt: 1000 } })).toBeUndefined()
  })
})
