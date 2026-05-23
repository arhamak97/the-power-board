import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { useAppDispatch, useAppState } from '../store/context'
import type { ArtifactType, Role } from '../store/types'
import { createSubmittedArtifact } from './utils/artifacts'
import { getClinics, getSiteIdForClinic } from './utils/hierarchy'

interface SubmitArtifactModalProps {
  isOpen: boolean
  onClose: () => void
}

const TYPE_OPTIONS: { type: ArtifactType; label: string }[] = [
  { type: 'bug_idea', label: 'Bug / Idea' },
  { type: 'persona_request', label: 'Persona Request' },
]

function defaultTypeForRole(role: Role | null): ArtifactType {
  if (role === 'clinical') return 'persona_request'
  return 'bug_idea'
}

export function SubmitArtifactModal({ isOpen, onClose }: SubmitArtifactModalProps) {
  const { artifacts, hierarchy, currentUser, currentRole } = useAppState()
  const dispatch = useAppDispatch()

  const [type, setType] = useState<ArtifactType>('bug_idea')
  const [clinicId, setClinicId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    if (isOpen) {
      setType(defaultTypeForRole(currentRole))
      const allClinics = getClinics(hierarchy)
      setClinicId(allClinics[0]?.id ?? '')
      setTitle('')
      setDescription('')
    }
  }, [isOpen, currentRole, hierarchy])

  if (!isOpen || !currentUser) return null

  const clinicOptions = getClinics(hierarchy)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !description.trim() || !clinicId) return

    const siteId = getSiteIdForClinic(hierarchy, clinicId)
    const artifact = createSubmittedArtifact({
      artifacts,
      type,
      title: title.trim(),
      description: description.trim(),
      submittedBy: { name: currentUser!.name, role: currentUser!.role },
      context: {
        contractorId: hierarchy.id,
        siteId,
        clinicId,
      },
    })

    dispatch({ type: 'ADD_ARTIFACT', artifact })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/40"
        aria-label="Close modal"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="submit-artifact-title"
        className="relative z-10 w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="submit-artifact-title" className="text-lg font-semibold text-slate-900">
            Submit New Item
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="mb-2 block text-sm font-medium text-slate-700">Type</span>
            <div className="flex gap-2">
              {TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => setType(opt.type)}
                  className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                    type === opt.type
                      ? 'border-teal-600 bg-teal-50 text-teal-800'
                      : 'border-slate-200 text-slate-600 hover:bg-bg-secondary'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="submit-clinic" className="mb-1 block text-sm font-medium text-slate-700">
              Clinic context
            </label>
            <select
              id="submit-clinic"
              required
              value={clinicId}
              onChange={(e) => setClinicId(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            >
              {clinicOptions.map((clinic) => (
                <option key={clinic.id} value={clinic.id}>
                  {clinic.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="submit-title" className="mb-1 block text-sm font-medium text-slate-700">
              Title
            </label>
            <input
              id="submit-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div>
            <label
              htmlFor="submit-description"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="submit-description"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-navy py-2 text-sm font-medium text-white hover:bg-navy-light"
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  )
}
