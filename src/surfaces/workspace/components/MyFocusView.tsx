import { useMemo } from 'react'
import { Target } from 'lucide-react'
import { useAppState } from '../../../store/context'
import { ROLE_LABELS } from '../../../shared/ui/statusLabels'
import type { Artifact, Role } from '../../../store/types'
import { ArtifactCard } from './ArtifactCard'

interface FocusSection {
  title: string
  items: Artifact[]
  sort?: (a: Artifact, b: Artifact) => number
}

function sectionsForRole(role: Role, artifacts: Artifact[]): FocusSection[] {
  switch (role) {
    case 'fellow':
      return [
        {
          title: 'Needs Your Sign-off',
          items: artifacts.filter(
            (a) => a.submittedBy.role === 'fellow' && a.status === 'in_review',
          ),
        },
        {
          title: 'Your Submissions',
          items: artifacts.filter(
            (a) => a.submittedBy.role === 'fellow' && a.status !== 'in_review',
          ),
          sort: (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        },
      ]
    case 'clinical':
      return [
        {
          title: 'Awaiting Your Review',
          items: artifacts.filter((a) => a.status === 'submitted'),
          sort: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        },
        {
          title: 'In Your Hands',
          items: artifacts.filter((a) => a.status === 'in_clinical'),
        },
      ]
    case 'dev':
      return [
        {
          title: 'In Progress',
          items: artifacts.filter((a) => a.status === 'in_dev'),
        },
        {
          title: 'Ready to Deploy',
          items: artifacts.filter((a) => a.status === 'resolved'),
        },
      ]
    default:
      return []
  }
}

export function MyFocusView() {
  const { artifacts, currentRole } = useAppState()

  const sections = useMemo(() => {
    if (!currentRole) return []
    return sectionsForRole(currentRole, artifacts).map((section) => ({
      ...section,
      items: section.sort ? [...section.items].sort(section.sort) : section.items,
    }))
  }, [artifacts, currentRole])

  const totalItems = sections.reduce((sum, s) => sum + s.items.length, 0)
  const roleLabel = currentRole ? ROLE_LABELS[currentRole] : 'Team'

  return (
    <div className="flex h-full flex-col">
      <h1 className="mb-4 text-xl font-semibold text-slate-900">Your Focus — {roleLabel}</h1>

      {totalItems === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white p-12 text-center">
          <Target className="h-10 w-10 text-slate-300" />
          <p className="mt-4 text-sm text-slate-500">Nothing needs your attention right now.</p>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-2xl space-y-8">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#595959]">
                {section.title}
              </h2>
              {section.items.length === 0 ? (
                <p className="text-xs italic text-[#9CA3AF]">Nothing here yet.</p>
              ) : (
                <ul className="space-y-3">
                  {section.items.map((artifact, index) => (
                    <li key={artifact.id}>
                      <ArtifactCard artifact={artifact} index={index} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
