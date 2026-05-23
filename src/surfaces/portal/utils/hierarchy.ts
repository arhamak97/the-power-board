import type { HierarchyNode, ModuleKey, ServiceKey } from '../../../store/types'

export const PORTAL_SERVICE_KEYS: ServiceKey[] = ['stt', 'tts', 'personas', 'mdm']

export const MODULE_LABELS: Record<ModuleKey, string> = {
  intake: 'Intake',
  scribe: 'Scribe',
  billing: 'Billing',
}

export const SERVICE_LABELS: Record<string, string> = {
  stt: 'STT',
  tts: 'TTS',
  personas: 'Personas',
  mdm: 'MDM',
}

export function findNode(root: HierarchyNode, nodeId: string): HierarchyNode | null {
  if (root.id === nodeId) return root
  for (const child of root.children) {
    const found = findNode(child, nodeId)
    if (found) return found
  }
  return null
}

export function findParent(
  root: HierarchyNode,
  nodeId: string,
  parent: HierarchyNode | null = null,
): HierarchyNode | null {
  if (root.id === nodeId) return parent
  for (const child of root.children) {
    const found = findParent(child, nodeId, root)
    if (found) return found
  }
  return null
}

export function getSites(root: HierarchyNode): HierarchyNode[] {
  return root.children.filter((child) => child.type === 'site')
}

export function resolveModuleEnabled(
  node: HierarchyNode,
  module: ModuleKey,
  root: HierarchyNode,
): boolean {
  const config = node.modules[module]
  if (config.enabled === true) return true
  if (config.enabled === false) return false

  const parent = findParent(root, node.id)
  if (!parent) return false
  return resolveModuleEnabled(parent, module, root)
}

export function resolveServiceEnabled(
  node: HierarchyNode,
  module: ModuleKey,
  service: ServiceKey,
  root: HierarchyNode,
): boolean {
  const moduleConfig = node.modules[module]
  const serviceValue = moduleConfig.services[service]
  if (serviceValue === true) return true
  if (serviceValue === false) return false

  const parent = findParent(root, node.id)
  if (!parent) return false
  return resolveServiceEnabled(parent, module, service, root)
}

export function hasClinicOverride(clinic: HierarchyNode): boolean {
  const modulesOverridden = (['intake', 'scribe', 'billing'] as ModuleKey[]).some(
    (key) => clinic.modules[key].enabled !== 'inherit',
  )
  if (modulesOverridden) return true

  return (['intake', 'scribe', 'billing'] as ModuleKey[]).some((moduleKey) =>
    Object.values(clinic.modules[moduleKey].services).some((value) => value !== 'inherit'),
  )
}

export function countHierarchyStats(root: HierarchyNode) {
  const sites = getSites(root)
  const clinics = sites.flatMap((site) => site.children.filter((c) => c.type === 'clinic'))

  let activeModules = 0
  for (const moduleKey of ['intake', 'scribe', 'billing'] as ModuleKey[]) {
    if (sites.some((site) => resolveModuleEnabled(site, moduleKey, root))) {
      activeModules += 1
    }
  }

  return {
    sites: sites.length,
    clinics: clinics.length,
    activeModules,
  }
}

export function getModuleServices(module: ModuleKey): ServiceKey[] {
  switch (module) {
    case 'intake':
      return ['stt', 'tts', 'personas']
    case 'scribe':
      return ['stt', 'mdm', 'summarization']
    case 'billing':
      return ['coding', 'mdm']
    default:
      return []
  }
}

export function getPortalServicesForModule(module: ModuleKey): ServiceKey[] {
  return getModuleServices(module).filter((s): s is (typeof PORTAL_SERVICE_KEYS)[number] =>
    PORTAL_SERVICE_KEYS.includes(s as (typeof PORTAL_SERVICE_KEYS)[number]),
  )
}
