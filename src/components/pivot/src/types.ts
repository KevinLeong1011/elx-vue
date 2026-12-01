/** 统计结果行 */
export type PivotRow = Record<string, any>

/** 字段的展示描述：列头文本 + 单元格翻译 */
export interface PivotField {
  label?: string
  formatter?: (row: PivotRow) => string
}

/** 树节点，value 为该分支的合计；v2 认的字段名就是 children */
export interface PivotNode {
  id: string
  /** 本级分组取值，上级层级靠 v2 的缩进表达 */
  title: string
  /** 本级分组字段在 colors 里的颜色，没给则跟着分支行默认样式 */
  color?: string
  value: number
  children?: PivotNode[]
}
