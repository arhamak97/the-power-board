import type { ClientRole, Role } from '../../store/types'
import { ROLE_LABELS } from './statusLabels'

const ROLE_STYLES: Record<Role | ClientRole, string> = {
  fellow: 'bg-slate-100 text-slate-700 border border-slate-200',
  clinical: 'bg-blue-100 text-blue-700 border border-blue-200',
  dev: 'bg-purple-100 text-purple-700 border border-purple-200',
  client: 'bg-teal-100 text-teal-700 border border-teal-200',
}

interface RoleBadgeProps {
  role: Role | ClientRole
  className?: string
}

export function RoleBadge({ role, className = '' }: RoleBadgeProps) {
  return (
    <span
      className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${ROLE_STYLES[role]} ${className}`}
    >
      {ROLE_LABELS[role]}
    </span>
  )
}
