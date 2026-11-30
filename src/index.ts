import type { App, Plugin } from 'vue'
import * as components from './components'

export * from './components'
export * from './core'
export * from './utils'
export { withInstall } from './utils/with-install'
export type { SFCWithInstall } from './utils/with-install'

export const version = '0.1.0'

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