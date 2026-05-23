import type { Artifact, HierarchyNode, ModuleKey, ServiceKey } from '../../store/types'

export const MODULE_LABELS: Record<ModuleKey, string> = {
  intake: 'Intake',
  scribe: 'Scribe',
  billing: 'Billing',
}

export const HIERARCHY_PORTAL_SERVICES: ServiceKey[] = ['stt', 'tts', 'personas', 'mdm']

export const SERVICE_LABELS: Record<string, string> = {
  stt: 'STT',
  tts: 'TTS',
  personas: 'Personas',
  mdm: 'MDM',
}

export const DEPTH_INDENT_PX: Record<HierarchyNode['type'], number> = {
  contractor: 0,
  site: 16,
  clinic: 32,
  doctor: 48,
}

export const TYPE_LABELS: Record<HierarchyNode['type'], string> = {
  contractor: 'Contractor',
  site: 'Site',
  clinic: 'Clinic',
  doctor: 'Doctor',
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

export function getClinics(root: HierarchyNode): HierarchyNode[] {
  const clinics: HierarchyNode[] = []

  function walk(node: HierarchyNode) {
    if (node.type === 'clinic') clinics.push(node)
    node.children.forEach(walk)
  }

  walk(root)
  return clinics
}

export function getClinicName(hierarchy: HierarchyNode, context: Artifact['context']): string {
  if (!context.clinicId) return '—'
  return findNode(hierarchy, context.clinicId)?.name ?? '—'
}

export function getContextBreadcrumb(
  hierarchy: HierarchyNode,
  context: Artifact['context'],
): string[] {
  const parts: string[] = []

  if (context.contractorId) {
    const contractor = findNode(hierarchy, context.contractorId)
    if (contractor) parts.push(contractor.name)
  }

  if (context.siteId) {
    const site = findNode(hierarchy, context.siteId)
    if (site) parts.push(site.name)
  }

  if (context.clinicId) {
    const clinic = findNode(hierarchy, context.clinicId)
    if (clinic) parts.push(clinic.name)
  }

  return parts
}

export function getSiteIdForClinic(root: HierarchyNode, clinicId: string): string | undefined {
  const clinic = findNode(root, clinicId)
  if (!clinic) return undefined
  const site = findParent(root, clinicId)
  return site?.type === 'site' ? site.id : undefined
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

export type ModuleChipVariant = 'enabled' | 'disabled' | 'inherited'

export function getModuleChipState(
  node: HierarchyNode,
  module: ModuleKey,
  root: HierarchyNode,
): { variant: ModuleChipVariant; isOverride: boolean } {
  const raw = node.modules[module].enabled
  const parent = findParent(root, node.id)

  if (raw === 'inherit') {
    return { variant: 'inherited', isOverride: false }
  }

  const resolved = resolveModuleEnabled(node, module, root)
  const parentResolved = parent ? resolveModuleEnabled(parent, module, root) : resolved
  const isOverride = parent !== null && resolved !== parentResolved

  return {
    variant: raw === true ? 'enabled' : 'disabled',
    isOverride,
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

export function getHierarchyPanelServices(module: ModuleKey): ServiceKey[] {
  return getModuleServices(module).filter((s): s is (typeof HIERARCHY_PORTAL_SERVICES)[number] =>
    HIERARCHY_PORTAL_SERVICES.includes(s as (typeof HIERARCHY_PORTAL_SERVICES)[number]),
  )
}

export function countInheritingDescendants(node: HierarchyNode, module: ModuleKey): number {
  let count = 0

  function walk(current: HierarchyNode) {
    for (const child of current.children) {
      if (child.modules[module].enabled === 'inherit') {
        count += 1
      }
      walk(child)
    }
  }

  walk(node)
  return count
}

export function collectExpandableIds(node: HierarchyNode): string[] {
  const ids: string[] = []
  if (node.children.length > 0) {
    ids.push(node.id)
    for (const child of node.children) {
      ids.push(...collectExpandableIds(child))
    }
  }
  return ids
}
