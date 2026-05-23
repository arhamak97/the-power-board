import { useMemo, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { useAppDispatch, useAppState } from '../../../store/context'
import { StatusPill } from '../../../shared/ui/StatusPill'
import { formatRelative } from '../../../shared/utils/formatRelative'
import { createClientChangeRequest } from '../utils/artifacts'
import { getSites } from '../utils/hierarchy'

export function MyRequests() {
  const { artifacts, hierarchy } = useAppState()
  const dispatch = useAppDispatch()
  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [siteId, setSiteId] = useState('')

  const clientRequests = useMemo(
    () =>
      artifacts
        .filter((a) => a.type === 'client_change_request' && a.submittedBy.role === 'client')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [artifacts],
  )

  const sites = getSites(hierarchy)

  function openModal() {
    setTitle('')
    setDescription('')
    setSiteId(sites[0]?.id ?? '')
    setModalOpen(true)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !siteId) return

    const artifact = createClientChangeRequest(artifacts, {
      title: title.trim(),
      description: description.trim() || 'No description provided.',
      context: {
        contractorId: hierarchy.id,
        siteId,
      },
    })

    dispatch({ type: 'ADD_ARTIFACT', artifact })
    setModalOpen(false)
  }

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">My Requests</h2>
        <button
          type="button"
          onClick={openModal}
          className="rounded-md border border-navy px-3 py-1.5 text-sm font-medium text-navy hover:bg-bg-secondary"
        >
          + Request a Change
        </button>
      </div>

      {clientRequests.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500">
          No requests yet. Use the button above to submit one.
        </p>
      ) : (
        <ul className="space-y-2">
          {clientRequests.map((request) => (
            <li
              key={request.id}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm"
            >
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
                {request.id}
              </span>
              <span className="min-w-0 flex-1 text-sm font-medium text-slate-900">
                {request.title}
              </span>
              <StatusPill status={request.status} />
              <span className="text-xs text-slate-500">
                {formatRelative(request.createdAt)}
              </span>
              <button
                type="button"
                onClick={() => dispatch({ type: 'SET_DRAWER', artifactId: request.id })}
                className="text-sm font-medium text-navy hover:text-navy-light"
              >
                View Details
              </button>
            </li>
          ))}
        </ul>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/40"
            aria-label="Close modal"
            onClick={() => setModalOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-modal-title"
            className="relative z-10 w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 id="request-modal-title" className="text-lg font-semibold text-slate-900">
                Request a Change
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="request-title" className="mb-1 block text-sm font-medium text-slate-700">
                  Title
                </label>
                <input
                  id="request-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label
                  htmlFor="request-description"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="request-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label htmlFor="request-site" className="mb-1 block text-sm font-medium text-slate-700">
                  Which site?
                </label>
                <select
                  id="request-site"
                  required
                  value={siteId}
                  onChange={(e) => setSiteId(e.target.value)}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  {sites.map((site) => (
                    <option key={site.id} value={site.id}>
                      {site.name}
                    </option>
                  ))}
                </select>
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
      )}
    </section>
  )
}
