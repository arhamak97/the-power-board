import type { Artifact, ArtifactType, Role } from '../../store/types'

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

export function createSubmittedArtifact(params: {
  artifacts: Artifact[]
  type: ArtifactType
  title: string
  description: string
  context: Artifact['context']
  submittedBy: { name: string; role: Role }
}): Artifact {
  const now = new Date().toISOString()
  const id = generateNextArtifactId(params.artifacts)

  return {
    id,
    type: params.type,
    title: params.title,
    description: params.description,
    status: 'submitted',
    submittedBy: params.submittedBy,
    context: params.context,
    timeline: [
      {
        id: `evt-${id.toLowerCase()}-1`,
        type: 'created',
        actor: params.submittedBy,
        timestamp: now,
        payload: { status: 'submitted' },
      },
    ],
    createdAt: now,
    updatedAt: now,
  }
}
