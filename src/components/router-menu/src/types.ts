import type { Component } from 'vue'

/** 图标名 -> 图标组件 的映射，配合路由 meta.icon 使用 */
export type RouterMenuIcons = Record<string, Component>
