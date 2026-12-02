<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { fillIcons, strokeIcons } from 'elx-vue'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

const strokeNames = Object.keys(strokeIcons)
const fillNames = Object.keys(fillIcons)

const sizeList = [16, 20, 24, 32]
const widthList = [1, 1.5, 2.4]

function onSave() {
  ElMessage.success('已保存')
}

const basicCode = `<template>
  <!-- 默认 1em，尺寸与颜色都跟随所在位置的文字 -->
  <span>
    <ElxIcon name="pin" />
    固定列
  </span>

  <ElButton type="primary">
    <ElxIcon name="save" />
    保存
  </ElButton>

  <ElButton plain>
    <ElxIcon name="logout" />
    退出登录
  </ElButton>
</template>`

const sizeCode = `<div class="demo-row">
  <ElxIcon name="users" :size="16" />
  <ElxIcon name="users" :size="20" />
  <ElxIcon name="users" :size="24" />
  <ElxIcon name="users" size="2rem" />
</div>`

const colorCode = `<div class="demo-row">
  <ElxIcon name="task" :size="22" color="var(--el-color-primary)" />
  <ElxIcon name="bug" :size="22" color="var(--el-color-danger)" />
  <ElxIcon name="log" :size="22" color="var(--el-color-success)" />
  <!-- 不给 color 时继承当前文字颜色 -->
  <span style="color: var(--el-color-warning)">
    <ElxIcon name="robot" :size="22" />
    继承文字颜色
  </span>
</div>`

const widthCode = `<div class="demo-row">
  <ElxIcon name="api" :size="28" :width="1" />
  <ElxIcon name="api" :size="28" />
  <ElxIcon name="api" :size="28" :width="2.4" />
</div>`

const fillCode = `<div class="demo-row">
  <ElxIcon name="save" :size="24" />
  <ElxIcon name="auth" :size="24" color="var(--el-color-primary)" />
  <ElxIcon name="dingtalk" :size="24" color="var(--el-color-info)" />
  <ElxIcon name="confluence" :size="24" color="var(--el-color-success)" />
  <ElxIcon name="jira" :size="24" color="var(--el-color-primary)" />
</div>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '160px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '150px' },
  { key: 'default', label: '默认值', code: true, width: '120px' },
]

const attrRows = [
  {
    name: 'name',
    desc: '图标名，对应内置登记表的键；未命中时控制台给出告警',
    type: 'string',
    default: '—',
  },
  {
    name: 'size',
    desc: '图标边长，数字按 px 计，字符串原样用作宽高（支持 rem 等字号单位）',
    type: 'string / number',
    default: "'1em'",
  },
  {
    name: 'color',
    desc: '图标颜色，缺省继承当前文字颜色 currentColor',
    type: 'string',
    default: '—',
  },
  {
    name: 'width',
    desc: '线框图标的描边宽度，按图标自身 viewBox 计；填充图标忽略',
    type: 'number',
    default: '1.5',
  },
]
</script>

<template>
  <div>
    <h1>Icon 图标</h1>
    <p class="docs-lead">
      <code>ElxIcon</code> 渲染内置登记的 SVG 图标，不依赖任何外部图标库：默认边长
      <code>1em</code>、颜色走
      <code>currentColor</code>，因此在按钮、菜单、正文里都能与周围文字自然对齐混排。
      登记表分两类——<strong>线框</strong>图标填充为 <code>none</code>、由 <code>width</code>
      统一控制描边粗细；<strong>填充</strong>图标整体填色（实心图形与品牌标）。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="只需 <code>name</code>。默认尺寸 <code>1em</code> 会跟随所在容器字号，无需为不同控件单独设置大小。"
      :code="basicCode"
    >
      <div class="demo-col">
        <span class="demo-icon-text">
          <ElxIcon name="pin" />
          固定列
        </span>
        <div class="demo-row">
          <ElButton type="primary" @click="onSave">
            <ElxIcon name="save" />
            保存
          </ElButton>
          <ElButton plain>
            <ElxIcon name="logout" />
            退出登录
          </ElButton>
          <ElButton text>
            <ElxIcon name="footprints" />
            操作痕迹
          </ElButton>
        </div>
        <span class="demo-icon-text" style="font-size: 20px">
          大号正文里的 <ElxIcon name="variable" /> 变量占位符，图标自动放大到 20px。
        </span>
      </div>
    </DemoBlock>

    <h2>尺寸</h2>
    <DemoBlock
      title="尺寸"
      description="<code>size</code> 传数字按 px 计算，传字符串（如 <code>2rem</code>）原样用作宽高——边长写在行内样式上，字号单位才能生效。"
      :code="sizeCode"
    >
      <div class="demo-row">
        <span v-for="size in sizeList" :key="size" class="demo-icon-text">
          <ElxIcon name="users" :size="size" />
          {{ size }}px
        </span>
        <span class="demo-icon-text">
          <ElxIcon name="users" size="2rem" />
          2rem
        </span>
      </div>
    </DemoBlock>

    <h2>颜色</h2>
    <DemoBlock
      title="颜色"
      description="颜色默认继承文字，也可用 <code>color</code> 指定；建议直接取 Element Plus 的 CSS 变量，自动跟随主题。"
      :code="colorCode"
    >
      <div class="demo-row">
        <ElxIcon name="task" :size="22" color="var(--el-color-primary)" />
        <ElxIcon name="bug" :size="22" color="var(--el-color-danger)" />
        <ElxIcon name="log" :size="22" color="var(--el-color-success)" />
        <span class="demo-icon-text" style="color: var(--el-color-warning)">
          <ElxIcon name="robot" :size="22" />
          继承文字颜色
        </span>
      </div>
    </DemoBlock>

    <h2>描边宽度</h2>
    <DemoBlock
      title="描边宽度"
      description="描边宽度不写在图形路径上，而由 <code>width</code> 统一设在 <code>svg</code> 上并向下继承，因此同一批线框图标混排时粗细一致，放大后也可按需加粗。"
      :code="widthCode"
    >
      <div class="demo-row">
        <span v-for="w in widthList" :key="w" class="demo-icon-text">
          <ElxIcon name="api" :size="28" :width="w" />
          width {{ w }}
        </span>
      </div>
    </DemoBlock>

    <h2>填充图标</h2>
    <DemoBlock
      title="填充图标"
      description="实心图形与品牌标整体填充 <code>currentColor</code>，<code>width</code> 对其无效。"
      :code="fillCode"
    >
      <div class="demo-row">
        <ElxIcon name="save" :size="24" />
        <ElxIcon name="auth" :size="24" color="var(--el-color-primary)" />
        <ElxIcon name="dingtalk" :size="24" color="var(--el-color-info)" />
        <ElxIcon name="confluence" :size="24" color="var(--el-color-success)" />
        <ElxIcon name="jira" :size="24" color="var(--el-color-primary)" />
      </div>
    </DemoBlock>

    <h2>图标清单</h2>
    <h3>线框</h3>
    <div class="demo-icon-gallery">
      <div v-for="name in strokeNames" :key="name" class="demo-icon-gallery__item">
        <ElxIcon :name="name" :size="22" />
        <span>{{ name }}</span>
      </div>
    </div>

    <h3>填充</h3>
    <div class="demo-icon-gallery">
      <div v-for="name in fillNames" :key="name" class="demo-icon-gallery__item">
        <ElxIcon :name="name" :size="22" />
        <span>{{ name }}</span>
      </div>
    </div>
    <p class="demo-hint">
      清单由 <code>strokeIcons</code> / <code>fillIcons</code> 两个登记表导出，可从
      <code>elx-vue</code> 直接引入自行遍历；新增图标在
      <code>src/components/icon/src/icons.ts</code> 中按 <code>viewBox</code> +
      <code>body</code> 补一项并归入对应表即可。
    </p>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
  </div>
</template>

<style scoped>
.demo-hint {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.demo-icon-text {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.demo-icon-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
  gap: 8px;
  margin: 12px 0;
}

.demo-icon-gallery__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 6px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: var(--el-border-radius-base);
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.demo-icon-gallery__item span {
  font-family: var(--el-font-family);
}
</style>
