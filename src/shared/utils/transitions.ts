import type { Artifact, ArtifactStatus, Role } from '../../store/types'

const NEXT_STATUS: Record<ArtifactStatus, ArtifactStatus | null> = {
  submitted: 'in_clinical',
  in_clinical: 'in_dev',
  in_dev: 'in_review',
  in_review: 'resolved',
  resolved: 'deployed',
  deployed: null,
}

export interface TransitionAction {
  label: string
}

export function getTransitionAction(
  artifact: Artifact,
  currentRole: Role | null,
  options?: { isClientLoggedIn?: boolean },
): TransitionAction | null {
  if (!currentRole || !NEXT_STATUS[artifact.status]) return null

  switch (artifact.status) {
    case 'submitted':
      if (currentRole === 'clinical') return { label: 'Review & Generate PRD' }
      return null
    case 'in_clinical':
      if (currentRole === 'clinical') return { label: 'Approve & Send to Dev' }
      return null
    case 'in_dev':
      if (currentRole === 'dev') return { label: 'Mark Ready for Review' }
      return null
    case 'in_review':
      if (artifact.type === 'bug_idea' && currentRole === 'fellow') {
        return { label: 'Mark Resolved' }
      }
      if (artifact.type === 'persona_request' && currentRole === 'clinical') {
        return { label: 'Mark Resolved' }
      }
      if (artifact.type === 'onboarding_request' && currentRole === 'clinical') {
        return { label: 'Mark Resolved' }
      }
      if (artifact.type === 'client_change_request' && options?.isClientLoggedIn) {
        return { label: 'Mark Resolved' }
      }
      return null
    case 'resolved':
      if (currentRole === 'dev') return { label: 'Deploy' }
      return null
    default:
      return null
  }
}
