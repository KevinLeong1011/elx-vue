<script setup lang="ts">
import { Comment, Fragment, Text, isVNode, useSlots } from 'vue'
import type { VNode } from 'vue'

defineOptions({
  name: 'ElxListItem',
  inheritAttrs: false,
})

withDefaults(
  defineProps<{
    /** 布局：horizontal 操作组在右侧，vertical 操作组在内容下方 */
    layout?: 'horizontal' | 'vertical'
    /** 是否显示底部分割线 */
    divider?: boolean
  }>(),
  {
    layout: 'horizontal',
    divider: true,
  },
)

const slots = useSlots()

defineSlots<{
  /** 列表项主内容 */
  default?(): any
  /** 操作组：每个根节点视为一个操作项，自动以竖线分隔 */
  actions?(): any
  /** 额外内容，渲染在列表项右侧 */
  extra?(): any
}>()

/** 展开 Fragment 并过滤注释与空白文本，使 actions 插槽的每个根节点成为一个操作项 */
function flattenNodes(nodes: unknown[]): VNode[] {
  const result: VNode[] = []
  for (const node of nodes) {
    if (!isVNode(node)) continue
    if (node.type === Fragment && Array.isArray(node.children)) {
      result.push(...flattenNodes(node.children))
    } else if (
      node.type !== Comment &&
      !(node.type === Text && typeof node.children === 'string' && !node.children.trim())
    ) {
      result.push(node)
    }
  }
  return result
}

/** 每次渲染重新求值，保证插槽内容更新后操作组同步刷新 */
function actionNodes(): VNode[] {
  return flattenNodes(slots.actions?.() ?? [])
}

/** 渲染拆分出的单个操作 vnode */
const ActionNode = (props: { node: VNode }) => props.node
</script>

<template>
  <div class="elx-list-item" :class="[`is-${layout}`, { 'is-divider': divider }]" v-bind="$attrs">
    <div class="elx-list-item__main">
      <div><slot /></div>
      <div v-if="$slots.actions" class="elx-list-item__actions">
        <template v-for="(node, index) in actionNodes()" :key="index">
          <ActionNode :node="node" />
        </template>
      </div>
    </div>
    <div v-if="$slots.extra" class="elx-list-item__extra">
      <slot name="extra" />
    </div>
  </div>
</template>
