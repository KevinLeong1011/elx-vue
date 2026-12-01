<script setup lang="ts">
import { Comment, Fragment, Text, computed, isVNode, useSlots } from 'vue'
import type { VNode } from 'vue'
import { ElDivider } from 'element-plus'
import type { DivideGroupAlign, DivideGroupDirection, DivideGroupLine } from './types'

defineOptions({
  name: 'ElxDivideGroup',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    /** 子项排列方向：horizontal 横排并以竖线分隔，vertical 纵排并以横线分隔 */
    direction?: DivideGroupDirection
    /** 分隔线线型 */
    line?: DivideGroupLine
    /** 分隔线粗细（px） */
    thickness?: number
    /** 分隔线与相邻子项的间距（px） */
    gap?: number
    /** 分隔线颜色，默认继承 Element Plus 的 --el-border-color */
    color?: string
    /** 交叉轴对齐方式，默认 horizontal 为 center、vertical 为 stretch */
    align?: DivideGroupAlign
    /** 是否让各子项等分剩余空间 */
    equal?: boolean
  }>(),
  {
    direction: 'horizontal',
    line: 'solid',
    thickness: 1,
    gap: 16,
    equal: false,
  },
)

const slots = useSlots()

defineSlots<{
  /** 需要被分隔线隔开的子项，每个根节点视为一项 */
  default?(): any
}>()

/** 展开 Fragment 并过滤注释与空白文本，使 v-for、插槽等写法都能被正确拆成独立子项 */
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

/** 每次渲染重新求值，保证插槽内容变化时分隔线数量同步刷新 */
const items = computed(() => flattenNodes(slots.default?.() ?? []))

/** 分隔线方向与子项排列方向相反 */
const dividerDirection = computed(() =>
  props.direction === 'horizontal' ? 'vertical' : 'horizontal',
)

const groupStyle = computed(() => ({
  '--elx-divide-gap': `${props.gap}px`,
  '--elx-divide-thickness': `${props.thickness}px`,
  '--elx-divide-color': props.color,
  // 未显式声明时交给 SCSS 按排列方向取默认值，避免纵排时子项被收窄居中
  ...(props.align
    ? {
        '--elx-divide-align':
          props.align === 'stretch'
            ? 'stretch'
            : props.align === 'start'
              ? 'flex-start'
              : props.align === 'end'
                ? 'flex-end'
                : 'center',
      }
    : null),
}))

/** 渲染拆分出的单个子项 vnode，不额外包裹 DOM 以免破坏子项自身的 flex 表现 */
const ItemNode = (nodeProps: { node: VNode }) => nodeProps.node
</script>

<template>
  <div
    class="elx-divide-group"
    :class="[`is-${direction}`, { 'is-equal': equal }]"
    :style="groupStyle"
    v-bind="$attrs"
  >
    <template v-for="(node, index) in items" :key="node.key ?? index">
      <ItemNode :node="node" />
      <ElDivider
        v-if="index < items.length - 1"
        class="elx-divide-group__divider"
        :direction="dividerDirection"
        :border-style="line"
      />
    </template>
  </div>
</template>
