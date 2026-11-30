<script setup lang="ts">
import { ElMessage } from 'element-plus'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'
import type { ApiColumn } from '../components/ApiTable.vue'

function onConfirm() {
  ElMessage.success('已确认，执行删除')
}

function onCancel() {
  ElMessage.info('已取消操作')
}

function onSubmit() {
  ElMessage.success('已提交审核')
}

function onEnable() {
  ElMessage.success('已启用')
}

const basicCode = `<template>
  <ElxConfirmButton
    type="danger"
    title="确定删除这条数据吗？"
    @confirm="onConfirm"
    @cancel="onCancel"
  >
    删除
  </ElxConfirmButton>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'

function onConfirm() {
  ElMessage.success('已确认，执行删除')
}

function onCancel() {
  ElMessage.info('已取消操作')
}
<\/script>`

const customCode = `<ElxConfirmButton
  type="warning"
  plain
  title="此操作将永久删除该记录，是否继续？"
  confirm-button-text="继续"
  cancel-button-text="再想想"
  :width="260"
  @confirm="onConfirm"
>
  永久删除
</ElxConfirmButton>`

const variantsCode = `<div class="demo-row">
  <ElxConfirmButton type="primary" title="确定提交审核吗？" @confirm="onSubmit">
    提交审核
  </ElxConfirmButton>
  <ElxConfirmButton type="success" plain title="确定启用该配置吗？" @confirm="onEnable">
    启用
  </ElxConfirmButton>
  <ElxConfirmButton type="danger" round title="确定删除吗？" @confirm="onConfirm">
    删除
  </ElxConfirmButton>
  <ElxConfirmButton size="small" title="确定执行吗？" @confirm="onConfirm">
    小按钮
  </ElxConfirmButton>
</div>`

const attrColumns: ApiColumn[] = [
  { key: 'name', label: '属性名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型', code: true, width: '180px' },
  { key: 'default', label: '默认值', code: true, width: '160px' },
]

const attrRows = [
  { name: 'title', desc: '确认气泡标题', type: 'string', default: '确定执行此操作吗？' },
  { name: 'confirm-button-text', desc: '确认按钮文字', type: 'string', default: '确定' },
  { name: 'cancel-button-text', desc: '取消按钮文字', type: 'string', default: '取消' },
  { name: 'width', desc: '气泡宽度', type: 'number / string', default: '220' },
]

const eventColumns: ApiColumn[] = [
  { key: 'name', label: '事件名', width: '200px' },
  { key: 'desc', label: '说明' },
  { key: 'params', label: '回调参数', code: true },
]

const eventRows = [
  { name: 'confirm', desc: '点击确认按钮时触发', params: '—' },
  { name: 'cancel', desc: '点击取消按钮时触发', params: '—' },
]

const slotColumns: ApiColumn[] = [
  { key: 'name', label: '插槽名', width: '200px' },
  { key: 'desc', label: '说明' },
]

const slotRows = [
  { name: 'default', desc: '按钮内容（文字或自定义节点）' },
]
</script>

<template>
  <div>
    <h1>ConfirmButton 确认按钮</h1>
    <p class="docs-lead">
      组合 <code>ElPopconfirm</code> 与 <code>ElButton</code>，将「点击按钮 → 气泡确认 → 执行操作」
      收敛为一个组件，适用于删除、停用等需要二次确认的危险操作。
      未封装的属性（如 <code>type</code>、<code>size</code>、<code>plain</code>、<code>round</code>、
      <code>loading</code>、<code>disabled</code> 等）会透传给内部的 ElButton。
    </p>

    <h2>基础用法</h2>
    <DemoBlock
      title="基础用法"
      description="设置 <code>title</code> 作为确认提示，监听 <code>confirm</code> 与 <code>cancel</code> 事件处理后续逻辑。"
      :code="basicCode"
    >
      <ElxConfirmButton
        type="danger"
        title="确定删除这条数据吗？"
        @confirm="onConfirm"
        @cancel="onCancel"
      >
        删除
      </ElxConfirmButton>
    </DemoBlock>

    <h2>自定义文案与宽度</h2>
    <DemoBlock
      title="自定义文案与宽度"
      description="通过 <code>confirm-button-text</code>、<code>cancel-button-text</code> 自定义操作文案，<code>width</code> 控制气泡宽度。"
      :code="customCode"
    >
      <ElxConfirmButton
        type="warning"
        plain
        title="此操作将永久删除该记录，是否继续？"
        confirm-button-text="继续"
        cancel-button-text="再想想"
        :width="260"
        @confirm="onConfirm"
      >
        永久删除
      </ElxConfirmButton>
    </DemoBlock>

    <h2>按钮形态</h2>
    <DemoBlock
      title="按钮形态"
      description="ElButton 的全部属性均可透传，与 Element Plus 按钮保持一致的类型、尺寸与形状。"
      :code="variantsCode"
    >
      <div class="demo-row">
        <ElxConfirmButton type="primary" title="确定提交审核吗？" @confirm="onSubmit">
          提交审核
        </ElxConfirmButton>
        <ElxConfirmButton type="success" plain title="确定启用该配置吗？" @confirm="onEnable">
          启用
        </ElxConfirmButton>
        <ElxConfirmButton type="danger" round title="确定删除吗？" @confirm="onConfirm">
          删除
        </ElxConfirmButton>
        <ElxConfirmButton size="small" title="确定执行吗？" @confirm="onConfirm">
          小按钮
        </ElxConfirmButton>
      </div>
    </DemoBlock>

    <h2>API</h2>

    <h3>Attributes</h3>
    <ApiTable :columns="attrColumns" :rows="attrRows" />
    <p>
      其余属性透传给 <code>ElButton</code>，完整列表参见 Element Plus
      Button 文档；气泡定位相关属性（如 <code>placement</code>）当前版本暂未透出。
    </p>

    <h3>Events</h3>
    <ApiTable :columns="eventColumns" :rows="eventRows" />

    <h3>Slots</h3>
    <ApiTable :columns="slotColumns" :rows="slotRows" />
  </div>
</template>