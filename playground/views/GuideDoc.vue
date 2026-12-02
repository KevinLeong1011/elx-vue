<script setup lang="ts">
import CodeBlock from '../components/CodeBlock.vue'

const emit = defineEmits<{
  (e: 'navigate', page: string): void
}>()

const installCode = `pnpm add elx-vue
# peerDependencies：vue ^3.3.0、element-plus ^2.4.0、axios ^1.6.0、vue-router >=4.1.0
# 仅用扩展组件时无需 axios / vue-router，它们只服务于 core 的 request 与 router 模块`

const globalCode = `import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import ElxVue from 'elx-vue'
import 'elx-vue/style.css'
import App from './App.vue'

const app = createApp(App)

app.use(ElementPlus)
app.use(ElxVue) // 同时全局注册扩展组件与 v-tour 指令
app.mount('#app')`

const partialCode = `import { ElxConfirmButton, ElxPagination, ElxTourDirective } from 'elx-vue'
import 'elx-vue/style.css'

// 在组件内直接使用，或通过 withInstall 单独注册
app.use(ElxConfirmButton)

// v-tour 指令经 withInstallDirective 包装，同样支持单独注册
app.use(ElxTourDirective)`
</script>

<template>
  <div>
    <h1>快速上手</h1>
    <p class="docs-lead">
      elx-vue 是一套基于
      <a target="__blank" href="https://element-plus.org/zh-CN/">Element Plus</a> 的 Vue 3
      扩展组件库，针对高频业务场景对原版组件进行组合与增强， 保持与 Element Plus 一致的 API
      风格与视觉规范。所有扩展组件均以 <code>Elx</code> 前缀命名，
      未封装的属性、事件与插槽会透传给底层 Element Plus 组件。
    </p>

    <h2>安装</h2>
    <p>使用包管理器安装 elx-vue，并确保项目中已安装 peerDependencies：</p>
    <CodeBlock :code="installCode" lang="bash" label="Shell" />

    <h2>全局注册</h2>
    <p>
      通过默认导出的插件对象一次性注册全部扩展组件。注册后可以在任意模板中直接使用
      <code>ElxConfirmButton</code>、<code>ElxPagination</code> 等组件。
    </p>
    <CodeBlock :code="globalCode" lang="ts" label="main.ts" />

    <h2>按需引入</h2>
    <p>
      每个组件均经过 <code>withInstall</code> 包装，支持单独注册或直接在
      <code>&lt;script setup&gt;</code> 中引入使用，便于配合打包工具进行 tree-shaking。
    </p>
    <CodeBlock :code="partialCode" lang="ts" label="TS" />

    <h2>组件总览</h2>
    <p>当前版本提供以下扩展组件，点击卡片查看完整文档与在线示例：</p>
    <div class="overview-cards">
      <button class="overview-card" type="button" @click="emit('navigate', 'confirm-button')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
          ElxConfirmButton 确认按钮
        </span>
        <p class="overview-card__desc">
          组合 ElPopconfirm 与 ElButton，为危险操作提供一步式气泡确认交互，按钮属性完整透传。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'pagination')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M7 15h2M11 15h2M15 15h2" />
          </svg>
          ElxPagination 分页
        </span>
        <p class="overview-card__desc">
          增强 ElPagination，新增 render-data
          作用域插槽输出条目区间等分页数据，支持受控与非受控用法。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'inplace')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
            <path d="m15 5 4 4" />
          </svg>
          ElxInplace 就地编辑
        </span>
        <p class="overview-card__desc">
          点击文本原位切换编辑器，内置淡入淡出 / 缩放 / 滑动 /
          翻转四种切换动画与保存高亮、校验抖动反馈，支持异步提交校验。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'json')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1" />
            <path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1" />
          </svg>
          ElxJson JSON 输入
        </span>
        <p class="overview-card__desc">
          绑定值始终是解析后的 JSON
          结果：非法输入不污染数据并给出错误提示，支持失焦/实时校验与一键格式化。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'json-table')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M3 9h18M9 9v11" />
          </svg>
          ElxJsonTable JSON 表格
        </span>
        <p class="overview-card__desc">
          把后端返回的多条 JSON 记录渲染成表格：列定义用可序列化的纯 JSON schema 描述，不传时从数据
          key 并集自动推断列并按首个非空值识别布尔/数字/日期类型，其余属性透传 el-table。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'flag-enum-select')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M4 21V4.5A1.5 1.5 0 0 1 5.56 3L12 4.5 18.44 3A1.5 1.5 0 0 1 20 4.5V14" />
            <path d="M8 8.5v4M12 9.5v4M16 10.5v4" />
          </svg>
          ElxFlagEnumSelect 标志枚举选择
        </span>
        <p class="overview-card__desc">
          把位标志枚举字段变成多选下拉：勾选按位或合并、回填按位与拆解，v-model
          绑定的始终是那个整数，支持 labels 自动生成 2 的幂或直传数据字典选项。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'history-item')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="6" cy="6" r="2.5" />
            <circle cx="6" cy="18" r="2.5" />
            <path d="M6 8.5v7" />
            <path d="M12 6h9M12 18h9" />
          </svg>
          ElxHistoryItem 历史记录
        </span>
        <p class="overview-card__desc">
          经典时间轴式历史记录项：语义色节点、图标与自定义插槽、四种连接线样式，堆叠即成操作日志与审批流。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'calendar')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
            <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
          </svg>
          ElxCalendar 日历
        </span>
        <p class="overview-card__desc">
          替代原版 ElCalendar：固定 6
          行网格高度恒定，切换月份不再跳变，自带方向滑动过渡与年/月快速跳转、键盘导航。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'pipe')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
          </svg>
          ElxPipe 数据管道
        </span>
        <p class="overview-card__desc">
          把 Vue 3 移除的过滤器带回模板：内置 16
          个常用管道，支持表达式与链式组合、自定义注册，applyPipe 可在组件外复用。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'pivot')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M3 9h18M3 15h18M9 3v18" />
          </svg>
          ElxPivot 数据透视
        </span>
        <p class="overview-card__desc">
          把分组聚合的统计明细行按声明的层级折叠成可展开的合计树：上级自动累加子树数值，底层
          el-table-v2 虚拟滚动，只记折叠偏好、刷新数据不丢展开状态，还支持按分组层级染行色。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'form')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M7 8h10M7 12h6M7 16h8" />
          </svg>
          ElxForm 表单
        </span>
        <p class="overview-card__desc">
          useForm 把 CRUD
          页面的显隐、模式、表单数据与提交状态收拢为单一响应式对象，内置新增、编辑、复制新增、查看、提交与删除动作，字段区由插槽完全自定义。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'flex')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="2" y="6" width="5" height="12" rx="1" />
            <rect x="9.5" y="6" width="5" height="12" rx="1" />
            <rect x="17" y="6" width="5" height="12" rx="1" />
          </svg>
          ElxFlex 弹性布局
        </span>
        <p class="overview-card__desc">
          官方没有 Flex 组件，此处补齐：容器声明方向/对齐/间距，子项控制 grow / basis / fill /
          order，自带 min-width: 0 防长内容撑破。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'grid')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
          ElxGrid 网格布局
        </span>
        <p class="overview-card__desc">
          基于原生 CSS Grid 的二维布局：子项可同时跨行跨列合并，cols 支持 1fr 2fr auto
          等轨道模板，附带 sm / md / lg 断点与 dense 自动回填。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'divide-group')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="6" width="6" height="12" rx="1" />
            <rect x="15" y="6" width="6" height="12" rx="1" />
            <path d="M12 4v16" />
          </svg>
          ElxDivideGroup 分隔线组
        </span>
        <p class="overview-card__desc">
          自动在相邻子项之间插入
          ElDivider：横排得竖线、纵排得横线，线条拉满行高/行宽，粗细间距线型颜色可调，子项增减时分隔线自动跟随。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'table')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M3 9h18M3 14.5h18M9 9v11M15 9v11" />
          </svg>
          ElxTable 表格
        </span>
        <p class="overview-card__desc">
          ElTable / ElTableColumn 的透明扩展：列上新增 pipe
          属性复用管道注册表，内置工具栏支持关键词搜索、列配置与查询收藏，快捷查询组件经 toolbar
          插槽直接摆在工具栏，高级查询以插槽在弹窗中开放自定义表单，属性、插槽与实例方法全部保留。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'tour')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M3 21l4.5-1.5L12 21l4.5-1.5L21 21V4.5a1.5 1.5 0 0 0-1-1.41L12 1 4 3.09A1.5 1.5 0 0 0 3 4.5z"
            />
            <path d="M8 3v7M16 3v7" />
          </svg>
          ElxTour 自动引导
        </span>
        <p class="overview-card__desc">
          基于 ElTour + v-tour
          指令的新手引导：元素用带命名空间的指令自证身份，步骤由注册表自动推导，无需声明 ref 与
          steps 数组；目标后挂载、卸载、切换可见性都能自动跟随，富内容按 key 走具名插槽。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'anchor')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="12" cy="5" r="3" />
            <path d="M12 22V8" />
            <path d="M5 12H2a10 10 0 0 0 20 0h-3" />
          </svg>
          ElxAnchor 锚点导航
        </span>
        <p class="overview-card__desc">
          基于 v-anchor
          指令的锚点导航：目标区块声明式登记，导航列表、滚动容器与高亮态全部自动推导，无需手写 id /
          href 配对；offset 自动修正吸顶遮挡，目标增删与延迟渲染都能即时跟随。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'side-toolbar')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <path d="M16 4v16" />
            <path d="M19.5 9.5v.01M19.5 13v.01" />
          </svg>
          ElxSideToolbar 侧边工具栏
        </span>
        <p class="overview-card__desc">
          固定在视口边缘的浮动工具栏：可配置默认停靠边缘与纵向位置，拖动手柄自由调整并自动钳制在视口内，支持
          localStorage
          记忆位置；闲置自动收缩到边缘仅露手柄，悬停或点击展开，内部内容完全由默认插槽自定义。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'progress')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="2" y="9" width="20" height="6" rx="3" />
            <path d="M2 12h13" stroke-width="3" stroke-linecap="round" />
            <path d="M2 12h8" stroke="#67c23a" stroke-width="3" stroke-linecap="round" />
          </svg>
          ElxProgress 多段进度条
        </span>
        <p class="overview-card__desc">
          双层设计：下方纯色总进度条展示整体完成量，上方条纹分段步骤条展示各阶段分布，步骤名自动悬浮在对应段上方；支持条纹流动动画表示正在执行。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'wizard')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M2 6h9l3 6-3 6H2z" />
            <path d="M14 6h3l3 6-3 6h-3" />
          </svg>
          ElxWizard 向导
        </span>
        <p class="overview-card__desc">
          分步向导：步骤条为矩形加右侧三角形箭头造型，步骤名直接置于矩形内，内置上一步/下一步按钮与步骤跳转，支持禁用步骤自动跳过及
          footer 插槽完全自定义操作区。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'water-mask')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M12 3s6 6.5 6 10.5a6 6 0 0 1-12 0C6 9.5 12 3 12 3z" />
            <path d="M9.5 13.5a2.5 2.5 0 0 0 2.5 2.5" />
          </svg>
          ElxWaterMask 水感蒙层
        </span>
        <p class="overview-card__desc">
          容器级水感蒙层（非全屏）：提供磨砂玻璃、光影流动、液态扭曲三种效果，variant
          一键切换，强度/模糊/动画时长/锁定态均可调，样式基于 EP 主题变量自动跟随明暗。
        </p>
      </button>
      <button class="overview-card" type="button" @click="emit('navigate', 'hanging')">
        <span class="overview-card__name">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M10 2.5h4l-.7 4h-2.6z" />
            <rect x="6.5" y="6.5" width="11" height="4" rx="2" />
            <path d="M12 10.5v2M12 12.5 8 17M12 12.5 16 17" />
            <rect x="5" y="17" width="14" height="5" rx="1" />
          </svg>
          ElxHanging 悬挂效果
        </span>
        <p class="overview-card__desc">
          图钉 +
          双绳把容器「挂」起来：两条吊绳从针尖连到容器上边框挂点，整体以针尖为支点做钟摆；绳长/挂点间距/摆幅/图钉颜色可调，
          可与 WaterMask 一起作为特殊效果点缀页面。
        </p>
      </button>
    </div>

    <h2>本地调试</h2>
    <p>
      克隆仓库后执行 <code>pnpm install</code> 安装依赖，运行
      <code>pnpm dev</code> 即可启动本文档站。开发环境下包名别名直连
      <code>src/index.ts</code> 源码，修改组件即时生效； 执行
      <code>pnpm build</code> 完成类型检查并产出 ES / UMD 双格式构建产物。
    </p>
  </div>
</template>
