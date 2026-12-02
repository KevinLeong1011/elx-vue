import type { App, Plugin } from 'vue'
import * as components from './components'

// 构建期由 Vite 的 define 从 package.json 注入，避免版本号与 package.json 漂移
declare const __VERSION__: string

export * from './components'
export * from './config'
export * from './core'
export * from './locale'
export * from './utils'
export { withInstall } from './utils/with-install'
export type { SFCWithInstall } from './utils/with-install'

export const version = __VERSION__

/**
 * 全量注册所有扩展组件
 */
export function install(app: App): void {
  Object.values(components).forEach((component) => {
    const plugin = component as Plugin
    if (typeof plugin?.install === 'function') {
      app.use(plugin)
    }
  })
}

export default { install, version }
