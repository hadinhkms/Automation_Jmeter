import { useRef, useState } from 'react'
import { PanelLeftClose, Plus } from 'lucide-react'
import { resolveTreeKeyAction } from '../../utils/treeKeyboard'
import { TreeRow } from './TreeRow'
import type { TreeProps } from './treeTypes'

export type { TreeProps } from './treeTypes'

export function TestPlanTree(props: TreeProps) {
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null)
  const treeRef = useRef<HTMLUListElement>(null)

  const handleTreeKeyDown = (event: React.KeyboardEvent, nodeId: string) => {
    if (props.renameId === nodeId) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      props.onSelect(nodeId)
      return
    }
    const action = resolveTreeKeyAction(event.key, nodeId, props.root, props.expandedIds)
    if (!action) return
    event.preventDefault()
    if (action.toggleId) props.onToggle(action.toggleId)
    if (action.selectId) props.onSelect(action.selectId)
    if (action.focusId) {
      const targetId = action.focusId
      requestAnimationFrame(() => {
        const el = treeRef.current?.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(targetId)}"]`)
        el?.focus()
      })
    }
  }

  return (
    <aside className="tree-panel" aria-label="Test Plan Tree">
      <div className="panel-heading">
        <span title={props.fileName ? `Test Plan: ${props.fileName}` : 'Test Plan'}>
          Test Plan
          {props.fileName ? (
            <small className={`tree-file-badge ${props.dirty ? 'is-dirty' : ''}`}>
              ({props.fileName}{props.dirty ? ' *' : ''})
            </small>
          ) : null}
        </span>
        <div className="panel-heading-actions">
          <button type="button" title="Add component" aria-label="Add component" onClick={props.onAddClick}>
            <Plus size={16} />
          </button>
          <button
            type="button"
            title="Collapse tree panel"
            aria-label="Collapse tree panel"
            onClick={props.onCollapsePanel}
          >
            <PanelLeftClose size={16} />
          </button>
        </div>
      </div>
      <div className="tree-scroll">
        <ul ref={treeRef} className="test-plan-tree" role="tree" aria-label="Test Plan components">
          <TreeRow
            node={props.root}
            level={0}
            props={props}
            draggedNodeId={draggedNodeId}
            setDraggedNodeId={setDraggedNodeId}
            onTreeKeyDown={handleTreeKeyDown}
          />
        </ul>
      </div>
    </aside>
  )
}
