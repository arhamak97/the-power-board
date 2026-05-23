import { useAppDispatch, useAppState } from '../../../store/context'
import { RoleBadge } from '../../../shared/ui/RoleBadge'
import { StatusPill } from '../../../shared/ui/StatusPill'
import { TypeIcon } from '../../../shared/ui/TypeIcon'
import { formatRelative } from '../../../shared/utils/formatRelative'
import { getClinicName } from '../../../shared/utils/hierarchy'
import type { Artifact, ArtifactType } from '../../../store/types'

const TYPE_BORDER: Record<ArtifactType, string> = {
  bug_idea: 'border-l-[#1B3A5C]',
  persona_request: 'border-l-[#0D7A6B]',
  client_change_request: 'border-l-[#D97706]',
  onboarding_request: 'border-l-[#7C3AED]',
}

interface ArtifactCardProps {
  artifact: Artifact
  index?: number
}

export function ArtifactCard({ artifact, index = 0 }: ArtifactCardProps) {
  const dispatch = useAppDispatch()
  const { hierarchy } = useAppState()
  const clinicName = getClinicName(hierarchy, artifact.context)

  return (
    <button
      type="button"
      onClick={() => dispatch({ type: 'SET_DRAWER', artifactId: artifact.id })}
      className={`card-enter w-full rounded-lg border border-[#E5E7EB] border-l-[3px] bg-white p-3 text-left shadow-sm transition-shadow hover:shadow-sm ${TYPE_BORDER[artifact.type]}`}
      style={{ animationDelay: `${index * 40}ms`, opacity: 0 }}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="rounded bg-[#F7F9FB] px-1.5 py-0.5 font-mono text-xs text-[#595959]">
          {artifact.id}
        </span>
        <div className="flex items-center gap-1.5">
          <TypeIcon type={artifact.type} />
          <StatusPill status={artifact.status} />
        </div>
      </div>

      <p className="mt-2 line-clamp-2 text-sm font-medium text-[#1A1A1A]">{artifact.title}</p>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#595959]">
        <span>{artifact.submittedBy.name}</span>
        <RoleBadge role={artifact.submittedBy.role} />
        <span className="text-[#E5E7EB]">·</span>
        <span>{clinicName}</span>
        <span className="text-[#E5E7EB]">·</span>
        <span>{formatRelative(artifact.updatedAt)}</span>
      </div>
    </button>
  )
}
