import { useEffect, useState } from 'react'
import { useAppDispatch, useAppState } from '../../../store/context'
import type { HierarchyNode, ModuleKey, ServiceKey } from '../../../store/types'
import {
  MODULE_LABELS,
  SERVICE_LABELS,
  countInheritingDescendants,
  findNode,
  findParent,
  getHierarchyPanelServices,
  resolveModuleEnabled,
} from '../../../shared/utils/hierarchy'

interface ModuleTogglePanelProps {
  nodeId: string
  onCancel: () => void
  onSave?: () => void
}

type DraftModule = {
  enabled: boolean | 'inherit'
  services: Partial<Record<ServiceKey, boolean | 'inherit'>>
}

type DraftState = Record<ModuleKey, DraftModule>

function cloneDraftFromNode(node: HierarchyNode): DraftState {
  return {
    intake: {
      enabled: node.modules.intake.enabled,
      services: { ...node.modules.intake.services },
    },
    scribe: {
      enabled: node.modules.scribe.enabled,
      services: { ...node.modules.scribe.services },
    },
    billing: {
      enabled: node.modules.billing.enabled,
      services: { ...node.modules.billing.services },
    },
  }
}

function isModuleEffectivelyOn(
  draft: DraftState,
  module: ModuleKey,
  node: HierarchyNode,
  root: HierarchyNode,
): boolean {
  const value = draft[module].enabled
  if (value === true) return true
  if (value === false) return false
  return resolveModuleEnabled(node, module, root)
}

export function ModuleTogglePanel({ nodeId, onCancel, onSave }: ModuleTogglePanelProps) {
  const { hierarchy } = useAppState()
  const dispatch = useAppDispatch()
  const [draft, setDraft] = useState<DraftState | null>(null)
  const [saved, setSaved] = useState(false)

  const node = findNode(hierarchy, nodeId)
  const parent = node ? findParent(hierarchy, node.id) : null

  useEffect(() => {
    const current = findNode(hierarchy, nodeId)
    if (current) {
      setDraft(cloneDraftFromNode(current))
      setSaved(false)
    }
  }, [nodeId, hierarchy])

  if (!node || !draft) return null

  const activeNode = node
  const activeDraft = draft

  const childCount = activeNode.children.length
  const maxInheriting = Math.max(
    ...(['intake', 'scribe', 'billing'] as ModuleKey[]).map((m) =>
      countInheritingDescendants(activeNode, m),
    ),
  )

  function setModuleEnabled(module: ModuleKey, enabled: boolean | 'inherit') {
    setDraft((prev) =>
      prev ? { ...prev, [module]: { ...prev[module], enabled } } : prev,
    )
    setSaved(false)
  }

  function setServiceValue(
    module: ModuleKey,
    service: ServiceKey,
    value: boolean | 'inherit',
  ) {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            [module]: {
              ...prev[module],
              services: { ...prev[module].services, [service]: value },
            },
          }
        : prev,
    )
    setSaved(false)
  }

  function handleSave() {
    const modules: ModuleKey[] = ['intake', 'scribe', 'billing']
    for (const moduleKey of modules) {
      if (activeDraft[moduleKey].enabled !== activeNode.modules[moduleKey].enabled) {
        dispatch({
          type: 'TOGGLE_MODULE',
          nodeId: activeNode.id,
          module: moduleKey,
          enabled: activeDraft[moduleKey].enabled,
        })
      }

      for (const service of getHierarchyPanelServices(moduleKey)) {
        const prev = activeNode.modules[moduleKey].services[service] ?? 'inherit'
        const next = activeDraft[moduleKey].services[service] ?? 'inherit'
        if (prev !== next) {
          dispatch({
            type: 'TOGGLE_SERVICE',
            nodeId: activeNode.id,
            module: moduleKey,
            service,
            enabled: next,
          })
        }
      }
    }
    setSaved(true)
    onSave?.()
  }

  return (
    <div className="mt-2 rounded-lg border border-slate-200 bg-bg-secondary p-4">
      <h4 className="mb-4 text-sm font-semibold text-slate-900">{activeNode.name} Configuration</h4>

      {childCount > 0 && maxInheriting > 0 && (
        <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Changing this setting will affect {maxInheriting} child node
          {maxInheriting === 1 ? '' : 's'} that inherit from this level. Nodes with overrides will
          not be affected.
        </p>
      )}

      <div className="space-y-6">
        {(['intake', 'scribe', 'billing'] as ModuleKey[]).map((moduleKey) => {
          const config = activeDraft[moduleKey]
          const moduleOn = isModuleEffectivelyOn(activeDraft, moduleKey, activeNode, hierarchy)
          const inheritingCount = countInheritingDescendants(activeNode, moduleKey)

          return (
            <div key={moduleKey} className="border-b border-slate-200 pb-5 last:border-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-medium text-slate-900">{MODULE_LABELS[moduleKey]}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.enabled === true || (config.enabled === 'inherit' && moduleOn)}
                  onClick={() => {
                    if (config.enabled === 'inherit') {
                      setModuleEnabled(moduleKey, true)
                      return
                    }
                    setModuleEnabled(moduleKey, config.enabled === true ? false : true)
                  }}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    moduleOn ? 'bg-teal' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      config.enabled === true ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {parent && (
                <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                  <input
                    type="radio"
                    name={`${nodeId}-${moduleKey}-mode`}
                    checked={config.enabled === 'inherit'}
                    onChange={() => setModuleEnabled(moduleKey, 'inherit')}
                    className="text-teal-600 focus:ring-teal-500"
                  />
                  Inherit from {parent.name}
                </label>
              )}

              {!parent && (
                <p className="mt-1 text-xs text-slate-400">Root node — settings apply directly</p>
              )}

              {childCount > 0 && inheritingCount > 0 && config.enabled !== 'inherit' && (
                <p className="mt-1 text-[10px] text-amber-700">
                  {inheritingCount} child{inheritingCount === 1 ? '' : 'ren'} inherit this module
                </p>
              )}

              {moduleOn && (
                <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                  {getHierarchyPanelServices(moduleKey).map((service) => {
                    const serviceValue = config.services[service] ?? 'inherit'
                    return (
                      <div
                        key={service}
                        className="flex flex-wrap items-center justify-between gap-2 text-sm"
                      >
                        <span className="text-slate-700">
                          {SERVICE_LABELS[service] ?? service}
                        </span>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1 text-xs text-slate-500">
                            <input
                              type="radio"
                              name={`${nodeId}-${moduleKey}-${service}`}
                              checked={serviceValue === 'inherit'}
                              onChange={() => setServiceValue(moduleKey, service, 'inherit')}
                            />
                            Inherit
                          </label>
                          <label className="flex items-center gap-1 text-xs text-slate-500">
                            <input
                              type="radio"
                              name={`${nodeId}-${moduleKey}-${service}`}
                              checked={serviceValue === true}
                              onChange={() => setServiceValue(moduleKey, service, true)}
                            />
                            On
                          </label>
                          <label className="flex items-center gap-1 text-xs text-slate-500">
                            <input
                              type="radio"
                              name={`${nodeId}-${moduleKey}-${service}`}
                              checked={serviceValue === false}
                              onChange={() => setServiceValue(moduleKey, service, false)}
                            />
                            Off
                          </label>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          className="rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-light"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white"
        >
          Cancel
        </button>
        {saved && <span className="text-sm font-medium text-teal-700">Saved ✓</span>}
      </div>
    </div>
  )
}
