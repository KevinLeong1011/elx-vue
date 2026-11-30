import type { ComputedRef } from 'vue'

/** 轨道配置：数字按等分列（行）数处理，字符串原样作为 grid-template 轨道写法 */
export type GridTracks = number | string

/** 响应式断点，宽度阈值与 Element Plus 栅格一致：sm ≥768、md ≥992、lg ≥1200 */
export type GridBreakpoint = 'sm' | 'md' | 'lg'

/** ElxGrid 母网格上下文，子项据此换算跨行跨列 */
export interface GridContext {
  cols: number
  rows?: number
}

/** provide/inject key：ElxGrid 向 ElxGridItem 传递行列配置 */
export const GRID_KEY = Symbol('elx-grid')

export type GridContextRef = ComputedRef<GridContext>
