import { describe, expect, it } from 'vitest'
import { toCsv } from '../../src/components/table/src/export'
import type { TableExportColumn } from '../../src/components/table/src/types'

const columns: TableExportColumn[] = [
  { prop: 'name', label: '姓名' },
  { prop: 'salary', label: '薪资', pipe: 'currency' },
  { prop: 'city', label: '城市' },
]

describe('table toCsv', () => {
  it('首行输出列名，行间用 CRLF', () => {
    const csv = toCsv([{ name: '张三', salary: 100, city: '杭州' }], columns)
    expect(csv).toBe('姓名,薪资,城市\r\n张三,¥100.00,杭州')
  })

  it('含逗号 / 引号的值用双引号包裹并转义', () => {
    const csv = toCsv([{ name: '李,四', salary: 1, city: 'a"b' }], columns)
    expect(csv.split('\r\n')[1]).toBe('"李,四",¥1.00,"a""b"')
  })

  it('null / undefined 输出空串，嵌套路径可取值', () => {
    const nested: TableExportColumn[] = [{ prop: 'addr.city', label: '城市' }]
    expect(toCsv([{ addr: { city: null } }], nested)).toBe('城市\r\n')
    expect(toCsv([{ addr: { city: '上海' } }], nested)).toBe('城市\r\n上海')
  })

  it('无数据时只输出表头', () => {
    expect(toCsv([], columns)).toBe('姓名,薪资,城市')
  })
})
