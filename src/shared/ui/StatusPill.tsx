import type { ArtifactStatus } from '../../store/types'
import { STATUS_LABELS } from './statusLabels'

const STATUS_STYLES: Record<ArtifactStatus, string> = {
  submitted: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
  in_clinical: 'bg-blue-100 text-blue-800 border border-blue-200',
  in_dev: 'bg-purple-100 text-purple-800 border border-purple-200',
  in_review: 'bg-orange-100 text-orange-800 border border-orange-200',
  resolved: 'bg-green-100 text-green-800 border border-green-200',
  deployed: 'bg-teal-100 text-teal-800 border border-teal-200',
}

interface StatusPillProps {
  status: ArtifactStatus
  className?: string
}

export function StatusPill({ status, className = '' }: StatusPillProps) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]} ${className}`}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
