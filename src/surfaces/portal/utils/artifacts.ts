import type { Artifact, ArtifactStatus } from '../../../store/types'

export const STATUS_LABELS: Record<ArtifactStatus, string> = {
  submitted: 'Submitted',
  in_clinical: 'In Clinical',
  in_dev: 'In Dev',
  in_review: 'In Review',
  resolved: 'Resolved',
  deployed: 'Deployed',
}

export const STATUS_STYLES: Record<ArtifactStatus, string> = {
  submitted: 'bg-slate-100 text-slate-700',
  in_clinical: 'bg-purple-100 text-purple-800',
  in_dev: 'bg-amber-100 text-amber-800',
  in_review: 'bg-orange-100 text-orange-800',
  resolved: 'bg-emerald-100 text-emerald-800',
  deployed: 'bg-teal-100 text-teal-800',
}

export function generateNextArtifactId(artifacts: Artifact[]): string {
  const numbers = artifacts
    .map((artifact) => {
      const match = /^PB-(\d+)$/i.exec(artifact.id)
      return match ? parseInt(match[1], 10) : 0
    })
    .filter((n) => n > 0)

  const next = numbers.length > 0 ? Math.max(...numbers) + 1 : 1
  return `PB-${String(next).padStart(3, '0')}`
}

export function formatArtifactDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function createClientChangeRequest(
  artifacts: Artifact[],
  params: {
    title: string
    description: string
    context: Artifact['context']
  },
): Artifact {
  const now = new Date().toISOString()
  const id = generateNextArtifactId(artifacts)

  return {
    id,
    type: 'client_change_request',
    title: params.title,
    description: params.description,
    status: 'submitted',
    submittedBy: { name: 'Taylor Morgan', role: 'client' },
    context: params.context,
    timeline: [
      {
        id: `evt-${id.toLowerCase()}-1`,
        type: 'created',
        actor: { name: 'Taylor Morgan', role: 'client' },
        timestamp: now,
        payload: { status: 'submitted' },
      },
    ],
    createdAt: now,
    updatedAt: now,
  }
}
