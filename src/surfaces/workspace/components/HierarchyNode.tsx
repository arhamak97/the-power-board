import { useEffect, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { useAppDispatch } from '../../../store/context'
import type { HierarchyNode as HierarchyNodeType, ModuleKey } from '../../../store/types'
import {
  DEPTH_INDENT_PX,
  MODULE_LABELS,
  TYPE_LABELS,
  findParent,
  getModuleChipState,
  resolveModuleEnabled,
} from '../../../shared/utils/hierarchy'
import { ModuleTogglePanel } from './ModuleTogglePanel'

const TYPE_BADGE_STYLES: Record<HierarchyNodeType['type'], string> = {
  contractor: 'bg-slate-200 text-slate-800',
  site: 'bg-slate-100 text-slate-700',
  clinic: 'bg-zinc-100 text-zinc-700',
  doctor: 'bg-stone-100 text-stone-600',
}

const OVERRIDE_BADGE_CLASSES =
  'border border-[#D97706] text-[#D97706] bg-amber-50 text-xs font-semibold rounded-full px-2 py-0.5 cursor-pointer'

function getModulePillClasses(
  module: ModuleKey,
  value: boolean | 'inherit',
  _hasOverride: boolean,
): string {
  const base = 'inline-flex items-center rounded-full px-2 py-0.5 '

  if (value === false) {
    return `${base}bg-[#F3F4F6] text-[#6B7280] text-xs font-normal`
  }

  if (value === 'inherit') {
    const inherited: Record<ModuleKey, string> = {
      intake: 'bg-[#D0F4EF] text-[#9CA3AF]',
      scribe: 'bg-[#DBEAFE] text-[#9CA3AF]',
      billing: 'bg-[#E2E8F0] text-[#9CA3AF]',
    }
    return `${base}${inherited[module]} text-xs font-normal`
  }

  const enabled: Record<ModuleKey, string> = {
    intake: 'bg-[#0D7A6B] text-white',
    scribe: 'bg-[#1D4ED8] text-white',
    billing: 'bg-[#475569] text-white',
  }
  return `${base}${enabled[module]} text-xs font-semibold`
}

function formatResolvedValue(enabled: boolean): string {
  return enabled ? 'Enabled' : 'Disabled'
}

interface HierarchyNodeProps {
  node: HierarchyNodeType
  root: HierarchyNodeType
  forceCollapse?: boolean
  forceExpand?: boolean
  initialExpanded?: boolean
}

function ModuleChip({
  node,
  module,
  root,
  onOverrideClick,
}: {
  node: HierarchyNodeType
  module: ModuleKey
  root: HierarchyNodeType
  onOverrideClick: (module: ModuleKey) => void
}) {
  const rawValue = node.modules[module].enabled
  const { isOverride } = getModuleChipState(node, module, root)
  const label = MODULE_LABELS[module]

  return (
    <span className="inline-flex items-center gap-1">
      <span className={getModulePillClasses(module, rawValue, isOverride)}>{label}</span>
      {isOverride && (
        <button
          type="button"
          className={OVERRIDE_BADGE_CLASSES}
          onClick={() => onOverrideClick(module)}
        >
          Override
        </button>
      )}
    </span>
  )
}

function OverrideDetailPanel({
  node,
  module,
  root,
  onClose,
  onInherit,
}: {
  node: HierarchyNodeType
  module: ModuleKey
  root: HierarchyNodeType
  onClose: () => void
  onInherit: () => void
}) {
  const parent = findParent(root, node.id)
  const parentResolved = parent ? resolveModuleEnabled(parent, module, root) : null
  const nodeResolved = resolveModuleEnabled(node, module, root)

  return (
    <div className="mb-2 mt-2 rounded-lg border border-[#D97706] border-l-[3px] border-l-[#D97706] bg-white p-4 shadow-card">
      <h5 className="text-sm font-semibold text-[#1A1A1A]">
        <span className="mr-1 text-[#D97706]">⚠</span>
        Override active on {MODULE_LABELS[module]}
      </h5>

      <div className="mt-3 space-y-1">
        {parent && (
          <p className="text-xs text-[#595959]">
            Parent ({parent.name}): {formatResolvedValue(parentResolved ?? false)}
          </p>
        )}
        <p className="text-xs font-medium text-[#1A1A1A]">
          This node ({node.name}): {formatResolvedValue(nodeResolved)}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onInherit}
          className="rounded border border-[#E5E7EB] px-3 py-1.5 text-xs text-[#595959] hover:border-[#1B3A5C] hover:text-[#1B3A5C]"
        >
          ← Inherit from parent
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded bg-[#1B3A5C] px-3 py-1.5 text-xs text-white"
        >
          Keep override
        </button>
      </div>
    </div>
  )
}

export function HierarchyNode({
  node,
  root,
  forceCollapse = false,
  forceExpand = false,
  initialExpanded = false,
}: HierarchyNodeProps) {
  const dispatch = useAppDispatch()
  const [isExpanded, setIsExpanded] = useState(initialExpanded)
  const [isConfigureOpen, setIsConfigureOpen] = useState(false)
  const [overrideDetailOpen, setOverrideDetailOpen] = useState<ModuleKey | null>(null)

  const hasChildren = node.children.length > 0
  const indent = DEPTH_INDENT_PX[node.type]

  const handleCollapse = () => {
    setIsConfigureOpen(false)
    setIsExpanded(false)
  }

  const handleExpand = () => {
    setIsExpanded(true)
  }

  const handleChevronClick = () => {
    if (isExpanded) {
      handleCollapse()
    } else {
      handleExpand()
    }
  }

  const handleConfigure = () => {
    if (isConfigureOpen) {
      setIsConfigureOpen(false)
      return
    }
    setIsExpanded(true)
    setIsConfigureOpen(true)
  }

  useEffect(() => {
    if (forceCollapse) {
      handleCollapse()
    }
  }, [forceCollapse])

  useEffect(() => {
    if (forceExpand) {
      setIsExpanded(true)
    }
  }, [forceExpand])

  const handleOverrideClick = (module: ModuleKey) => {
    setOverrideDetailOpen((current) => (current === module ? null : module))
  }

  const handleInheritFromParent = (module: ModuleKey) => {
    dispatch({
      type: 'TOGGLE_MODULE',
      nodeId: node.id,
      module,
      enabled: 'inherit',
    })
    setOverrideDetailOpen(null)
  }

  const rowHighlightClass =
    overrideDetailOpen !== null ? 'bg-amber-50/40 border-l-2 border-l-[#D97706]' : ''

  return (
    <div>
      <div
        className={`group flex flex-wrap items-center gap-2 rounded-md py-2 pr-2 transition-colors hover:bg-bg-secondary ${rowHighlightClass}`}
        style={{ paddingLeft: indent }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={handleChevronClick}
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
            <ModuleChip
              key={moduleKey}
              node={node}
              module={moduleKey}
              root={root}
              onOverrideClick={handleOverrideClick}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleConfigure}
          className={`ml-auto shrink-0 text-xs font-medium text-navy hover:text-navy-light ${
            isConfigureOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          Configure
        </button>
      </div>

      {overrideDetailOpen !== null && (
        <div style={{ paddingLeft: indent + 24 }}>
          <OverrideDetailPanel
            node={node}
            module={overrideDetailOpen}
            root={root}
            onClose={() => setOverrideDetailOpen(null)}
            onInherit={() => handleInheritFromParent(overrideDetailOpen)}
          />
        </div>
      )}

      {isConfigureOpen && isExpanded && (
        <div className="panel-expand" style={{ paddingLeft: indent + 24 }}>
          <ModuleTogglePanel
            nodeId={node.id}
            onCancel={() => setIsConfigureOpen(false)}
            onSave={() => setIsConfigureOpen(false)}
          />
        </div>
      )}

      {hasChildren && isExpanded && (
        <div className="border-l border-slate-200" style={{ marginLeft: indent + 8 }}>
          {node.children.map((child) => (
            <HierarchyNode
              key={child.id}
              node={child}
              root={root}
              forceCollapse={forceCollapse}
              forceExpand={forceExpand}
            />
          ))}
        </div>
      )}
    </div>
  )
}
