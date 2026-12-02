# @makitdone/elx-vue

基于 [Element Plus](https://element-plus.org/) 的 Vue 3 扩展组件库。

## 特性

- **渐进式增强** — 在 Element Plus 基础上封装，不重复造轮子
- **类型安全** — 全面 TypeScript，提供完整类型声明
- **按需引入** — 支持单独导入任意组件，也可全量注册
- **零额外样式负担** — 构建产物含独立 `style.css`，与 Element Plus 样式互不干扰

## 安装

```bash
# pnpm（推荐）
pnpm add @makitdone/elx-vue

# npm
npm install @makitdone/elx-vue

# yarn
yarn add @makitdone/elx-vue
```

> `@makitdone/elx-vue` 依赖 `vue`、`element-plus`、`axios`、`vue-router` 作为 peerDependencies，请确保已安装。

## 快速开始

### 全量注册

```ts
// main.ts
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import ElxVue from '@makitdone/elx-vue'
import '@makitdone/elx-vue/style.css'
import App from './App.vue'

const app = createApp(App)
app.use(ElementPlus)
app.use(ElxVue)
app.mount('#app')
```

### 按需引入

```vue
<script setup lang="ts">
import { ElxTable, ElxPagination } from '@makitdone/elx-vue'
import '@makitdone/elx-vue/style.css'
</script>

<template>
  <ElxTable :data="list" :columns="columns" />
</template>
```

## 组件一览

| 类别     | 组件                                                                                                  |
| -------- | ----------------------------------------------------------------------------------------------------- |
| 通用     | `ElxIcon`                                                                                             |
| 布局     | `ElxFlex` `ElxGrid` `ElxSplitPanel` `ElxDivideGroup`                                                  |
| 表单     | `ElxForm` `ElxCheckboxList` `ElxRadioList` `ElxFlagEnumSelect` `ElxInplace`                           |
| 数据展示 | `ElxTable` `ElxJson` `ElxJsonTable` `ElxPivot` `ElxList` `ElxListItem` `ElxCalendar` `ElxHistoryItem` |
| 导航     | `ElxAnchor` `ElxRouterMenu` `ElxPageHeader` `ElxPagination` `ElxSideToolbar`                          |
| 反馈     | `ElxAlert` `ElxConfirmButton` `ElxProgress` `ElxTour` `ElxWizard`                                     |
| 工具     | `ElxPipe`                                                                                             |

## 核心能力

### core 请求能力

封装 Axios，提供统一的响应模型与错误处理：

```ts
import { createRequest } from '@makitdone/elx-vue'

const request = createRequest({ baseURL: '/api' })

const data = await request.get<User[]>('/users')
```

### core 路由能力

从业务路由配置自动生成菜单树、面包屑，并支持权限控制：

```ts
import { buildMenuItems, useRouterMenus, useBreadcrumbs } from '@makitdone/elx-vue'
```

### utils 工具函数

```ts
import { isString, isNil, deepClone, sortBy, randomString } from '@makitdone/elx-vue'
```

## 开发

```bash
# 克隆仓库
git clone https://gitee.com/makitdone/elx-vue.git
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

发布版本请执行 `pnpm release`（稳定版）或 `pnpm release:next`（预发布版），详见 [发布](#发布) 小节。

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

## 发布

> [!IMPORTANT]
> 执行以下任一命令前，请确保 git 工作区干净（无未提交改动）。流程中的 `npm version` 会在工作区脏时中止；`origin` 指向 [gitee.com/makitdone/elx-vue](https://gitee.com/makitdone/elx-vue.git)。

发布链路（两条命令共用）：

```
lint → format:check → test → build → npm version → publish → git push --follow-tags
```

任一步失败即中断，不会执行到发布与推送。

### pnpm release

发布稳定版（`latest`），版本递增使用 `npm version patch`：

```bash
pnpm release
```

- 版本号：补丁号 +1，例如 `0.1.0 → 0.1.1`
- `npm version` 自动生成版本 commit 与 tag（如 `v0.1.1`）
- `pnpm publish --no-git-checks` 发布后，`git push origin --follow-tags` 将 commit 与 tag 推送到 Gitee

### pnpm release:next

发布预发布版，版本递增使用 `npm version prerelease`：

```bash
pnpm release:next
```

- 版本号：追加预发布序号，例如 `0.1.0 → 0.1.1-0`；若已是预发布版则继续 `0.1.1-1`、`0.1.1-2`…
- 通过 `pnpm publish --tag next` 发布，不占用 `latest`，安装需显式指定：`pnpm add @makitdone/elx-vue@next`
- 同样自动生成并推送版本 commit 与 tag

## License

[LGPL-2.1](./LICENSE)
