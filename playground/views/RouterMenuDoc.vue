<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Ref } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { ElMessage, ElSwitch, ElBadge, ElButton } from 'element-plus'
import { DataLine, Document, Files, Folder, Odometer, Setting, User } from '@element-plus/icons-vue'
import { buildMenuItems } from 'elx-vue'
import type { RouteMenuItem } from 'elx-vue'
import { ElxRouterMenu } from 'elx-vue'
import type { RouterMenuIcons } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

/* ------------------------- 演示用路由表 ------------------------- */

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
      {
        path: 'list',
        name: 'project-list',
        meta: { title: '项目列表', icon: 'Document', showAs: 'menu' },
      },
      {
        path: 'task',
        name: 'project-task',
        meta: { title: '任务看板', icon: 'DataLine', showAs: 'menu' },
      },
      {
        path: 'archive',
        name: 'project-archive',
        meta: { title: '归档项目', icon: 'Files', showAs: 'catelog' },
        children: [
          { path: '2024', name: 'archive-2024', meta: { title: '2024 年项目', showAs: 'menu' } },
          { path: '2025', name: 'archive-2025', meta: { title: '2025 年项目', showAs: 'menu' } },
        ],
      },
    ],
  },
  // showAs: 'tab' 只进页头 tab，不进菜单
  { path: '/project/:id', name: 'project-detail', meta: { title: '项目详情', showAs: 'tab' } },
  {
    path: '/system',
    name: 'system',
    meta: { title: '系统设置', icon: 'Setting', showAs: 'catelog' },
    children: [
      {
        path: 'user',
        name: 'system-user',
        meta: { title: '用户管理', icon: 'User', showAs: 'menu' },
      },
    ],
  },
] as unknown as RouteRecordRaw[]

const menus = computed(() => buildMenuItems(demoRoutes))

const icons: RouterMenuIcons = {
  Odometer,
  Folder,
  Document,
  DataLine,
  Files,
  Setting,
  User,
}

/* --------------------------- 基础用法 --------------------------- */

const basicCode = `<script setup lang="ts">
import { computed } from 'vue'
import { buildMenuItems } from 'elx-vue'
import { Odometer, Folder, Setting } from '@element-plus/icons-vue'

const menus = computed(() => buildMenuItems(routes))
const icons = { Odometer, Folder, Setting }
<\/script>

<template>
  <!-- 菜单选中后自动 router.push，激活项跟随当前路由 -->
  <ElxRouterMenu :menus="menus" :icons="icons" />
</template>`

const active = ref('/dashboard')
const pickBasic = pick(active)

function onSelect(item: RouteMenuItem) {
  ElMessage.info(`选中：${item.title}`)
}

/** 演示不接管跳转，只把选中项写回各自的受控 active */
function pick(target: Ref<string>) {
  return (item: RouteMenuItem) => {
    target.value = item.path
    onSelect(item)
  }
}

/* --------------------------- 折叠侧栏 --------------------------- */

const collapseCode = `<script setup lang="ts">
const collapse = ref(false)
<\/script>

<template>
  <ElButton @click="collapse = !collapse">折叠 / 展开</ElButton>
  <ElxRouterMenu
    :menus="menus"
    :icons="icons"
    :collapse="collapse"
    unique-opened
  />
</template>`

const collapse = ref(false)
const collapseActive = ref('/project/list')
const pickCollapse = pick(collapseActive)

/* --------------------------- 顶部横向 --------------------------- */

const horizontalCode = `<ElxRouterMenu
  :menus="menus"
  :icons="icons"
  mode="horizontal"
/>`

const horizontalActive = ref('/dashboard')
const pickHorizontal = pick(horizontalActive)

/* ------------------------- 自定义标题插槽 ------------------------- */

const titleCode = `<template>
  <ElxRouterMenu :menus="menus" :icons="icons">
    <template #title="{ item }">
      {{ item.title }}
      <ElBadge
        class="menu-count"
        :value="counts[item.routeName] || 0"
        :max="999"
        :hidden="!counts[item.routeName]"
      />
    </template>
  </ElxRouterMenu>
</template>

<style scoped>
/* 徽标不单独占据行内内容，改为靠文字右侧的行内胶囊 */
.menu-count {
  margin-left: 6px;
}

.menu-count :deep(.el-badge__content) {
  transform: none;
  vertical-align: middle;
  position: static;
}
</style>`

const counts: Record<string, number> = {
  'project-task': 6,
  'system-user': 128,
}

const badgeActive = ref('/project/task')
const pickBadge = pick(badgeActive)

/* ------------------------- 路由表自动模式 ------------------------- */

const autoCode = `<!-- 不传 menus 时直接读当前路由表的 meta.showAs 推导 -->
<aside style="width: 220px">
  <ElxRouterMenu :icons="icons" />
</aside>

<!-- 详情页 /project/1024 命中不了精确菜单，
     组件按最长前缀回退高亮 /project/list 并展开其父级分组 -->

<!-- 需要自行控制跳转时机（如二次确认）时关掉 navigate -->
<ElxRouterMenu :menus="menus" :navigate="false" @select="onSelect" />`

/* ----------------------------- API ----------------------------- */

const propsColumns: ApiColumn[] = [
  { key: 'name', label: '属性', width: '160px' },
  { key: 'type', label: '类型', width: '200px' },
  { key: 'default', label: '默认值', width: '120px' },
  { key: 'desc', label: '说明' },
]

const propsRows = [
  {
    name: 'menus',
    type: 'RouteMenuItem[]',
    default: '—',
    desc: '菜单数据，缺省时由当前路由表按 meta.showAs 推导',
  },
  {
    name: 'icons',
    type: 'Record<string, Component>',
    default: '—',
    desc: '图标名到组件的映射，按 meta.icon 取用；不传则不渲染图标',
  },
  { name: 'mode', type: "'vertical' | 'horizontal'", default: 'vertical', desc: '展开方向' },
  { name: 'collapse', type: 'boolean', default: 'false', desc: '侧栏折叠，图标以弹层展示子级' },
  { name: 'unique-opened', type: 'boolean', default: 'true', desc: '同层级只保留一个展开的分组' },
  {
    name: 'active',
    type: 'string',
    default: '—',
    desc: '受控激活项（菜单 path），缺省跟随当前路由',
  },
  { name: 'navigate', type: 'boolean', default: 'true', desc: '选中后是否自动 router.push' },
  { name: 'auto-open', type: 'boolean', default: 'true', desc: '激活项变化时自动展开其祖先分组' },
  { name: 'default-openeds', type: 'string[]', default: '[]', desc: '初始展开的分组 path 列表' },
  { name: 'popper-class', type: 'string', default: '—', desc: '折叠态弹出菜单的自定义类名' },
]

const eventsColumns: ApiColumn[] = [
  { key: 'name', label: '事件', width: '160px' },
  { key: 'params', label: '参数', width: '180px' },
  { key: 'desc', label: '说明' },
]

const eventsRows = [
  {
    name: 'select',
    params: '(item: RouteMenuItem)',
    desc: '菜单项选中后触发，navigate 关闭时由业务自行跳转',
  },
]

const slotsColumns: ApiColumn[] = [
  { key: 'name', label: '插槽', width: '160px' },
  { key: 'params', label: '作用域', width: '180px' },
  { key: 'desc', label: '说明' },
]

const slotsRows = [
  {
    name: 'title',
    params: '{ item: RouteMenuItem }',
    desc: '自定义菜单文字，可用于角标 / 徽标；逐级透传到所有子菜单',
  },
]
</script>

<template>
  <div>
    <h1>RouterMenu 路由菜单</h1>
    <p class="doc-desc">
      由核心路由模块的 <code>meta.showAs</code> 推导侧栏 / 顶部菜单的组件，布局层不再各写一份菜单，
      也不用手工维护菜单与路由的对应关系。
    </p>

    <h2>基础用法</h2>
    <p class="doc-desc">
      <code>catelog</code> 渲染为分组、<code>menu</code> 渲染为叶子项、<code>tab</code> 不进菜单，
      分组层级不限。下面把菜单数据源换成演示路由表，并接管选中事件：
    </p>
    <DemoBlock title="基础用法" :code="basicCode">
      <div class="menu-stage">
        <ElxRouterMenu
          :menus="menus"
          :icons="icons"
          :active="active"
          :navigate="false"
          :default-openeds="['/project']"
          @select="pickBasic"
        />
      </div>
      <p class="menu-hint">
        当前激活：<code>{{ active }}</code>
      </p>
    </DemoBlock>

    <h2>折叠侧栏</h2>
    <p class="doc-desc">
      <code>collapse</code> 后仅显示图标，子级以弹层展开，宽度交给外层容器控制：
    </p>
    <DemoBlock title="折叠侧栏" :code="collapseCode">
      <div class="menu-stage__toolbar">
        <ElSwitch v-model="collapse" active-text="折叠" inline-prompt size="small" />
        <ElButton size="small" @click="collapse = !collapse">切换</ElButton>
      </div>
      <div class="menu-stage" :style="{ width: collapse ? 'auto' : '240px' }">
        <ElxRouterMenu
          :menus="menus"
          :icons="icons"
          :collapse="collapse"
          :active="collapseActive"
          :navigate="false"
          @select="pickCollapse"
        />
      </div>
    </DemoBlock>

    <h2>顶部横向菜单</h2>
    <DemoBlock title="顶部横向菜单" :code="horizontalCode">
      <ElxRouterMenu
        :menus="menus"
        :icons="icons"
        mode="horizontal"
        :active="horizontalActive"
        :navigate="false"
        @select="pickHorizontal"
      />
    </DemoBlock>

    <h2>自定义菜单文字</h2>
    <p class="doc-desc"><code>title</code> 插槽逐级透传，一处写法即可给所有层级加角标：</p>
    <DemoBlock title="自定义菜单文字" :code="titleCode">
      <div class="menu-stage" style="width: 240px">
        <ElxRouterMenu
          :menus="menus"
          :icons="icons"
          :active="badgeActive"
          :navigate="false"
          :default-openeds="['/project', '/system']"
          @select="pickBadge"
        >
          <template #title="{ item }">
            {{ item.title }}
            <ElBadge
              class="menu-count"
              :value="counts[item.routeName] || 0"
              :max="999"
              :hidden="!counts[item.routeName]"
            />
          </template>
        </ElxRouterMenu>
      </div>
    </DemoBlock>

    <h2>配合路由表使用</h2>
    <p class="doc-desc">
      真实布局中不传 <code>menus</code> 即可，组件直接读当前路由表推导菜单，选中自动
      <code>router.push</code>，详情子路由按最长前缀回退高亮所属菜单并展开父级分组。
    </p>
    <DemoBlock title="路由表自动模式（仅代码示例）" :code="autoCode">
      <div class="menu-hint">
        playground 自身路由未声明 <code>meta.showAs</code>，此处仅展示写法；菜单推导规则见
        <code>Router 路由核心</code> 页。
      </div>
    </DemoBlock>

    <h2>API</h2>
    <h3>Props</h3>
    <ApiTable :columns="propsColumns" :rows="propsRows" />
    <h3>Events</h3>
    <ApiTable :columns="eventsColumns" :rows="eventsRows" />
    <h3>Slots</h3>
    <ApiTable :columns="slotsColumns" :rows="slotsRows" />
  </div>
</template>

<style scoped>
.menu-stage {
  border: 1px solid var(--el-border-color-lighter, #ebeef5);
  border-radius: 6px;
  overflow: hidden;
}

.menu-stage__toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.menu-hint {
  margin-top: 12px;
  font-size: 13px;
  color: var(--el-text-color-secondary, #909399);
}

.menu-count {
  margin-left: 6px;
}

/* 菜单行内需行内展示，取消 EP 默认的固定定位偏移 */
.menu-count :deep(.el-badge__content) {
  transform: none;
  vertical-align: middle;
  position: static;
}
</style>
