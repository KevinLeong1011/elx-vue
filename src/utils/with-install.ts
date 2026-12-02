import type { App, Component, Directive, Plugin } from 'vue'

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

/**
 * 为指令生成配套的 install 插件，使其与组件一样可通过 app.use() 注册
 *
 * 返回独立的插件对象而非改写指令本身，避免同一指令被导出两次时重复 app.use。
 *
 * @param directive 指令实现
 * @param name 模板中使用的指令名（不含 v- 前缀）
 */
export function withInstallDirective<T>(directive: Directive<T>, name: string): Plugin {
  return {
    install: (app: App) => {
      app.directive(name, directive)
    },
  }
}
