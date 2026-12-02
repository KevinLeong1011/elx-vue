import { createRouter, createWebHashHistory } from 'vue-router'
import type { Component } from 'vue'
import GuideDoc from './views/GuideDoc.vue'
import RouterDoc from './views/RouterDoc.vue'
import RequestDoc from './views/RequestDoc.vue'
import AlertDoc from './views/AlertDoc.vue'
import CardDoc from './views/CardDoc.vue'
import CascaderDoc from './views/CascaderDoc.vue'
import ConfirmButtonDoc from './views/ConfirmButtonDoc.vue'
import DivideGroupDoc from './views/DivideGroupDoc.vue'
import ListItemDoc from './views/ListItemDoc.vue'
import HistoryItemDoc from './views/HistoryItemDoc.vue'
import IconDoc from './views/IconDoc.vue'
import PaginationDoc from './views/PaginationDoc.vue'
import RadioListDoc from './views/RadioListDoc.vue'
import CheckboxListDoc from './views/CheckboxListDoc.vue'
import ListDoc from './views/ListDoc.vue'
import FlagEnumSelectDoc from './views/FlagEnumSelectDoc.vue'
import InplaceDoc from './views/InplaceDoc.vue'
import JsonDoc from './views/JsonDoc.vue'
import JsonTableDoc from './views/JsonTableDoc.vue'
import CalendarDoc from './views/CalendarDoc.vue'
import PipeDoc from './views/PipeDoc.vue'
import PivotDoc from './views/PivotDoc.vue'
import FormDoc from './views/FormDoc.vue'
import FlexDoc from './views/FlexDoc.vue'
import GridDoc from './views/GridDoc.vue'
import TableDoc from './views/TableDoc.vue'
import TourDoc from './views/TourDoc.vue'
import AnchorDoc from './views/AnchorDoc.vue'
import SideToolbarDoc from './views/SideToolbarDoc.vue'
import SplitPanelDoc from './views/SplitPanelDoc.vue'
import PageHeaderDoc from './views/PageHeaderDoc.vue'
import RouterMenuDoc from './views/RouterMenuDoc.vue'
import ProgressDoc from './views/ProgressDoc.vue'
import WizardDoc from './views/WizardDoc.vue'
import WaterMaskDoc from './views/WaterMaskDoc.vue'
import HangingDoc from './views/HangingDoc.vue'

export interface DocPage {
  id: string
  group: '开发指南' | '核心能力' | '扩展组件' | '特殊效果'
  name: string
  subtitle?: string
  component: Component
}

export const pages: DocPage[] = [
  { id: 'guide', group: '开发指南', name: '快速上手', component: GuideDoc },
  { id: 'router', group: '核心能力', name: 'Router', subtitle: '路由核心', component: RouterDoc },
  {
    id: 'request',
    group: '核心能力',
    name: 'Request',
    subtitle: '请求核心',
    component: RequestDoc,
  },
  {
    id: 'alert',
    group: '扩展组件',
    name: 'Alert',
    subtitle: '警告提示',
    component: AlertDoc,
  },
  {
    id: 'card',
    group: '扩展组件',
    name: 'Card',
    subtitle: '卡片容器',
    component: CardDoc,
  },
  {
    id: 'cascader',
    group: '扩展组件',
    name: 'Cascader',
    subtitle: '级联选择',
    component: CascaderDoc,
  },
  {
    id: 'confirm-button',
    group: '扩展组件',
    name: 'ConfirmButton',
    subtitle: '确认按钮',
    component: ConfirmButtonDoc,
  },
  {
    id: 'divide-group',
    group: '扩展组件',
    name: 'DivideGroup',
    subtitle: '分隔线组',
    component: DivideGroupDoc,
  },
  {
    id: 'icon',
    group: '扩展组件',
    name: 'Icon',
    subtitle: '图标',
    component: IconDoc,
  },
  {
    id: 'list-item',
    group: '扩展组件',
    name: 'ListItem',
    subtitle: '列表项',
    component: ListItemDoc,
  },
  {
    id: 'history-item',
    group: '扩展组件',
    name: 'HistoryItem',
    subtitle: '历史记录',
    component: HistoryItemDoc,
  },
  {
    id: 'pagination',
    group: '扩展组件',
    name: 'Pagination',
    subtitle: '分页',
    component: PaginationDoc,
  },
  {
    id: 'radio-list',
    group: '扩展组件',
    name: 'RadioList',
    subtitle: '单选列表',
    component: RadioListDoc,
  },
  {
    id: 'checkbox-list',
    group: '扩展组件',
    name: 'CheckboxList',
    subtitle: '多选列表',
    component: CheckboxListDoc,
  },
  {
    id: 'list',
    group: '扩展组件',
    name: 'List',
    subtitle: '下拉列表',
    component: ListDoc,
  },
  {
    id: 'flag-enum-select',
    group: '扩展组件',
    name: 'FlagEnumSelect',
    subtitle: '标志枚举选择',
    component: FlagEnumSelectDoc,
  },
  {
    id: 'inplace',
    group: '扩展组件',
    name: 'Inplace',
    subtitle: '就地编辑',
    component: InplaceDoc,
  },
  {
    id: 'json',
    group: '扩展组件',
    name: 'Json',
    subtitle: 'JSON 输入',
    component: JsonDoc,
  },
  {
    id: 'json-table',
    group: '扩展组件',
    name: 'JsonTable',
    subtitle: 'JSON 表格',
    component: JsonTableDoc,
  },
  {
    id: 'calendar',
    group: '扩展组件',
    name: 'Calendar',
    subtitle: '日历',
    component: CalendarDoc,
  },
  {
    id: 'pipe',
    group: '扩展组件',
    name: 'Pipe',
    subtitle: '数据管道',
    component: PipeDoc,
  },
  {
    id: 'pivot',
    group: '扩展组件',
    name: 'Pivot',
    subtitle: '数据透视',
    component: PivotDoc,
  },
  {
    id: 'form',
    group: '扩展组件',
    name: 'Form',
    subtitle: '表单',
    component: FormDoc,
  },
  {
    id: 'flex',
    group: '扩展组件',
    name: 'Flex',
    subtitle: '弹性布局',
    component: FlexDoc,
  },
  {
    id: 'grid',
    group: '扩展组件',
    name: 'Grid',
    subtitle: '网格布局',
    component: GridDoc,
  },
  {
    id: 'table',
    group: '扩展组件',
    name: 'Table',
    subtitle: '表格',
    component: TableDoc,
  },
  {
    id: 'tour',
    group: '扩展组件',
    name: 'Tour',
    subtitle: '自动引导',
    component: TourDoc,
  },
  {
    id: 'anchor',
    group: '扩展组件',
    name: 'Anchor',
    subtitle: '锚点导航',
    component: AnchorDoc,
  },
  {
    id: 'side-toolbar',
    group: '扩展组件',
    name: 'SideToolbar',
    subtitle: '侧边工具栏',
    component: SideToolbarDoc,
  },
  {
    id: 'split-panel',
    group: '扩展组件',
    name: 'SplitPanel',
    subtitle: '分栏面板',
    component: SplitPanelDoc,
  },
  {
    id: 'page-header',
    group: '扩展组件',
    name: 'PageHeader',
    subtitle: '页头',
    component: PageHeaderDoc,
  },
  {
    id: 'router-menu',
    group: '扩展组件',
    name: 'RouterMenu',
    subtitle: '路由菜单',
    component: RouterMenuDoc,
  },
  {
    id: 'progress',
    group: '扩展组件',
    name: 'Progress',
    subtitle: '多段进度条',
    component: ProgressDoc,
  },
  {
    id: 'wizard',
    group: '扩展组件',
    name: 'Wizard',
    subtitle: '向导',
    component: WizardDoc,
  },
  {
    id: 'water-mask',
    group: '特殊效果',
    name: 'WaterMask',
    subtitle: '水感蒙层',
    component: WaterMaskDoc,
  },
  {
    id: 'hanging',
    group: '特殊效果',
    name: 'Hanging',
    subtitle: '悬挂效果',
    component: HangingDoc,
  },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/guide' },
    ...pages.map((page) => ({
      path: `/${page.id}`,
      name: page.id,
      component: page.component,
      meta: { title: page.subtitle ? `${page.name} ${page.subtitle}` : page.name },
    })),
    { path: '/:pathMatch(.*)*', redirect: '/guide' },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} - elx-vue` : 'elx-vue'
})
