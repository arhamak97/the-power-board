import { useState } from 'react'
import { useAppState } from '../../../store/context'
import { HierarchyNode } from './HierarchyNode'

export function HierarchyView() {
  const { hierarchy } = useAppState()
  const [allExpanded, setAllExpanded] = useState(false)
  const [isCollapsingAll, setIsCollapsingAll] = useState(false)
  const [isExpandingAll, setIsExpandingAll] = useState(false)

  function handleExpandCollapseAll() {
    if (allExpanded) {
      setIsCollapsingAll(true)
      setTimeout(() => setIsCollapsingAll(false), 50)
      setAllExpanded(false)
    } else {
      setIsExpandingAll(true)
      setTimeout(() => setIsExpandingAll(false), 50)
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
          initialExpanded
          forceCollapse={isCollapsingAll}
          forceExpand={isExpandingAll}
        />
      </div>
    </div>
  )
}
