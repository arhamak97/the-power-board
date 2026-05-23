import { ChevronDown, ChevronRight } from 'lucide-react'
import type { HierarchyNode as HierarchyNodeType, ModuleKey } from '../../../store/types'
import {
  DEPTH_INDENT_PX,
  MODULE_LABELS,
  TYPE_LABELS,
  getModuleChipState,
} from '../../../shared/utils/hierarchy'
import { ModuleTogglePanel } from './ModuleTogglePanel'

const TYPE_BADGE_STYLES: Record<HierarchyNodeType['type'], string> = {
  contractor: 'bg-slate-200 text-slate-800',
  site: 'bg-slate-100 text-slate-700',
  clinic: 'bg-zinc-100 text-zinc-700',
  doctor: 'bg-stone-100 text-stone-600',
}

interface HierarchyNodeProps {
  node: HierarchyNodeType
  root: HierarchyNodeType
  expandedIds: Set<string>
  onToggleExpand: (nodeId: string) => void
  configureNodeId: string | null
  onConfigure: (nodeId: string | null) => void
}

function ModuleChip({
  node,
  module,
  root,
}: {
  node: HierarchyNodeType
  module: ModuleKey
  root: HierarchyNodeType
}) {
  const { variant, isOverride } = getModuleChipState(node, module, root)
  const label = MODULE_LABELS[module]

  let chipClass =
    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold '

  if (variant === 'enabled') {
    chipClass += 'bg-[#1B3A5C] text-white'
  } else if (variant === 'disabled') {
    chipClass += 'bg-slate-300 text-slate-700'
  } else {
    chipClass += 'border border-blue-300 bg-white text-blue-700'
  }

  if (isOverride) {
    chipClass += ' ring-1 ring-amber-400 ring-offset-1'
  }

  return (
    <span className={chipClass}>
      {variant === 'inherited' ? `${label} · Inherited` : label}
      {isOverride && (
        <span className="rounded bg-amber-100 px-1 text-[9px] font-semibold uppercase text-amber-800">
          Override
        </span>
      )}
    </span>
  )
}

export function HierarchyNode({
  node,
  root,
  expandedIds,
  onToggleExpand,
  configureNodeId,
  onConfigure,
}: HierarchyNodeProps) {
  const hasChildren = node.children.length > 0
  const isExpanded = expandedIds.has(node.id)
  const isConfigureOpen = configureNodeId === node.id
  const indent = DEPTH_INDENT_PX[node.type]

  return (
    <div>
      <div
        className="group flex flex-wrap items-center gap-2 rounded-md py-2 pr-2 transition-colors hover:bg-bg-secondary"
        style={{ paddingLeft: indent }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onToggleExpand(node.id)}
            className="shrink-0 text-slate-400 hover:text-slate-600"
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        ) : (
          <span className="w-4 shrink-0" />
        )}

        <span
          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${TYPE_BADGE_STYLES[node.type]}`}
        >
          {TYPE_LABELS[node.type]}
        </span>

        <span className="min-w-0 shrink-0 font-medium text-slate-900">{node.name}</span>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['intake', 'scribe', 'billing'] as ModuleKey[]).map((moduleKey) => (
            <ModuleChip key={moduleKey} node={node} module={moduleKey} root={root} />
          ))}
        </div>

        <button
          type="button"
          onClick={() => onConfigure(isConfigureOpen ? null : node.id)}
          className={`ml-auto shrink-0 text-xs font-medium text-navy hover:text-navy-light ${
            isConfigureOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          Configure
        </button>
      </div>

      {isConfigureOpen && (
        <div style={{ paddingLeft: indent + 24 }}>
          <ModuleTogglePanel nodeId={node.id} onCancel={() => onConfigure(null)} />
        </div>
      )}

      {hasChildren && isExpanded && (
        <div className="border-l border-slate-200" style={{ marginLeft: indent + 8 }}>
          {node.children.map((child) => (
            <HierarchyNode
              key={child.id}
              node={child}
              root={root}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              configureNodeId={configureNodeId}
              onConfigure={onConfigure}
            />
          ))}
        </div>
      )}
    </div>
  )
}
