import type { ArtifactStatus, TimelineEvent } from '../../store/types'
import { STATUS_LABELS } from '../ui/statusLabels'

export function describeTimelineEvent(event: TimelineEvent): string {
  switch (event.type) {
    case 'created':
      return 'Created the artifact'
    case 'status_change': {
      const from = event.payload.from as ArtifactStatus | undefined
      const to = event.payload.to as ArtifactStatus | undefined
      if (from && to) {
        return `Moved from ${STATUS_LABELS[from]} to ${STATUS_LABELS[to]}`
      }
      return 'Updated status'
    }
    case 'comment':
      return (event.payload.comment as string) ?? 'Added a comment'
    case 'prd_attached':
      return 'Attached a PRD'
    case 'assigned':
      return 'Assignment updated'
    default:
      return 'Updated the artifact'
  }
}
