import { useEffect, useState, type FormEvent } from 'react'
import { Loader2, X } from 'lucide-react'
import { pb001DemoPrd } from '../data/seed'
import { useAppDispatch, useAppState } from '../store/context'
import type { PRD } from '../store/types'
import { RoleBadge } from './ui/RoleBadge'
import { StatusPill } from './ui/StatusPill'
import { TypeIcon } from './ui/TypeIcon'
import { formatRelative } from './utils/formatRelative'
import { getContextBreadcrumb } from './utils/hierarchy'
import { describeTimelineEvent } from './utils/timeline'
import { getTransitionAction } from './utils/transitions'

const CANNED_PRDS: Record<string, PRD> = {
  'PB-001': pb001DemoPrd,
}

const PRD_TEXTAREA_CLASS =
  'w-full resize-none rounded-[6px] border border-[#E5E7EB] p-2 text-sm font-sans transition-colors focus:border-[#1B3A5C] focus:outline-none'

interface PrdBlockProps {
  prd: PRD
  visible: boolean
  canEdit: boolean
  isEditing: boolean
  editedPRD: PRD
  onEdit: () => void
  onCancel: () => void
  onSave: () => void
  onChange: (prd: PRD) => void
}

function PrdBlock({
  prd,
  visible,
  canEdit,
  isEditing,
  editedPRD,
  onEdit,
  onCancel,
  onSave,
  onChange,
}: PrdBlockProps) {
  const display = isEditing ? editedPRD : prd

  return (
    <section
      className={`space-y-4 transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'}`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">PRD</h3>
        {canEdit && !isEditing && (
          <button
            type="button"
            onClick={onEdit}
            className="text-xs font-medium text-navy hover:text-navy-light"
          >
            Edit PRD
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-3 text-sm text-slate-700">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-900">
              Problem
            </p>
            <textarea
              rows={4}
              value={editedPRD.problem}
              onChange={(e) => onChange({ ...editedPRD, problem: e.target.value })}
              className={`mt-1 ${PRD_TEXTAREA_CLASS}`}
            />
          </div>
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-900">
              Current Behavior
            </p>
            <textarea
              rows={3}
              value={editedPRD.currentBehavior}
              onChange={(e) => onChange({ ...editedPRD, currentBehavior: e.target.value })}
              className={`mt-1 ${PRD_TEXTAREA_CLASS}`}
            />
          </div>
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-900">
              Expected Behavior
            </p>
            <textarea
              rows={3}
              value={editedPRD.expectedBehavior}
              onChange={(e) => onChange({ ...editedPRD, expectedBehavior: e.target.value })}
              className={`mt-1 ${PRD_TEXTAREA_CLASS}`}
            />
          </div>
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-900">
              Acceptance Criteria
            </p>
            <textarea
              rows={5}
              value={editedPRD.acceptanceCriteria.join('\n')}
              onChange={(e) =>
                onChange({
                  ...editedPRD,
                  acceptanceCriteria: e.target.value.split('\n').filter(Boolean),
                })
              }
              className={`mt-1 ${PRD_TEXTAREA_CLASS}`}
            />
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onSave}
              className="rounded-[6px] bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-light"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="rounded-[6px] border border-[#E5E7EB] px-4 py-2 text-sm font-medium text-slate-700 hover:bg-bg-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-sm text-slate-700">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-900">
              Problem
            </p>
            <p className="mt-1">{display.problem}</p>
          </div>
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-900">
              Current Behavior
            </p>
            <p className="mt-1">{display.currentBehavior}</p>
          </div>
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-900">
              Expected Behavior
            </p>
            <p className="mt-1">{display.expectedBehavior}</p>
          </div>
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-900">
              Acceptance Criteria
            </p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {display.acceptanceCriteria.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  )
}

export function ArtifactDetailDrawer() {
  const { drawerArtifactId, artifacts, hierarchy, currentRole, currentUser, isClientLoggedIn } =
    useAppState()
  const dispatch = useAppDispatch()

  const artifact = artifacts.find((a) => a.id === drawerArtifactId) ?? null
  const [comment, setComment] = useState('')
  const [generatingPrd, setGeneratingPrd] = useState(false)
  const [prdRevealed, setPrdRevealed] = useState(false)
  const [isEditingPRD, setIsEditingPRD] = useState(false)
  const [editedPRD, setEditedPRD] = useState<PRD | null>(null)

  const isOpen = Boolean(drawerArtifactId && artifact)

  useEffect(() => {
    setComment('')
    setGeneratingPrd(false)
    setPrdRevealed(false)
    setIsEditingPRD(false)
    setEditedPRD(null)
  }, [drawerArtifactId])

  useEffect(() => {
    if (artifact?.prd) {
      setPrdRevealed(true)
      setEditedPRD(artifact.prd)
    }
  }, [artifact?.prd, drawerArtifactId])

  if (!isOpen || !artifact) return null

  const activeArtifact = artifact
  const breadcrumb = getContextBreadcrumb(hierarchy, activeArtifact.context)
  const transition = getTransitionAction(activeArtifact, currentRole, { isClientLoggedIn })

  const hasCannedPrd = Boolean(CANNED_PRDS[activeArtifact.id])
  const showGeneratePrd =
    !activeArtifact.prd &&
    currentRole === 'clinical' &&
    activeArtifact.status === 'submitted' &&
    !generatingPrd &&
    hasCannedPrd

  const canEditPRD =
    currentRole === 'clinical' && activeArtifact.status === 'in_clinical' && Boolean(activeArtifact.prd)

  const showClinicalInClinicalActions = canEditPRD && currentUser && !generatingPrd

  function handleClose() {
    dispatch({ type: 'SET_DRAWER', artifactId: null })
  }

  function handleAdvance() {
    if (!currentUser || !transition) return
    dispatch({
      type: 'ADVANCE_ARTIFACT_STATUS',
      artifactId: activeArtifact.id,
      actor: { name: currentUser.name, role: currentUser.role },
    })
  }

  function handleGeneratePrd() {
    const artifactId = activeArtifact.id
    const canned = CANNED_PRDS[artifactId]
    if (!canned || !currentUser) return

    setGeneratingPrd(true)
    window.setTimeout(() => {
      dispatch({
        type: 'ATTACH_PRD',
        artifactId,
        prd: canned,
        actor: { name: currentUser.name, role: currentUser.role },
      })
      dispatch({
        type: 'ADVANCE_ARTIFACT_STATUS',
        artifactId,
        actor: { name: currentUser.name, role: currentUser.role },
      })
      setGeneratingPrd(false)
      setPrdRevealed(true)
    }, 2500)
  }

  function handleSavePRD() {
    if (!editedPRD || !currentUser) return
    dispatch({
      type: 'ATTACH_PRD',
      artifactId: activeArtifact.id,
      prd: editedPRD,
      actor: { name: currentUser.name, role: currentUser.role },
    })
    setIsEditingPRD(false)
  }

  function handleCancelEditPRD() {
    if (activeArtifact.prd) {
      setEditedPRD(activeArtifact.prd)
    }
    setIsEditingPRD(false)
  }

  function handleApproveAndSendToDev() {
    if (!currentUser) return
    if (isEditingPRD && editedPRD) {
      dispatch({
        type: 'ATTACH_PRD',
        artifactId: activeArtifact.id,
        prd: editedPRD,
        actor: { name: currentUser.name, role: currentUser.role },
      })
      setIsEditingPRD(false)
    }
    dispatch({
      type: 'ADVANCE_ARTIFACT_STATUS',
      artifactId: activeArtifact.id,
      actor: { name: currentUser.name, role: currentUser.role },
    })
  }

  function handleComment(e: FormEvent) {
    e.preventDefault()
    if (!comment.trim() || !currentUser) return
    dispatch({
      type: 'ADD_COMMENT',
      artifactId: activeArtifact.id,
      comment: comment.trim(),
      actor: { name: currentUser.name, role: currentUser.role },
    })
    setComment('')
  }

  function handleStatusBarPrimary() {
    if (showGeneratePrd || (transition?.label === 'Review & Generate PRD' && hasCannedPrd)) {
      handleGeneratePrd()
      return
    }
    handleAdvance()
  }

  const sortedTimeline = [...activeArtifact.timeline].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  )

  const showStatusBarPrimary =
    currentUser &&
    (showGeneratePrd ||
      (transition && !(showClinicalInClinicalActions && transition.label === 'Approve & Send to Dev')))

  const primaryLabel =
    showGeneratePrd || (transition?.label === 'Review & Generate PRD' && hasCannedPrd)
      ? 'Review & Generate PRD'
      : transition?.label

  return (
    <>
      <button
        type="button"
        className="backdrop-enter fixed inset-0 z-[80] bg-slate-900/40"
        aria-label="Close drawer"
        onClick={handleClose}
      />

      <aside
        className="drawer-enter fixed right-0 top-0 z-[85] flex h-full w-[480px] max-w-full flex-col border-l border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <div className="flex-1 overflow-y-auto">
          <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
                  {artifact.id}
                </span>
                <TypeIcon type={artifact.type} showLabel />
              </div>
              <StatusPill status={artifact.status} />
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
              title="Close drawer"
              aria-label="Close drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-6 px-5 py-4">
            {breadcrumb.length > 0 && (
              <div className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600">
                {breadcrumb.join(' → ')}
              </div>
            )}

            <section>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">Description</h3>
              <p className="text-sm leading-relaxed text-slate-700">{artifact.description}</p>
            </section>

            {artifact.prd && editedPRD && (
              <PrdBlock
                prd={artifact.prd}
                visible={prdRevealed || Boolean(artifact.prd)}
                canEdit={canEditPRD}
                isEditing={isEditingPRD}
                editedPRD={editedPRD}
                onEdit={() => setIsEditingPRD(true)}
                onCancel={handleCancelEditPRD}
                onSave={handleSavePRD}
                onChange={setEditedPRD}
              />
            )}

            {generatingPrd && (
              <div className="flex items-center gap-2 text-sm text-blue-700">
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing system context...
              </div>
            )}

            {showGeneratePrd && (
              <button
                type="button"
                onClick={handleGeneratePrd}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Generate PRD
              </button>
            )}

            <section>
              <h3 className="mb-3 text-sm font-semibold text-slate-900">Timeline</h3>
              <ul className="space-y-0">
                {sortedTimeline.map((event, index) => (
                  <li key={event.id}>
                    {index > 0 && <div className="my-2 border-t border-slate-100" />}
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <RoleBadge role={event.actor.role} />
                      <span className="font-medium text-slate-800">{event.actor.name}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{describeTimelineEvent(event)}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{formatRelative(event.timestamp)}</p>
                  </li>
                ))}
              </ul>
            </section>

            {currentUser && (
              <form onSubmit={handleComment} className="space-y-2">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment..."
                  rows={3}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <button
                  type="submit"
                  disabled={!comment.trim()}
                  className="rounded-md bg-slate-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  Post
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200 bg-white px-5 py-4">
          {showClinicalInClinicalActions ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsEditingPRD(true)}
                className="rounded-md border border-[#E5E7EB] px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-bg-secondary"
              >
                Edit PRD
              </button>
              <button
                type="button"
                onClick={handleApproveAndSendToDev}
                className="flex-1 rounded-md bg-navy py-2.5 text-sm font-medium text-white hover:bg-navy-light"
              >
                Approve & Send to Dev →
              </button>
            </div>
          ) : showStatusBarPrimary ? (
            <button
              type="button"
              onClick={handleStatusBarPrimary}
              disabled={generatingPrd}
              className="w-full rounded-md bg-navy py-2.5 text-sm font-medium text-white hover:bg-navy-light disabled:opacity-60"
            >
              {generatingPrd ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating PRD…
                </span>
              ) : (
                primaryLabel
              )}
            </button>
          ) : (
            <p className="text-center text-sm text-slate-400">
              No action required from your role right now.
            </p>
          )}
        </div>
      </aside>
    </>
  )
}
