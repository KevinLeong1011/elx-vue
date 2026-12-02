<script setup lang="ts">
import { computed, ref } from 'vue'
import { buildMenuItems, buildTabItems, matchPerm } from 'elx-vue'
import type { RouteRecordRaw } from 'vue-router'
import DemoBlock from '../components/DemoBlock.vue'
import CodeBlock from '../components/CodeBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

const emit = defineEmits<{
  (e: 'navigate', page: string): void
}>()

/* ------------------------------- 代码示例 ------------------------------- */

const quickStartCode = `import { createAppRouter } from 'elx-vue'
import { routes } from './routes'
import { useAppStore } from '@/stores/app'

// 异常页组件由业务侧提供，命名沿用 SYSTEM_ROUTE_NAMES
export const router = createAppRouter({
  routes,
  base: import.meta.env.BASE_URL,
  systemRoutes: [
    { path: '/403', name: SYSTEM_ROUTE_NAMES.forbidden, component: Exception403, meta: { access: 'public', breadcrumb: false } },
    { path: '/404', name: SYSTEM_ROUTE_NAMES.notFound, component: Exception404, meta: { access: 'public', breadcrumb: false } },
  ],
  // 注入鉴权适配器；不传 auth 则不安装访问控制守卫
  auth: {
    isLoggedIn: () => useAppStore().logged,
    perms: () => useAppStore().permCodes,
    bootstrap: () => useAppStore().restore(), // 刷新后恢复用户信息，只跑一次
  },
  title: { template: (t) => (t ? t + ' - MyApp' : 'MyApp') },
})`

const metaCode = `const routes: RouteRecordRaw[] = [
  {
    path: '/project',
    name: 'project',
    meta: { title: '项目管理', icon: 'Folder', showAs: 'catelog' },
    children: [
      {
        path: ':id',
        name: 'project-detail',
        // title 支持 :id / {id} 插值，面包屑与 document.title 自动替换
        meta: { title: '项目 :id', showAs: 'tab', perms: ['project:view'] },
      },
    ],
  },
  { path: '/login', name: 'login', meta: { title: '登录', access: 'guest', breadcrumb: false } },
]`

const accessCode = `import { canAccessRoute, hasPerm, bypassAccessGuard } from 'elx-vue'

// 命令式校验：菜单显隐、按钮禁用复用同一份数据源
const canEdit = await hasPerm('project:edit')
const allowed = await canAccessRoute(route)

// 演示 / 开发模式临时放行全部鉴权，返回还原函数
const restore = bypassAccessGuard()
// ... 执行不受限导航
restore()`

const breadcrumbCode = `import { useBreadcrumbs, publishPageCrumbs } from 'elx-vue'

// 布局中：静态层由路由 matched 自动推导
const crumbs = useBreadcrumbs()

// 自定义 Page 内：发布动态层，默认替换末级标题，值变化自动刷新
publishPageCrumbs(() => '项目 #' + route.params.id)`

const helperCode = `import { routeQuery, routeParamInt, useRouteQuery } from 'elx-vue'

routeQuery(route)             // 把 query 里的 'true' / '123' / 'null' 规整为真实类型
routeParamInt(route, 'id', 0) // 读取 int 路由参数，缺省回退
const state = useRouteQuery(route) // 响应式 query，改动后自动 router.replace 回写`

/* --------------------------- 在线示例：菜单推导 --------------------------- */

const demoRoutes = [
  {
    path: '/dashboard',
    name: 'dashboard',
    meta: { title: '仪表盘', icon: 'Odometer', showAs: 'menu' },
  },
  {
    path: '/project',
    name: 'project',
    meta: { title: '项目管理', icon: 'Folder', showAs: 'catelog' },
    children: [
      { path: 'list', name: 'project-list', meta: { title: '项目列表', showAs: 'menu' } },
      { path: 'archive', name: 'project-archive', meta: { title: '归档项目', showAs: 'menu' } },
    ],
  },
  // showAs: 'tab' 不进菜单，只在页头 tab 呈现
  { path: '/project/:id', name: 'project-detail', meta: { title: '项目详情', showAs: 'tab' } },
  {
    path: '/settings',
    name: 'settings',
    meta: { title: '系统设置', icon: 'Setting', showAs: 'menu' },
  },
] as unknown as RouteRecordRaw[]

const demoMenuCode = `import { buildMenuItems, buildTabItems } from 'elx-vue'

// 只按本级 meta.showAs 判定：catelog → 分组，menu → 叶子，
// tab / 未声明则本级不占位但继续向下收集
const menus = buildMenuItems(routes)
const tabs  = buildTabItems(routes)`

const menus = computed(() => buildMenuItems(demoRoutes))
const tabs = computed(() => buildTabItems(demoRoutes))

/* --------------------------- 在线示例：权限匹配 --------------------------- */

const permCode = `import { matchPerm } from 'elx-vue'

// 支持 '*'、'*:*:*' 超管与 'project:*' 前缀通配
matchPerm('project:edit', ['project:*'])        // true
matchPerm('project:edit', ['project:view'])     // false
matchPerm('user:edit',   ['*:*:*'])             // true`

const ownedInput = ref('project:view, project:edit')
const codeInput = ref('project:edit')

const ownedList = computed(() =>
  ownedInput.value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
)
const permResult = computed(() => matchPerm(codeInput.value.trim(), ownedList.value))

/* ------------------------------- API 表格 ------------------------------- */

const metaColumns: ApiColumn[] = [
  { key: 'name', label: '字段', code: true, width: '150px' },
  { key: 'type', label: '类型', code: true, width: '220px' },
  { key: 'desc', label: '说明' },
]

const metaRows = [
  {
    name: 'title',
    type: 'string',
    desc: '页面标题，用于面包屑与 document.title，支持 `:param` / `{param}` 插值',
  },
  { name: 'icon', type: 'string', desc: '图标名，菜单与面包屑自取' },
  {
    name: 'breadcrumb',
    type: 'false | CrumbInput[]',
    desc: 'false 隐藏本级；数组整段覆盖本级，可一次写多级',
  },
  {
    name: 'access',
    type: "'public' | 'guest' | 'auth'",
    desc: '访问要求，就近继承父级：public 匿名可访、guest 仅未登录、auth 需登录',
  },
  { name: 'perms', type: 'string | string[]', desc: '需全部命中的权限点' },
  { name: 'anyPerms', type: 'string | string[]', desc: '命中其一即可的权限点' },
  { name: 'denyTo', type: 'RouteLocationRaw', desc: '本级权限不足时的跳转，覆盖全局 forbidden' },
  { name: 'keepAlive', type: 'boolean', desc: '是否参与 keep-alive 缓存' },
  {
    name: 'showAs',
    type: "'catelog' | 'menu' | 'tab'",
    desc: '显示形态：分组节点 / 菜单叶子 / 页头 tab（默认 menu）',
  },
]

const optionsColumns: ApiColumn[] = [
  { key: 'name', label: '参数', code: true, width: '180px' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'desc', label: '说明' },
]

const optionsRows = [
  { name: 'routes', type: 'RouteRecordRaw[]', desc: '业务路由，由业务侧提供' },
  {
    name: 'systemRoutes',
    type: 'RouteRecordRaw[] | false',
    desc: '异常路由（403/404/500 + 兜底），传 false 关闭；组件由业务侧提供',
  },
  { name: 'history', type: 'RouterHistory', desc: '自定义 history，优先级高于 base' },
  { name: 'base', type: 'string', desc: '部署基础路径，一般传 import.meta.env.BASE_URL' },
  {
    name: 'scrollBehavior',
    type: 'RouterScrollBehavior | false',
    desc: '传 false 关闭默认滚动行为',
  },
  { name: 'auth', type: 'AccessCheck', desc: '鉴权适配器，不传则不安装访问控制守卫' },
  {
    name: 'access',
    type: 'Partial<AccessGuardOptions>',
    desc: '访问控制守卫配置（默认要求登录、登录/落地/403 页等）',
  },
  {
    name: 'breadcrumb',
    type: 'Partial<BreadcrumbOptions>',
    desc: '面包屑全局配置（根节点、末级可点、标题插值等）',
  },
  {
    name: 'title',
    type: '{ enable?, template? }',
    desc: 'document.title 维护，template 可定制标题模板',
  },
  {
    name: 'recoverChunkError',
    type: 'boolean',
    desc: '发版后旧 chunk 加载失败时整页刷新一次，默认开启',
  },
]
</script>

<template>
  <div>
    <h1>Router 路由核心</h1>
    <p class="docs-lead">
      <code>createAppRouter</code> 在 vue-router 之上装配了一层业务应用常用能力：基于路由
      <code>meta</code> 的声明式访问控制、静态 + 动态双层面包屑、从路由表推导的菜单 / 页头
      tab、<code>document.title</code> 维护以及发版 chunk 失效自愈。鉴权逻辑通过
      <code>AccessCheck</code> 适配器与具体 store 解耦，因此不绑定任何状态管理方案。
    </p>

    <h2>快速开始</h2>
    <p>
      在业务的 <code>src/router/index.ts</code> 中调用
      <code>createAppRouter</code>，传入路由表与鉴权适配器即可， 返回标准
      <code>Router</code> 实例后照常 <code>app.use(router)</code>。
    </p>
    <CodeBlock :code="quickStartCode" lang="ts" label="src/router/index.ts" />

    <h2>路由 Meta 扩展</h2>
    <p>
      本模块对 vue-router 的 <code>RouteMeta</code> 做了模块增强——只要业务侧从
      <code>elx-vue</code> 导入任意路由 API，扩展即在全项目生效，无需额外声明。
    </p>
    <CodeBlock :code="metaCode" lang="ts" label="routes.ts" />
    <ApiTable :columns="metaColumns" :rows="metaRows" />

    <h2>访问控制</h2>
    <p>
      访问要求在 <code>meta</code> 上声明：<code>access</code> 从叶子往根找第一个显式值，未声明时由
      <code>defaultRequireAuth</code> 决定白名单（默认要求登录）或宽松模式；<code>perms</code> /
      <code>anyPerms</code> 沿 <code>matched</code> 链累积。权限点匹配支持 <code>*</code>、
      <code>*:*:*</code> 超管与 <code>a:b:*</code> 前缀通配。除守卫外，还暴露命令式 API
      供菜单、按钮复用同一份判定：
    </p>
    <CodeBlock :code="accessCode" lang="ts" label="TS" />

    <h2>面包屑</h2>
    <p>
      面包屑分两层：静态层由路由 <code>matched</code> 的 <code>title</code> /
      <code>breadcrumb</code> / <code>icon</code> 推导，并自动把 <code>:id</code> /
      <code>{id}</code> 插值为路由参数；动态层由自定义 Page 组件通过
      <code>publishPageCrumbs</code> 发布，默认替换末级标题，值变化实时刷新、组件卸载自动清理。
    </p>
    <CodeBlock :code="breadcrumbCode" lang="ts" label="TS" />

    <h2>菜单 / 页头 tab 推导</h2>
    <p>
      <code>buildMenuItems</code> 递归扫描路由表，只看本级 <code>meta.showAs</code>：
      <code>catelog</code> 生成分组、<code>menu</code> 生成叶子，其余（<code>tab</code> /
      未声明）不占位但继续向下收集； <code>buildTabItems</code> 则收集所有
      <code>showAs === 'tab'</code> 的记录供页头使用。下面的示例即由一棵演示路由树实时推导：
    </p>
    <DemoBlock title="从路由表推导菜单" :code="demoMenuCode" lang="ts">
      <div class="router-demo">
        <div class="router-demo__col">
          <div class="router-demo__label">buildMenuItems →</div>
          <ElMenu :default-active="'/dashboard'" class="router-demo__menu">
            <template v-for="item in menus" :key="item.path">
              <ElSubMenu v-if="item.kind === 'catelog'" :index="item.path">
                <template #title>{{ item.title }}</template>
                <ElMenuItem v-for="child in item.children" :key="child.path" :index="child.path">
                  {{ child.title }}
                </ElMenuItem>
              </ElSubMenu>
              <ElMenuItem v-else :index="item.path">{{ item.title }}</ElMenuItem>
            </template>
          </ElMenu>
        </div>
        <div class="router-demo__col">
          <div class="router-demo__label">buildTabItems →</div>
          <div class="router-demo__tabs">
            <ElTag v-for="tab in tabs" :key="tab.routeName" type="primary" effect="light">
              {{ tab.title }}
            </ElTag>
            <span v-if="!tabs.length" class="router-demo__empty">无 tab 项</span>
          </div>
        </div>
      </div>
    </DemoBlock>

    <h2>权限点匹配</h2>
    <p>
      <code>matchPerm(code, owned)</code>
      是无副作用的纯函数，供守卫与按钮级校验共用。调整下面的权限集合与目标权限点，
      实时查看匹配结果（支持 <code>*</code>、<code>*:*:*</code> 与 <code>xxx:*</code> 通配）：
    </p>
    <DemoBlock title="matchPerm 通配匹配" :code="permCode" lang="ts">
      <div class="router-demo">
        <div class="router-demo__field">
          <span class="router-demo__label">已拥有权限</span>
          <ElInput v-model="ownedInput" placeholder="以英文逗号分隔，如 project:view, project:*" />
        </div>
        <div class="router-demo__field">
          <span class="router-demo__label">目标权限点</span>
          <ElInput v-model="codeInput" placeholder="如 project:edit" />
        </div>
        <div class="router-demo__result">
          匹配结果：
          <ElTag :type="permResult ? 'success' : 'danger'" effect="dark">
            {{ permResult ? '通过' : '拒绝' }}
          </ElTag>
        </div>
      </div>
    </DemoBlock>

    <h2>参数 / query 辅助</h2>
    <p>
      路由 query 永远是字符串，本模块提供把 <code>'true'</code> / <code>'123'</code> /
      <code>'null'</code> 规整为真实类型的 <code>routeQuery</code>，读取数值路由参数的
      <code>routeParamInt</code> / <code>routeParamFloat</code>，以及把 query
      变成响应式对象并在改动后自动 <code>replace</code> 回写地址栏的 <code>useRouteQuery</code>。
    </p>
    <CodeBlock :code="helperCode" lang="ts" label="TS" />

    <h2>createAppRouter 配置</h2>
    <ApiTable :columns="optionsColumns" :rows="optionsRows" />

    <h2>其它导出</h2>
    <ul class="router-list">
      <li>
        <code>SYSTEM_ROUTE_NAMES</code> / <code>ROUTE_NAMES</code>：异常页与登录 /
        首页的路由名约定， 守卫据此自动探测跳转目标。
      </li>
      <li>
        <code>useRouterMenus</code> / <code>useRouteTabs</code>：把 <code>buildMenuItems</code> /
        <code>buildTabItems</code> 包成响应式计算属性，供布局组件直接消费；菜单渲染本身已由
        <code>ElxRouterMenu</code> 封装。
      </li>
      <li>
        <code>matchMenuPath</code> / <code>buildMenuParentsMap</code> /
        <code>flattenMenuItems</code>：
        把当前路由映射到应高亮的菜单（精确优先、最长前缀回退）与它的祖先分组，
        <code>ElxRouterMenu</code> 的高亮与自动展开就建立在这三个函数上。
      </li>
      <li>
        <code>patchHistoryApi</code>：修复 <code>replaceState</code> 兼容性写法，
        <code>createAppRouter</code> 会在建路由前自动调用。
      </li>
      <li>
        <code>installAccessGuard</code> / <code>configureAccessGuard</code> /
        <code>invalidateAccessBootstrap</code>：需要在路由创建之外单独装配或调整鉴权守卫时使用。
      </li>
    </ul>

    <p class="router-tip">
      想看组件层的用法？前往
      <a class="router-link" @click="emit('navigate', 'router-menu')">RouterMenu 路由菜单</a>
      了解菜单推导结果如何直接渲染成侧栏 / 顶部导航，或
      <a class="router-link" @click="emit('navigate', 'pagination')">Pagination 分页</a>
      了解 <code>usePager</code> 如何与路由 query 联动实现服务端分页。
    </p>
  </div>
</template>

<style scoped>
.router-demo {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: flex-start;
}

.router-demo__col {
  min-width: 200px;
}

.router-demo__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 220px;
}

.router-demo__label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  margin-bottom: 6px;
}

.router-demo__menu {
  border-right: 1px solid var(--el-border-color-light);
  max-width: 240px;
}

.router-demo__tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.router-demo__empty {
  font-size: 13px;
  color: var(--el-text-color-placeholder);
}

.router-demo__result {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.router-list {
  padding-left: 20px;
  line-height: 1.9;
}

.router-list code {
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--el-fill-color-light);
  font-size: 13px;
}

.router-tip {
  margin-top: 24px;
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--el-color-primary-light-9);
  color: var(--el-text-color-regular);
}

.router-link {
  color: var(--el-color-primary);
  cursor: pointer;
  font-weight: 500;
}

.router-link:hover {
  text-decoration: underline;
}
</style>
