/** 展示态与编辑态切换的动画效果 */
export type InplaceEffect = 'fade' | 'zoom' | 'slide' | 'flip'

/** 进入编辑态的触发方式 */
export type InplaceTrigger = 'click' | 'dblclick'

/** 内置编辑器类型 */
export type InplaceType = 'text' | 'textarea'

/**
 * 提交前钩子：返回 false（或 resolve false / 抛出异常）时中断提交并播放抖动动画，
 * 返回 true 时正式提交值。可在此执行异步校验或保存请求。
 */
export type InplaceBeforeChange = (value: string) => boolean | Promise<boolean>
