import { applyPipe } from '../../pipe/src/pipes'
import { get } from '../../../utils'
import type { TableExportColumn } from './types'

/** 含分隔符 / 引号 / 换行的单元格需用双引号包裹，内部引号翻倍转义 */
function escapeCell(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

/** 单元格文本：按路径取值，列上有 pipe 时套用同款管道，与页面显示一致 */
function cellText(row: any, column: TableExportColumn): string {
  const value = column.pipe ? applyPipe(get(row, column.prop), column.pipe) : get(row, column.prop)
  if (value == null) return ''
  return typeof value === 'object' ? JSON.stringify(value) : String(value)
}

/** 行列数据转 CSV 文本（首行为表头） */
export function toCsv(rows: any[], columns: TableExportColumn[]): string {
  const line = (cells: string[]) => cells.map(escapeCell).join(',')
  return [
    line(columns.map((column) => column.label)),
    ...rows.map((row) => line(columns.map((column) => cellText(row, column)))),
  ].join('\r\n')
}

/** 导出当前页数据为 CSV 文件；前置 BOM 以免 Excel 打开中文乱码 */
export function exportCsv(rows: any[], columns: TableExportColumn[], filename = 'export'): void {
  const blob = new Blob([`\ufeff${toCsv(rows, columns)}`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = /\.csv$/i.test(filename) ? filename : `${filename}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
