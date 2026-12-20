import { useRef, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { componentMeta } from '../componentMeta'
import type { TestPlanNode } from '../../models/jmeter'
import { resolveDropPosition, type TreeDropPosition } from '../../utils/treeKeyboard'
import type { TreeProps } from './TestPlanTree'

export function TreeRow({
  node,
  level,
  parentName,
  props,
  draggedNodeId,
  setDraggedNodeId,
  onTreeKeyDown,
}: {
  node: TestPlanNode
  level: number
  parentName?: string
  props: TreeProps
  draggedNodeId: string | null
  setDraggedNodeId: (id: string | null) => void
  onTreeKeyDown: (event: React.KeyboardEvent, nodeId: string) => void
}) {
  const [dropPosition, setDropPosition] = useState<TreeDropPosition | null>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const expanded = props.expandedIds.has(node.id)
  const selected = props.selectedId === node.id
  const isRenaming = props.renameId === node.id
  const isRoot = node.id === props.root.id
  const Icon = componentMeta[node.type].icon
  const childCount = node.children.length
  const rowTitle = parentName
    ? `${node.name} - child of ${parentName} - level ${level + 1}`
    : `${node.name} - level ${level + 1}`

  const finishRename = (target: HTMLInputElement) => {
    props.onRename(node.id, target.value)
    props.onRenameEnd()
  }

  const handleDragStart = (event: React.DragEvent) => {
    if (isRoot) {
      event.preventDefault()
      return
    }
    event.stopPropagation()
    setDraggedNodeId(node.id)
    event.dataTransfer.setData('text/plain', node.id)
    event.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()
    if (!draggedNodeId || draggedNodeId === node.id || !rowRef.current) return
    const rect = rowRef.current.getBoundingClientRect()
    setDropPosition(resolveDropPosition(event.clientY, rect.top, rect.height, isRoot, node.type))
  }

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()
    const sourceId = event.dataTransfer.getData('text/plain') || draggedNodeId
    const targetPos = dropPosition
    setDropPosition(null)
    setDraggedNodeId(null)
    if (sourceId && sourceId !== node.id && targetPos && props.onMoveNode) {
      props.onMoveNode(sourceId, node.id, targetPos)
    }
  }

  return (
    <li>
      <div
        ref={rowRef}
        className={`tree-row ${selected ? 'selected' : ''} ${node.enabled ? '' : 'disabled-node'} ${dropPosition ? `drop-target-${dropPosition}` : ''} ${draggedNodeId === node.id ? 'is-dragging' : ''}`}
        style={{ paddingLeft: 6 + level * 18 }}
        data-level={level}
        data-node-id={node.id}
        tabIndex={selected ? 0 : -1}
        title={rowTitle}
        role="treeitem"
        aria-selected={selected}
        aria-level={level + 1}
        aria-expanded={childCount ? expanded : undefined}
        aria-label={rowTitle}
        draggable={!isRoot && !isRenaming}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={(e) => {
          // SAFETY: relatedTarget is an EventTarget that may be a DOM Node inside rowRef
          if (!rowRef.current?.contains(e.relatedTarget as Node)) setDropPosition(null)
        }}
        onDrop={handleDrop}
        onClick={() => props.onSelect(node.id)}
        onDoubleClick={() => props.onBeginRename(node.id)}
        onKeyDown={(e) => onTreeKeyDown(e, node.id)}
        onContextMenu={(e) => props.onContextMenu(e, node.id)}
      >
        {level > 0 ? (
          <span className="tree-guides" aria-hidden="true">
            {Array.from({ length: level }).map((_, idx) => (
              <span key={idx} className={`tree-guide ${idx === level - 1 ? 'tree-guide-current' : ''}`} style={{ left: 14 + idx * 18 }} />
            ))}
          </span>
        ) : null}
        <button
          type="button"
          className="tree-chevron"
          tabIndex={-1}
          title={expanded ? 'Collapse' : 'Expand'}
          aria-label={expanded ? `Collapse ${node.name}` : `Expand ${node.name}`}
          disabled={childCount === 0}
          onClick={(e) => { e.stopPropagation(); props.onToggle(node.id) }}
        >
          {childCount ? (expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />) : null}
        </button>
        <Icon size={16} className={`node-icon tone-${componentMeta[node.type].tone}`} />
        {isRenaming ? (
          <input
            className="tree-rename-input"
            defaultValue={node.name}
            autoFocus
            aria-label="Rename component"
            onClick={(e) => e.stopPropagation()}
            onBlur={(e) => finishRename(e.currentTarget)}
            onKeyDown={(e) => {
              e.stopPropagation()
              if (e.key === 'Enter') finishRename(e.currentTarget)
              if (e.key === 'Escape') props.onRenameEnd()
            }}
          />
        ) : <span className="tree-label">{node.name}</span>}
        {childCount > 0 ? <span className="tree-child-count">{childCount}</span> : null}
      </div>
      {expanded && childCount > 0 ? (
        <ul role="group">
          {node.children.map((child) => (
            <TreeRow key={child.id} node={child} level={level + 1} parentName={node.name} props={props} draggedNodeId={draggedNodeId} setDraggedNodeId={setDraggedNodeId} onTreeKeyDown={onTreeKeyDown} />
          ))}
        </ul>
      ) : null}
    </li>
  )
}
