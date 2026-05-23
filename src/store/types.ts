export type Role = 'fellow' | 'clinical' | 'dev'
export type ClientRole = 'client'

export type ArtifactType =
  | 'bug_idea'
  | 'persona_request'
  | 'client_change_request'
  | 'onboarding_request'

export type ArtifactStatus =
  | 'submitted'
  | 'in_clinical'
  | 'in_dev'
  | 'in_review'
  | 'resolved'
  | 'deployed'

export type ModuleKey = 'intake' | 'scribe' | 'billing'

export type ServiceKey = 'stt' | 'tts' | 'personas' | 'mdm' | 'summarization' | 'coding'

export interface ModuleConfig {
  enabled: boolean | 'inherit'
  services: Partial<Record<ServiceKey, boolean | 'inherit'>>
}

export interface HierarchyNode {
  id: string
  type: 'contractor' | 'site' | 'clinic' | 'doctor'
  name: string
  location?: string
  children: HierarchyNode[]
  modules: Record<ModuleKey, ModuleConfig>
}

export interface TimelineEvent {
  id: string
  type: 'created' | 'status_change' | 'comment' | 'prd_attached' | 'assigned'
  actor: { name: string; role: Role | ClientRole }
  timestamp: string
  payload: Record<string, unknown>
}

export interface PRD {
  problem: string
  currentBehavior: string
  expectedBehavior: string
  acceptanceCriteria: string[]
  generatedAt: string
}

export interface Artifact {
  id: string
  type: ArtifactType
  title: string
  description: string
  status: ArtifactStatus
  submittedBy: { name: string; role: Role | ClientRole }
  assignedTo?: Role
  context: {
    contractorId?: string
    siteId?: string
    clinicId?: string
    doctorId?: string
  }
  prd?: PRD
  timeline: TimelineEvent[]
  createdAt: string
  updatedAt: string
}

export interface AppState {
  view: 'landing' | 'portal' | 'workspace'
  currentRole: Role | null
  currentUser: { name: string; role: Role } | null
  isClientLoggedIn: boolean
  artifacts: Artifact[]
  hierarchy: HierarchyNode
  drawerArtifactId: string | null
  activeWorkspaceTab: 'board' | 'focus' | 'hierarchy' | 'tools'
}
