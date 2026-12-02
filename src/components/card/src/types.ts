/** 卡片尺寸，控制头部（header）与底部（footer）的高度 */
export type ElxCardSize = 'large' | 'default' | 'small'

/**
 * 卡片视觉层次：
 * - elevated：默认，浮于页面之上（外阴影/边框）
 * - sunken：凹进页面，内阴影 + 略深底色，适合只读信息区、代码/日志预览、禁用态容器
 */
export type ElxCardVariant = 'elevated' | 'sunken'
