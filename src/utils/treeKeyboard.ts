import type { TestPlanNode } from '../models/jmeter'

export interface VisibleTreeItem {
  node: TestPlanNode
  parentId: string | null
}

export function flattenVisibleTree(
  root: TestPlanNode,
  expandedIds: Set<string>,
  parentId: string | null = null,
  acc: VisibleTreeItem[] = [],
): VisibleTreeItem[] {
  acc.push({ node: root, parentId })
  if (expandedIds.has(root.id)) {
    for (const child of root.children) {
      flattenVisibleTree(child, expandedIds, root.id, acc)
    }
  }
  return acc
}

export interface TreeKeyAction {
  selectId?: string
  toggleId?: string
  focusId?: string
}

export function resolveTreeKeyAction(
  key: string,
  currentId: string,
  root: TestPlanNode,
  expandedIds: Set<string>,
): TreeKeyAction | null {
  const items = flattenVisibleTree(root, expandedIds)
  const index = items.findIndex((item) => item.node.id === currentId)
  if (index === -1) return null

  const current = items[index]
  if (key === 'ArrowDown') {
    const next = items[Math.min(index + 1, items.length - 1)]
    return { selectId: next.node.id, focusId: next.node.id }
  }
  if (key === 'ArrowUp') {
    const prev = items[Math.max(index - 1, 0)]
    return { selectId: prev.node.id, focusId: prev.node.id }
  }
  if (key === 'Home') {
    return { selectId: items[0].node.id, focusId: items[0].node.id }
  }
  if (key === 'End') {
    const last = items[items.length - 1]
    return { selectId: last.node.id, focusId: last.node.id }
  }
  if (key === 'ArrowRight') {
    if (current.node.children.length > 0 && !expandedIds.has(current.node.id)) {
      return { toggleId: current.node.id }
    }
    if (current.node.children.length > 0 && expandedIds.has(current.node.id)) {
      const firstChild = current.node.children[0]
      return { selectId: firstChild.id, focusId: firstChild.id }
    }
    return null
  }
  if (key === 'ArrowLeft') {
    if (current.node.children.length > 0 && expandedIds.has(current.node.id)) {
      return { toggleId: current.node.id }
    }
    if (current.parentId) {
      return { selectId: current.parentId, focusId: current.parentId }
    }
    return null
  }
  return null
}

export type TreeDropPosition = 'before' | 'inside' | 'after'

const CONTAINER_TYPES = new Set([
  'ThreadGroup',
  'TransactionController',
  'IfController',
  'LoopController',
])

export function resolveDropPosition(
  clientY: number,
  rectTop: number,
  rectHeight: number,
  isRoot: boolean,
  nodeType: TestPlanNode['type'],
): TreeDropPosition {
  const relativeY = clientY - rectTop
  if (relativeY < rectHeight * 0.3) return isRoot ? 'inside' : 'before'
  if (relativeY > rectHeight * 0.7) return 'after'
  if (isRoot || CONTAINER_TYPES.has(nodeType)) return 'inside'
  return relativeY < rectHeight * 0.5 ? 'before' : 'after'
}
