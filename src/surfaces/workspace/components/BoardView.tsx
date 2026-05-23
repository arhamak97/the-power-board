import { useMemo, useState } from 'react'
import { useAppState } from '../../../store/context'
import type { Artifact } from '../../../store/types'
import { SubmitArtifactModal } from '../../../shared/SubmitArtifactModal'
import { ArtifactCard } from './ArtifactCard'

type BoardColumn = {
  id: string
  title: string
  accentClass: string
  match: (artifact: Artifact) => boolean
}

const COLUMNS: BoardColumn[] = [
  {
    id: 'submitted',
    title: 'New Requests',
    accentClass: 'bg-yellow-400',
    match: (a) => a.status === 'submitted',
  },
  {
    id: 'in_clinical',
    title: 'In Clinical',
    accentClass: 'bg-blue-500',
    match: (a) => a.status === 'in_clinical',
  },
  {
    id: 'in_dev',
    title: 'In Dev',
    accentClass: 'bg-purple-500',
    match: (a) => a.status === 'in_dev',
  },
  {
    id: 'in_review',
    title: 'In Review',
    accentClass: 'bg-orange-500',
    match: (a) => a.status === 'in_review',
  },
  {
    id: 'resolved_deployed',
    title: 'Resolved / Deployed',
    accentClass: 'bg-green-500',
    match: (a) => a.status === 'resolved' || a.status === 'deployed',
  },
]

export function BoardView() {
  const { artifacts } = useAppState()
  const [submitOpen, setSubmitOpen] = useState(false)

  const columns = useMemo(
    () =>
      COLUMNS.map((col) => ({
        ...col,
        items: artifacts.filter(col.match),
      })),
    [artifacts],
  )

  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Board</h1>
        <button
          type="button"
          onClick={() => setSubmitOpen(true)}
          className="rounded-md bg-navy px-3 py-1.5 text-sm font-medium text-white hover:bg-navy-light"
        >
          + New
        </button>
      </div>

      <div className="flex min-h-0 flex-1 gap-4 overflow-x-auto overflow-y-hidden pb-2">
        {columns.map((column) => (
          <div
            key={column.id}
            className="flex w-72 shrink-0 flex-col rounded-lg border border-[#E5E7EB] bg-[#F7F9FB]"
          >
            <div className="border-b border-slate-200 bg-white px-3 py-2.5">
              <div className={`mb-2 h-0.5 w-full rounded-full ${column.accentClass}`} />
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-800">{column.title}</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  {column.items.length}
                </span>
              </div>
            </div>

            <div className="flex min-h-[120px] flex-1 flex-col gap-2 overflow-y-auto p-2">
              {column.items.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">No items</p>
              ) : (
                column.items.map((artifact, index) => (
                  <ArtifactCard key={artifact.id} artifact={artifact} index={index} />
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      <SubmitArtifactModal isOpen={submitOpen} onClose={() => setSubmitOpen(false)} />
    </div>
  )
}
