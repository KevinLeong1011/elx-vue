/** 组树所需的节点信息：id 唯一，parentId 指向父节点（空值即根） */
export interface TreeItem {
  id: number | string
  parentId?: number | string | null
}

/** 组树后的节点：原数据浅拷贝 + children */
export type TreeNode<T> = T & { children?: TreeNode<T>[] }

export interface BuildTreeOptions<T> {
  /** 取父级 id，默认取 item.parentId */
  parentId?: (item: T) => number | string | null | undefined
}

/**
 * 把扁平列表组装成树（浅拷贝节点，不修改原数据）
 * 父节点不存在的节点视为根；children 仅在非空时挂载
 */
export function buildTree<T extends TreeItem>(
  list: Array<T>,
  options: BuildTreeOptions<T> = {},
): TreeNode<T>[] {
  const { parentId = (item) => item.parentId } = options
  const nodes = new Map<TreeItem['id'], TreeNode<T>>()
  list.forEach((item) => nodes.set(item.id, { ...item }))

  const roots: TreeNode<T>[] = []
  for (const node of nodes.values()) {
    const pid = parentId(node)
    const parent = pid != null && pid !== '' ? nodes.get(pid) : undefined
    if (parent) {
      ;(parent.children ??= []).push(node)
    } else {
      roots.push(node)
    }
  }
  return roots
}

/**
 * 按条件过滤树：命中自身或子树里有命中的都保留（父链不断），复制新树、不修改原数据
 */
export function filterTree<T>(
  tree: TreeNode<T>[],
  hit: (node: TreeNode<T>) => boolean,
): TreeNode<T>[] {
  const out: TreeNode<T>[] = []
  for (const node of tree) {
    const children = filterTree(node.children ?? [], hit)
    if (hit(node) || children.length) {
      out.push({ ...node, children: children.length ? children : undefined })
    }
  }
  return out
}
