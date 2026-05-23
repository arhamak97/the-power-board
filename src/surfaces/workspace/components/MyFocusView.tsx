import { useMemo } from 'react'
import { Target } from 'lucide-react'
import { useAppState } from '../../../store/context'
import { ROLE_LABELS } from '../../../shared/ui/statusLabels'
import { ArtifactCard } from './ArtifactCard'

export function MyFocusView() {
  const { artifacts, currentRole } = useAppState()

  const focused = useMemo(() => {
    if (!currentRole) return []
    return artifacts.filter(
      (artifact) =>
        artifact.assignedTo === currentRole ||
        (artifact.submittedBy.role === currentRole && artifact.status === 'in_review'),
    )
  }, [artifacts, currentRole])

  const roleLabel = currentRole ? ROLE_LABELS[currentRole] : 'Team'

  return (
    <div className="flex h-full flex-col">
      <h1 className="mb-4 text-xl font-semibold text-slate-900">Your Focus — {roleLabel}</h1>

      {focused.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white p-12 text-center">
          <Target className="h-10 w-10 text-slate-300" />
          <p className="mt-4 text-sm text-slate-500">Nothing needs your attention right now.</p>
        </div>
      ) : (
        <ul className="mx-auto w-full max-w-2xl space-y-3">
          {focused.map((artifact) => (
            <li key={artifact.id}>
              <ArtifactCard artifact={artifact} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
