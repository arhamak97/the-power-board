import { useMemo, useState } from 'react'
import { useAppState } from '../../../store/context'
import { collectExpandableIds } from '../../../shared/utils/hierarchy'
import { HierarchyNode } from './HierarchyNode'

export function HierarchyView() {
  const { hierarchy } = useAppState()
  const expandableIds = useMemo(() => collectExpandableIds(hierarchy), [hierarchy])

  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set([hierarchy.id]))
  const [configureNodeId, setConfigureNodeId] = useState<string | null>(null)
  const [allExpanded, setAllExpanded] = useState(false)

  function toggleExpand(nodeId: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(nodeId)) {
        next.delete(nodeId)
      } else {
        next.add(nodeId)
      }
      return next
    })
  }

  function handleExpandCollapseAll() {
    if (allExpanded) {
      setExpandedIds(new Set([hierarchy.id]))
      setAllExpanded(false)
    } else {
      setExpandedIds(new Set([hierarchy.id, ...expandableIds]))
      setAllExpanded(true)
    }
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="mb-4 flex shrink-0 flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-sans text-xl font-semibold text-[#1A1A1A]">
            Organisation Hierarchy
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage module and service configuration across your deployment
          </p>
        </div>
        <button
          type="button"
          onClick={handleExpandCollapseAll}
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-bg-secondary"
        >
          {allExpanded ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <HierarchyNode
          node={hierarchy}
          root={hierarchy}
          expandedIds={expandedIds}
          onToggleExpand={toggleExpand}
          configureNodeId={configureNodeId}
          onConfigure={setConfigureNodeId}
        />
      </div>
    </div>
  )
}
