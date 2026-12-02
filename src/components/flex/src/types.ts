/** 主轴方向 */
export type FlexDirection = 'row' | 'row-reverse' | 'column' | 'column-reverse'

/** 换行行为 */
export type FlexWrap = 'nowrap' | 'wrap' | 'wrap-reverse'

/** 主轴对齐 */
export type FlexJustify =
  | 'normal'
  | 'start'
  | 'end'
  | 'center'
  | 'between'
  | 'around'
  | 'evenly'
  | 'stretch'
  | (string & {})

/** 交叉轴对齐（含首末行整体的 align-content 取值） */
export type FlexAlign =
  'normal' | 'stretch' | 'start' | 'end' | 'center' | 'baseline' | (string & {})

/** 间距预设，映射到 8 / 16 / 24px */
export type FlexGapPreset = 'small' | 'middle' | 'large'

/** 间距：数字按 px，字符串原样（支持 "8px 16px" 双值与 small/middle/large 预设） */
export type FlexGap = number | string

/** 单个断点下的覆盖配置 */
export interface FlexResponsive {
  direction?: FlexDirection
  wrap?: boolean | FlexWrap
  justify?: FlexJustify
  align?: FlexAlign
  content?: FlexAlign
  gap?: FlexGap
}

/** 可随断点覆盖的属性集合 */
export type FlexTrackKey = keyof FlexResponsive

/** 子项交叉轴对齐，优先级高于容器的 align */
export type FlexSelf = 'auto' | 'normal' | 'stretch' | 'start' | 'end' | 'center' | 'baseline'
