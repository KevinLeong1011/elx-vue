import type { ElxGlobalConfig } from './types'

/**
 * 内置默认值
 *
 * 这些值就是组件此前的内置默认值，接入全局配置后从 withDefaults 挪到这里：
 * 只有让「业务未传」的 prop 保持 undefined，provideConfig 下发的默认值才有机会生效。
 * 未提供任何全局配置时，解析结果与改动前完全一致。
 */
export const defaultConfig: ElxGlobalConfig = {
  table: {
    // 保持 undefined，沿用「任一工具功能启用即自动显示工具栏」的推导
    toolbar: undefined,
    searchable: false,
    columnConfig: false,
    remote: false,
    uploadable: false,
    templateUrl: undefined,
    exportable: false,
    exportFileName: 'export',
    paginationProps: undefined,
  },
}
