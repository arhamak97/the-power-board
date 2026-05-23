import type { ArtifactStatus, ArtifactType } from '../../store/types'

export const STATUS_LABELS: Record<ArtifactStatus, string> = {
  submitted: 'Submitted',
  in_clinical: 'In Clinical',
  in_dev: 'In Dev',
  in_review: 'In Review',
  resolved: 'Resolved',
  deployed: 'Deployed',
}

export const TYPE_LABELS: Record<ArtifactType, string> = {
  bug_idea: 'Bug / Idea',
  persona_request: 'Persona Request',
  client_change_request: 'Client Change Request',
  onboarding_request: 'Onboarding',
}

export const ROLE_LABELS: Record<string, string> = {
  fellow: 'Fellow',
  clinical: 'Clinical',
  dev: 'Dev',
  client: 'Client',
}
