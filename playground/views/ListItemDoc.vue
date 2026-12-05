<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { usePager } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

/** 生成内联 SVG 头像，避免示例依赖外部图片资源 */
function avatar(text: string, from: string, to: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><text x="40" y="53" font-size="34" font-family="sans-serif" fill="#fff" text-anchor="middle">${text}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const members = [
  {
    name: '林晚晴',
    role: '产品设计师',
    from: '#409eff',
    to: '#2563c9',
    desc: '负责组件库的交互规范与视觉走查，关注每一个细节的一致性。',
  },
  {
    name: '沈亦舟',
    role: '前端工程师',
    from: '#67c23a',
    to: '#3f9d1f',
    desc: '维护 ElxPagination 与构建流水线，正在推进按需加载改造。',
  },
  {
    name: '顾星阑',
    role: '测试工程师',
    from: '#e6a23c',
    to: '#c97a1a',
    desc: '编写组件回归用例，覆盖键盘导航与暗色模式下的对比度。',
  },
]

interface Task {
  id: number
  title: string
  desc: string
}

const initialTasks: Task[] = [
  { id: 1, title: '完善 ListItem 文档', desc: '补充竖排布局与 extra 插槽的示例代码' },
  { id: 2, title: '修复分页边界问题', desc: '总页数缩小时回收当前页码' },
  { id: 3, title: '升级构建依赖', desc: 'Vite 7 库模式产物体积复查' },
]

const tasks = ref<Task[]>([...initialTasks])
const showDivider = ref(true)

function onEdit(name: string) {
  ElMessage.info(`编辑「${name}」`)
}

function onRemoveTask(task: Task) {
  tasks.value = tasks.value.filter((t) => t.id !== task.id)
  ElMessage.success(`已删除「${task.title}」`)
}

function onRestore() {
  tasks.value = [...initialTasks]
  ElMessage.info('已恢复示例数据')
}

const basicCode = `<template>
  <ElxListItem>
    组件库 weekly 会议纪要已同步到知识库
    <template #actions>
      <ElButton link type="primary" @click="onEdit">编辑</ElButton>
      <ElButton link type="danger">删除</ElButton>
    </template>
  </ElxListItem>
  <ElxListItem>
    新版本发布窗口定于本周五 20:00
    <template #actions>
      <ElButton link type="primary">查看</ElButton>
    </template>
  </ElxListItem>
</template>`

const metaCode = `<template>
  <ElxListItem v-for="m in members" :key="m.name">
    <ElxListItemMeta
      :avatar="m.avatar"
      :title="m.name"
      :description="m.desc"
    />
    <template #actions>
      <ElButton link type="primary" @click="onEdit(m.name)">编辑</ElButton>
      <ElButton link type="primary">更多</ElButton>
    </template>
  </ElxListItem>
</template>

<script setup lang="ts">
const members = [
  { name: '林晚晴', avatar: '/avatars/lin.png', desc: '负责组件库的交互规范与视觉走查…' },
  // ...
]
<\/script>`

const verticalCode = `<template>
  <ElxListItem v-for="post in posts" :key="post.title" layout="vertical">
    <ElxListItemMeta :title="post.title" :description="post.desc" />
    <template #actions>
      <ElButton link type="primary">赞同 {{ post.likes }}</ElButton>
      <ElButton link type="primary">评论</ElButton>
      <ElButton link type="primary">收藏</ElButton>
    </template>
    <template #extra>
      <div class="post-cover" :style="{ background: post.cover }" />
    </template>
  </ElxListItem>
</template>`

const interactiveCode = `<template>
  <ElSwitch v-model="showDivider" active-text="分割线" />
  <ElxListItem
    v-for="task in tasks"
    :key="task.id"
    :divider="showDivider"
  >
    <ElxListItemMeta :title="task.title" :description="task.desc" />
    <template #actions>
      <ElButton link type="danger" @click="onRemoveTask(task)">删除</ElButton>
    </template>
  </ElxListItem>
  <ElEmpty v-if="!tasks.length" description="全部完成" :image-size="60">
    <ElButton type="primary" plain @click="onRestore">恢复示例数据</ElButton>
  </ElEmpty>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const tasks = ref([
  { id: 1, title: '完善 ListItem 文档', desc: '补充竖排布局与 extra 插槽的示例代码' },
  // ...
])
const showDivider = ref(true)

function onRemoveTask(task) {
  tasks.value = tasks.value.filter((t) => t.id !== task.id)
  ElMessage.success(\`已删除「\${task.title}」\`)
}
<\/script>`

const posts = reactive([
  {
    title: '为什么我们在 Element Plus 之上再做一层扩展',
    desc: '从确认按钮到分页状态管理，聊聊业务组件收敛的边界与收益。',
    likes: 128,
    cover: 'linear-gradient(135deg, #409eff, #7c5cff)',
  },
  {
    title: 'usePager 的设计取舍：单一 pager 对象承载全部状态',
    desc: '服务端分页、参数合并、过期请求丢弃——一个组合式函数如何把这些都装下。',
    likes: 96,
    cover: 'linear-gradient(135deg, #67c23a, #12b8a6)',
  },
])

/* ---------- 搭配分页：分页列表 ---------- */

interface Article {
  id: number
  title: string
  author: string
  summary: string
  tag: '组件设计' | '工程化' | '体验' | '质量'
  date: string
  stars: number
  starred: boolean
  from: string
  to: string
}

const articleTopics = [
  '组件库设计',
  '服务端分页',
  '响应式状态',
  '构建优化',
  '暗色模式',
  '可访问性',
  '单元测试',
  '微前端',
  '性能监控',
  '设计系统',
  '类型推导',
  'Vite 插件',
]
const articlePatterns = [
  '{} 的实践与思考',
  '深入理解 {}',
  '{} 落地指南',
  '{} 的边界与取舍',
  '从零实现 {}',
  '{} 常见问题排查',
]
const articleAuthors = ['林晚晴', '沈亦舟', '顾星阑', '陆知远', '苏念安', '白屿森']
const articleSummaries = [
  '复盘方案选型与落地细节，附关键代码与踩坑记录。',
  '从真实业务场景出发，拆解设计取舍与边界处理。',
  '一线迭代经验总结，覆盖实现、测试与回归全流程。',
  '对比多种实现路径，给出可复用的结论与清单。',
]
const articleTags: Article['tag'][] = ['组件设计', '工程化', '体验', '质量']
const articleCovers: [string, string][] = [
  ['#409eff', '#2563c9'],
  ['#67c23a', '#3f9d1f'],
  ['#e6a23c', '#c97a1a'],
  ['#f56c6c', '#c92a2a'],
  ['#7c5cff', '#4b2fd6'],
  ['#12b8a6', '#0b8a7d'],
]

/** 生成 48 条确定性演示文章 */
function buildArticles(): Article[] {
  return Array.from({ length: 48 }, (_, i) => {
    const [from, to] = articleCovers[i % articleCovers.length]
    const month = ((i * 5) % 12) + 1
    const day = ((i * 7) % 28) + 1
    return {
      id: 20001 + i,
      title: articlePatterns[(i * 5) % articlePatterns.length].replace(
        '{}',
        articleTopics[i % articleTopics.length],
      ),
      author: articleAuthors[i % articleAuthors.length],
      summary: articleSummaries[(i * 7) % articleSummaries.length],
      tag: articleTags[(i * 3) % articleTags.length],
      date: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      stars: 16 + ((i * 13) % 240),
      starred: false,
      from,
      to,
    }
  })
}

const articleStore = ref<Article[]>(buildArticles())

const listPager = usePager<Article>({
  pageSize: 5,
  params: { keyword: '' },
  loader: async (params) => {
    // 模拟接口请求：params 已含 keyword 与分页参数（page / pageSize）
    await new Promise((resolve) => setTimeout(resolve, 350))
    const keyword = String(params.keyword ?? '').trim()
    const filtered = articleStore.value.filter(
      (a) => !keyword || a.title.includes(keyword) || a.author.includes(keyword),
    )
    const offset = (params.page - 1) * params.pageSize
    return { total: filtered.length, data: filtered.slice(offset, offset + params.pageSize) }
  },
})

function tagType(tag: Article['tag']) {
  if (tag === '组件设计') return 'primary'
  if (tag === '工程化') return 'success'
  if (tag === '体验') return 'warning'
  return 'info'
}

function onToggleStar(article: Article) {
  article.starred = !article.starred
  article.stars += article.starred ? 1 : -1
  ElMessage({
    type: article.starred ? 'success' : 'info',
    message: article.starred ? `已收藏「${article.title}」` : '已取消收藏',
  })
}

function onRemoveArticle(article: Article) {
  articleStore.value = articleStore.value.filter((a) => a.id !== article.id)
  // 删除后重载当前页；总页数缩小时页码自动收回有效范围
  void listPager.load()
  ElMessage.success(`已删除「${article.title}」`)
}

const pagedCode = `<template>
  <ElInput v-model="pager.params.keyword" placeholder="搜索标题或作者" clearable />
  <ElButton @click="pager.search()">查询</ElButton>
  <ElButton @click="pager.reset()">重置</ElButton>

  <div v-loading="pager.loading">
    <ElxListItem v-for="article in pager.data" :key="article.id">
      <ElxListItemMeta
        :avatar="article.avatar"
        :title="article.title"
        :description="article.author + ' · ' + article.summary"
      />
      <template #actions>
        <ElButton link type="primary" @click="onToggleStar(article)">
          {{ article.starred ? '已收藏' : '收藏' }} {{ article.stars }}
        </ElButton>
        <ElButton link type="danger" @click="onRemoveArticle(article)">删除</ElButton>
      </template>
    </ElxListItem>
    <ElEmpty v-if="!pager.loading && !pager.data.length" description="没有匹配的文章" />
  </div>

  <ElxPagination
    :pager="pager"
    :page-sizes="[5, 10, 20]"
    layout="sizes, prev, pager, next"
    background
  >
    <template #render-data="{ start, end, total }">
      第 {{ start }}-{{ end }} 条 / 共 {{ total }} 条
    </template>
  </ElxPagination>
</template>

<script setup lang="ts">
import { usePager } from 'elx-vue'

const pager = usePager({
  pageSize: 5,
  params: { keyword: '' },
  // params = keyword + { page, pageSize }，直接透传给接口
  loader: (params) => api.getArticles(params),
})

async function onRemoveArticle(article) {
  await api.removeArticle(article.id)
  pager.load() // 删除后重载当前页，总页数缩小时页码自动收回
}
<\/script>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '200px' },
  { key: 'default', label: '默认值', code: true, width: '140px' },
]

const itemAttrRows = [
  {
    name: 'layout',
    desc: '布局方向：horizontal 操作组在右侧，vertical 操作组在内容下方',
    type: "'horizontal' / 'vertical'",
    default: 'horizontal',
  },
  {
    name: 'divider',
    desc: '是否显示底部分割线（最后一项自动隐藏）',
    type: 'boolean',
    default: 'true',
  },
]

const metaAttrRows = [
  { name: 'avatar', desc: '头像图片地址，渲染为 40px 圆形图片', type: 'string', default: '—' },
  { name: 'title', desc: '标题', type: 'string', default: '—' },
  { name: 'description', desc: '描述文字', type: 'string', default: '—' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '200px' },
  { key: 'desc', label: '说明' },
]

const itemSlotRows = [
  { name: 'default', desc: '列表项主内容，常配合 ElxListItemMeta 使用' },
  { name: 'actions', desc: '操作组：每个根节点视为一个操作项，自动以竖线分隔' },
  { name: 'extra', desc: '额外内容，渲染在列表项右侧（如封面图、统计信息）' },
]

const metaSlotRows = [
  { name: 'avatar', desc: '自定义头像，优先于 avatar 属性（可放置 ElAvatar 等）' },
  { name: 'title', desc: '自定义标题，优先于 title 属性' },
  { name: 'description', desc: '自定义描述，优先于 description 属性' },
]
</script>

<template>
  <div>
    <h1>ListItem 列表项</h1>
    <p class="docs-lead">
      参考 Ant Design <code>List.Item</code> 封装的单个列表项（不含列表容器）， 提供主内容、<code
        >actions</code
      >
      操作组与 <code>extra</code> 额外内容三段式结构， 并配套
      <code>ElxListItemMeta</code> 承载「头像 + 标题 + 描述」的元信息布局。 可自由放入
      <code>ul</code>、卡片或任意容器中组合使用。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="<code>actions</code> 插槽中的每个根节点是一个操作项，组件自动包裹并以竖线分隔，无需手写分隔符。"
      :code="basicCode"
    >
      <div>
        <ElxListItem>
          组件库 weekly 会议纪要已同步到知识库
          <template #actions>
            <ElButton link type="primary" @click="onEdit('会议纪要')">编辑</ElButton>
            <ElButton link type="danger" @click="ElMessage.warning('示例数据不可删除')"
              >删除</ElButton
            >
          </template>
        </ElxListItem>
        <ElxListItem>
          新版本发布窗口定于本周五 20:00
          <template #actions>
            <ElButton link type="primary" @click="ElMessage.info('查看发布计划')">查看</ElButton>
          </template>
        </ElxListItem>
      </div>
    </DemoBlock>

    <h2>元信息 Meta</h2>
    <DemoBlock
      title="元信息 Meta"
      description="<code>ElxListItemMeta</code> 通过 <code>avatar</code> / <code>title</code> / <code>description</code> 快速搭建常见列表项；三者均有同名插槽可自定义。"
      :code="metaCode"
    >
      <div>
        <ElxListItem v-for="m in members" :key="m.name">
          <ElxListItemMeta
            :avatar="avatar(m.name.slice(0, 1), m.from, m.to)"
            :title="m.name"
            :description="`${m.role} · ${m.desc}`"
          />
          <template #actions>
            <ElButton link type="primary" @click="onEdit(m.name)">编辑</ElButton>
            <ElButton link type="primary" @click="ElMessage.info(`查看 ${m.name} 的主页`)"
              >更多</ElButton
            >
          </template>
        </ElxListItem>
      </div>
    </DemoBlock>

    <h2>竖排布局与额外内容</h2>
    <DemoBlock
      title="竖排布局与额外内容"
      description='<code>layout="vertical"</code> 时操作组移到内容下方；<code>extra</code> 插槽在右侧承载封面图等大块内容。'
      :code="verticalCode"
    >
      <div>
        <ElxListItem v-for="post in posts" :key="post.title" layout="vertical">
          <ElxListItemMeta :title="post.title" :description="post.desc" />
          <template #actions>
            <ElButton link type="primary" @click="post.likes++">赞同 {{ post.likes }}</ElButton>
            <ElButton link type="primary" @click="ElMessage.info('评论区建设中')">评论</ElButton>
            <ElButton link type="primary" @click="ElMessage.success('已收藏')">收藏</ElButton>
          </template>
          <template #extra>
            <div class="list-item-doc__cover" :style="{ background: post.cover }" />
          </template>
        </ElxListItem>
      </div>
    </DemoBlock>

    <h2>交互示例</h2>
    <DemoBlock
      title="可删除的任务列表"
      description="操作组直接驱动数据：删除实时移除列表项；<code>divider</code> 属性可按项控制分割线，末项自动隐藏分割线。"
      :code="interactiveCode"
    >
      <div>
        <div class="list-item-doc__toolbar">
          <ElSwitch v-model="showDivider" active-text="分割线" />
          <ElButton
            size="small"
            plain
            :disabled="tasks.length === initialTasks.length"
            @click="onRestore"
          >
            恢复数据
          </ElButton>
        </div>
        <ElxListItem v-for="task in tasks" :key="task.id" :divider="showDivider">
          <ElxListItemMeta :title="task.title" :description="task.desc" />
          <template #actions>
            <ElButton link type="primary" @click="onEdit(task.title)">编辑</ElButton>
            <ElButton link type="danger" @click="onRemoveTask(task)">删除</ElButton>
          </template>
        </ElxListItem>
        <ElEmpty v-if="!tasks.length" description="全部完成" :image-size="60">
          <ElButton type="primary" plain @click="onRestore">恢复示例数据</ElButton>
        </ElEmpty>
      </div>
    </DemoBlock>

    <h2>搭配分页</h2>
    <DemoBlock
      title="分页列表"
      description="<code>ElxListItem</code> + <code>ElxPagination</code> + <code>usePager</code> 的完整列表页：<code>params</code> 绑定搜索框（变化自动重查），<code>loader</code> 模拟服务端分页，<code>pager.loading</code> 驱动加载态；收藏即时生效，删除后 <code>load()</code> 重载当前页，末页删空时页码自动收回。"
      :code="pagedCode"
    >
      <div>
        <div class="list-item-doc__toolbar">
          <ElInput
            v-model="listPager.params.keyword"
            placeholder="搜索标题或作者，变化自动重查"
            clearable
            style="width: 260px"
          />
          <div class="list-item-doc__toolbar-actions">
            <ElButton @click="listPager.search()">查询</ElButton>
            <ElButton @click="listPager.reset()">重置</ElButton>
          </div>
        </div>
        <div v-loading="listPager.loading" class="list-item-doc__list">
          <ElxListItem v-for="article in listPager.data" :key="article.id">
            <ElxListItemMeta
              :avatar="avatar(article.author.slice(0, 1), article.from, article.to)"
              :description="`${article.author} · ${article.date} · ${article.summary}`"
            >
              <template #title>
                <span class="list-item-doc__article-title">
                  {{ article.title }}
                  <ElTag size="small" :type="tagType(article.tag)" disable-transitions>
                    {{ article.tag }}
                  </ElTag>
                </span>
              </template>
            </ElxListItemMeta>
            <template #actions>
              <ElButton
                link
                :type="article.starred ? 'warning' : 'primary'"
                @click="onToggleStar(article)"
              >
                {{ article.starred ? '已收藏' : '收藏' }} {{ article.stars }}
              </ElButton>
              <ElButton link type="danger" @click="onRemoveArticle(article)">删除</ElButton>
            </template>
          </ElxListItem>
          <ElEmpty
            v-if="!listPager.loading && !listPager.data.length"
            description="没有匹配的文章"
            :image-size="60"
          />
        </div>
        <div class="list-item-doc__pager">
          <ElxPagination
            :pager="listPager"
            :page-sizes="[5, 10, 20]"
            layout="sizes, prev, pager, next"
            background
          >
            <template #render-data="{ start, end, total }">
              第 {{ start }}-{{ end }} 条 / 共 {{ total }} 条
            </template>
          </ElxPagination>
        </div>
      </div>
    </DemoBlock>

    <h2>API</h2>

    <h3>ListItem Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="itemAttrRows" />
    <p>其余属性（如 <code>class</code>、<code>style</code>、事件监听）透传至根元素。</p>

    <h3>ListItem Slots</h3>
    <ApiTable :columns="slotColumns" :rows="itemSlotRows" />

    <h3>ListItemMeta Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="metaAttrRows" />

    <h3>ListItemMeta Slots</h3>
    <ApiTable :columns="slotColumns" :rows="metaSlotRows" />
  </div>
</template>

<style scoped>
.list-item-doc__cover {
  width: 160px;
  height: 90px;
  border-radius: 8px;
}

.list-item-doc__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.list-item-doc__toolbar-actions {
  display: flex;
  gap: 8px;
}

.list-item-doc__list {
  min-height: 340px;
}

.list-item-doc__article-title {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.list-item-doc__pager {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}

.list-item-doc__pager :deep(.elx-pagination) {
  flex-wrap: wrap;
  justify-content: flex-end;
}

.list-item-doc__pager :deep(.el-pagination) {
  flex-wrap: wrap;
  justify-content: flex-end;
  row-gap: 8px;
}

@media (max-width: 640px) {
  .list-item-doc__cover {
    width: 96px;
    height: 60px;
  }
}
</style>
