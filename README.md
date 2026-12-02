# elx-vue

基于 [Element Plus](https://element-plus.org/) 的 Vue 3 扩展组件库。

## 特性

- **渐进式增强** — 在 Element Plus 基础上封装，不重复造轮子
- **类型安全** — 全面 TypeScript，提供完整类型声明
- **按需引入** — 支持单独导入任意组件，也可全量注册
- **零额外样式负担** — 构建产物含独立 `style.css`，与 Element Plus 样式互不干扰

## 安装

```bash
# pnpm（推荐）
pnpm add elx-vue

# npm
npm install elx-vue

# yarn
yarn add elx-vue
```

> `elx-vue` 依赖 `vue`、`element-plus`、`axios`、`vue-router` 作为 peerDependencies，请确保已安装。

## 快速开始

### 全量注册

```ts
// main.ts
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import ElxVue from 'elx-vue'
import 'elx-vue/style.css'
import App from './App.vue'

const app = createApp(App)
app.use(ElementPlus)
app.use(ElxVue)
app.mount('#app')
```

### 按需引入

```vue
<script setup lang="ts">
import { ElxTable, ElxPagination } from 'elx-vue'
import 'elx-vue/style.css'
</script>

<template>
  <ElxTable :data="list" :columns="columns" />
</template>
```

## 组件一览

| 类别 | 组件 |
|------|------|
| 布局 | `ElxFlex` `ElxGrid` `ElxSplitPanel` `ElxDivideGroup` |
| 表单 | `ElxForm` `ElxCheckboxList` `ElxRadioList` `ElxFlagEnumSelect` `ElxInplace` |
| 数据展示 | `ElxTable` `ElxJson` `ElxJsonTable` `ElxPivot` `ElxList` `ElxListItem` `ElxCalendar` `ElxHistoryItem` |
| 导航 | `ElxAnchor` `ElxRouterMenu` `ElxPageHeader` `ElxPagination` `ElxSideToolbar` |
| 反馈 | `ElxAlert` `ElxConfirmButton` `ElxProgress` `ElxTour` `ElxWizard` |
| 工具 | `ElxPipe` |

## 核心能力

### 请求模块（`elx-vue/core`）

封装 Axios，提供统一的响应模型与错误处理：

```ts
import { createRequest } from 'elx-vue'

const request = createRequest({ baseURL: '/api' })

const data = await request.get<User[]>('/users')
```

### 路由模块（`elx-vue/core`）

从业务路由配置自动生成菜单树、面包屑，并支持权限控制：

```ts
import { createRouterMenu, useBreadcrumbs } from 'elx-vue'
```

### 工具函数（`elx-vue/utils`）

```ts
import { is, deepClone, sortBy, uuid } from 'elx-vue'
```

## 开发

```bash
# 克隆仓库
git clone https://github.com/your-org/elx-vue.git
cd elx-vue

# 安装依赖
pnpm install

# 启动 Playground 文档（开发模式）
pnpm dev

# 类型检查
pnpm typecheck

# 运行测试
pnpm test

# 代码规范检查
pnpm lint

# 构建产物
pnpm build
```

## 目录结构

```
src/
  components/     各组件独立目录（index.ts / src/*.vue / src/*.scss）
  core/           请求、路由等非组件核心能力
  utils/          通用工具函数
  index.ts        库入口
playground/       文档与 Demo 站点
tests/            单元测试（vitest）
```

## License

[LGPL-2.1](./LICENSE)
