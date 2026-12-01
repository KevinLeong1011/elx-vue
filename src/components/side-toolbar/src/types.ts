/** 默认停靠的视口边缘 */
export type SideToolbarSide = 'left' | 'right'

/** 未拖动时的纵向默认位置：'center' 垂直居中，或距视口顶部的像素值 */
export type SideToolbarOffset = number | 'center'

/** 自动隐藏后重新展开的触发方式 */
export type SideToolbarHideTrigger = 'hover' | 'click'

/** 工具栏在视口中的绝对坐标（左上角） */
export interface SideToolbarPosition {
  x: number
  y: number
}
