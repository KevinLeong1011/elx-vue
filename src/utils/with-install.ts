import type { App, Component, Plugin } from 'vue'

export type SFCWithInstall<T> = T & Plugin

/**
 * 为组件补充 install 方法，使其支持 app.use() 单独注册
 */
export function withInstall<T extends Component>(component: T, name?: string): SFCWithInstall<T> {
  const comp = component as SFCWithInstall<T>
  comp.install = (app: App) => {
    const compName = name ?? (component as { name?: string }).name
    if (compName) {
      app.component(compName, component)
    }
  }
  return comp
}