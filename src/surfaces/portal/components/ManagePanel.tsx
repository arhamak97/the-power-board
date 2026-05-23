import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useAppDispatch, useAppState } from '../../../store/context'
import type { HierarchyNode, ModuleKey, ServiceKey } from '../../../store/types'
import {
  MODULE_LABELS,
  SERVICE_LABELS,
  findNode,
  findParent,
  getPortalServicesForModule,
  resolveModuleEnabled,
  resolveServiceEnabled,
} from '../utils/hierarchy'

interface ManagePanelProps {
  nodeId: string | null
  onClose: () => void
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

function isModuleOn(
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

function isServiceChecked(
  draft: DraftState,
  module: ModuleKey,
  service: ServiceKey,
  node: HierarchyNode,
  root: HierarchyNode,
): boolean {
  const value = draft[module].services[service]
  if (value === true) return true
  if (value === false) return false
  return resolveServiceEnabled(node, module, service, root)
}

export function ManagePanel({ nodeId, onClose }: ManagePanelProps) {
  const { hierarchy } = useAppState()
  const dispatch = useAppDispatch()
  const [saved, setSaved] = useState(false)
  const [draft, setDraft] = useState<DraftState | null>(null)

  const node = nodeId ? findNode(hierarchy, nodeId) : null
  const parent = node ? findParent(hierarchy, node.id) : null

  useEffect(() => {
    if (!nodeId) {
      setDraft(null)
      return
    }
    const current = findNode(hierarchy, nodeId)
    if (current) {
      setDraft(cloneDraftFromNode(current))
      setSaved(false)
    }
  }, [nodeId, hierarchy])

  if (!nodeId || !node || !draft) return null

  function setModuleEnabled(module: ModuleKey, enabled: boolean) {
    setDraft((prev) =>
      prev ? { ...prev, [module]: { ...prev[module], enabled } } : prev,
    )
    setSaved(false)
  }

  function setServiceEnabled(module: ModuleKey, service: ServiceKey, enabled: boolean) {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            [module]: {
              ...prev[module],
              services: { ...prev[module].services, [service]: enabled },
            },
          }
        : prev,
    )
    setSaved(false)
  }

  function handleSave() {
    const modules: ModuleKey[] = ['intake', 'scribe', 'billing']
    for (const moduleKey of modules) {
      if (draft![moduleKey].enabled !== node!.modules[moduleKey].enabled) {
        dispatch({
          type: 'TOGGLE_MODULE',
          nodeId: node!.id,
          module: moduleKey,
          enabled: draft![moduleKey].enabled,
        })
      }

      for (const service of getPortalServicesForModule(moduleKey)) {
        const prev = node!.modules[moduleKey].services[service] ?? 'inherit'
        const next = draft![moduleKey].services[service] ?? 'inherit'
        if (prev !== next) {
          dispatch({
            type: 'TOGGLE_SERVICE',
            nodeId: node!.id,
            module: moduleKey,
            service,
            enabled: next,
          })
        }
      }
    }
    setSaved(true)
  }

  return (
    <>
      <button
        type="button"
        aria-label="Close panel overlay"
        className="fixed inset-0 z-40 bg-slate-900/30"
        onClick={onClose}
      />

      <aside className="fixed right-0 top-0 z-50 flex h-full w-[400px] max-w-full flex-col border-l border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{node.name}</h2>
            <p className="text-sm text-slate-500">Configuration</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {(['intake', 'scribe', 'billing'] as ModuleKey[]).map((moduleKey) => {
            const config = draft[moduleKey]
            const moduleOn = isModuleOn(draft, moduleKey, node, hierarchy)
            const showInherited = config.enabled === 'inherit' && parent

            return (
              <div key={moduleKey} className="mb-6 border-b border-slate-100 pb-6 last:border-0">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">{MODULE_LABELS[moduleKey]}</p>
                    {showInherited && (
                      <p className="text-xs text-slate-400">Inherited from {parent.name}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.enabled === true}
                    onClick={() => setModuleEnabled(moduleKey, config.enabled !== true)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      config.enabled === true ? 'bg-teal' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        config.enabled === true ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {moduleOn && (
                  <div className="mt-3 space-y-2 pl-1">
                    {getPortalServicesForModule(moduleKey).map((service) => (
                      <label
                        key={service}
                        className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={isServiceChecked(draft, moduleKey, service, node, hierarchy)}
                          onChange={(e) =>
                            setServiceEnabled(moduleKey, service, e.target.checked)
                          }
                          className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                        />
                        {SERVICE_LABELS[service] ?? service}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="border-t border-slate-200 px-5 py-4">
          {saved && <p className="mb-2 text-center text-sm font-medium text-teal-700">Saved</p>}
          <button
            type="button"
            onClick={handleSave}
            className="mb-2 w-full rounded-md bg-navy py-2 text-sm font-medium text-white hover:bg-navy-light"
          >
            Save Changes
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-md border border-slate-200 py-2 text-sm font-medium text-slate-700 hover:bg-bg-secondary"
          >
            Close
          </button>
        </div>
      </aside>
    </>
  )
}
