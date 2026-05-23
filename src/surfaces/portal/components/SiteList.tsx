import { useState } from 'react'
import { useAppState } from '../../../store/context'
import { getSites } from '../utils/hierarchy'
import { ManagePanel } from './ManagePanel'
import { SiteRow } from './SiteRow'

export function SiteList() {
  const { hierarchy } = useAppState()
  const sites = getSites(hierarchy)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [manageNodeId, setManageNodeId] = useState<string | null>(null)
  const [addSiteMessage, setAddSiteMessage] = useState(false)

  function toggleExpanded(siteId: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(siteId)) {
        next.delete(siteId)
      } else {
        next.add(siteId)
      }
      return next
    })
  }

  function handleAddSite() {
    setAddSiteMessage(true)
    window.setTimeout(() => setAddSiteMessage(false), 4000)
  }

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">Your Sites & Modules</h2>
        <button
          type="button"
          onClick={handleAddSite}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-bg-secondary"
        >
          + Add Site
        </button>
      </div>

      {addSiteMessage && (
        <p className="mb-3 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
          This feature is coming soon.
        </p>
      )}

      <div className="space-y-3">
        {sites.map((site) => (
          <SiteRow
            key={site.id}
            site={site}
            hierarchyRoot={hierarchy}
            expanded={expandedIds.has(site.id)}
            onToggleExpand={() => toggleExpanded(site.id)}
            onManage={setManageNodeId}
          />
        ))}
      </div>

      <ManagePanel nodeId={manageNodeId} onClose={() => setManageNodeId(null)} />
    </section>
  )
}
