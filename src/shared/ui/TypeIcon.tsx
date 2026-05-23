import { Bug, Building2, UserCircle, UserPlus } from 'lucide-react'
import type { ArtifactType } from '../../store/types'
import { TYPE_LABELS } from './statusLabels'

const TYPE_CONFIG: Record<
  ArtifactType,
  { icon: typeof Bug; iconClass: string; label: string }
> = {
  bug_idea: { icon: Bug, iconClass: 'text-amber-600', label: TYPE_LABELS.bug_idea },
  persona_request: {
    icon: UserCircle,
    iconClass: 'text-blue-600',
    label: TYPE_LABELS.persona_request,
  },
  client_change_request: {
    icon: Building2,
    iconClass: 'text-teal-600',
    label: TYPE_LABELS.client_change_request,
  },
  onboarding_request: {
    icon: UserPlus,
    iconClass: 'text-[#7C3AED]',
    label: TYPE_LABELS.onboarding_request,
  },
}

interface TypeIconProps {
  type: ArtifactType
  showLabel?: boolean
  className?: string
}

export function TypeIcon({ type, showLabel = false, className = '' }: TypeIconProps) {
  const { icon: Icon, iconClass, label } = TYPE_CONFIG[type]

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} aria-hidden />
      {showLabel && <span className="text-xs text-slate-600">{label}</span>}
    </span>
  )
}
