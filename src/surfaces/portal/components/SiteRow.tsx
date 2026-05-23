import { ChevronDown, ChevronRight } from 'lucide-react'
import type { HierarchyNode, ModuleKey } from '../../../store/types'
import {
  MODULE_LABELS,
  PORTAL_SERVICE_KEYS,
  SERVICE_LABELS,
  hasClinicOverride,
  resolveModuleEnabled,
  resolveServiceEnabled,
} from '../utils/hierarchy'

interface SiteRowProps {
  site: HierarchyNode
  hierarchyRoot: HierarchyNode
  expanded: boolean
  onToggleExpand: () => void
  onManage: (nodeId: string) => void
}

function ModulePills({ node, root }: { node: HierarchyNode; root: HierarchyNode }) {
  const modules = ['intake', 'scribe', 'billing'] as const

  return (
    <div className="flex flex-wrap gap-1.5">
      {modules.map((key) => {
        const enabled = resolveModuleEnabled(node, key, root)
        return (
          <span
            key={key}
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              enabled
                ? 'bg-[#1B3A5C] text-white'
                : 'border border-[#E5E7EB] bg-[#F7F9FB] text-[#595959]'
            }`}
          >
            {MODULE_LABELS[key]}
          </span>
        )
      })}
    </div>
  )
}

function ServiceChips({ node, root }: { node: HierarchyNode; root: HierarchyNode }) {
  return (
    <div className="flex flex-wrap gap-1">
      {PORTAL_SERVICE_KEYS.map((service) => {
        const modules: ModuleKey[] = ['intake', 'scribe', 'billing']
        const enabled = modules.some((moduleKey) =>
          resolveServiceEnabled(node, moduleKey, service, root),
        )
        return (
          <span
            key={service}
            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
              enabled
                ? 'bg-teal-100 text-teal-800'
                : 'bg-slate-100 text-slate-400'
            }`}
          >
            {SERVICE_LABELS[service]}
          </span>
        )
      })}
    </div>
  )
}

export function SiteRow({
  site,
  hierarchyRoot,
  expanded,
  onToggleExpand,
  onManage,
}: SiteRowProps) {
  const clinics = site.children.filter((child) => child.type === 'clinic')

  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-3 p-4">
        <button
          type="button"
          onClick={onToggleExpand}
          className="flex min-w-0 flex-1 cursor-pointer flex-wrap items-center gap-3 text-left"
          aria-expanded={expanded}
        >
          <span className="flex shrink-0 items-center text-slate-400">
            {expanded ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </span>

          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-slate-900">{site.name}</span>
            {site.location && (
              <span className="block text-sm text-slate-500">{site.location}</span>
            )}
          </span>
        </button>

        <ModulePills node={site} root={hierarchyRoot} />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onManage(site.id)
          }}
          className="flex items-center gap-1 rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-bg-secondary"
        >
          Manage
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {expanded && clinics.length > 0 && (
        <div className="border-t border-slate-100 bg-bg-secondary/50">
          {clinics.map((clinic) => (
            <div
              key={clinic.id}
              className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-b-0"
            >
              <div className="w-5 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-slate-800">{clinic.name}</p>
                  {hasClinicOverride(clinic) && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-800">
                      Override
                    </span>
                  )}
                </div>
              </div>
              <ModulePills node={clinic} root={hierarchyRoot} />
              <ServiceChips node={clinic} root={hierarchyRoot} />
              <button
                type="button"
                onClick={() => onManage(clinic.id)}
                className="flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white"
              >
                Manage
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
