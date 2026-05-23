import { seedArtifacts, seedHierarchy } from '../data/seed'
import type {
  AppState,
  Artifact,
  ArtifactStatus,
  HierarchyNode,
  ModuleKey,
  PRD,
  Role,
  ServiceKey,
} from './types'

const VALID_TRANSITIONS: Record<ArtifactStatus, ArtifactStatus | null> = {
  submitted: 'in_clinical',
  in_clinical: 'in_dev',
  in_dev: 'in_review',
  in_review: 'resolved',
  resolved: 'deployed',
  deployed: null,
}

export function createInitialState(): AppState {
  return {
    view: 'landing',
    currentRole: null,
    currentUser: null,
    isClientLoggedIn: false,
    artifacts: seedArtifacts,
    hierarchy: seedHierarchy,
    drawerArtifactId: null,
    activeWorkspaceTab: 'board',
  }
}

export type AppAction =
  | { type: 'SET_VIEW'; view: AppState['view'] }
  | { type: 'SET_ROLE'; role: Role; name: string }
  | { type: 'SET_CLIENT_LOGGED_IN'; loggedIn: boolean }
  | { type: 'ADVANCE_ARTIFACT_STATUS'; artifactId: string; actor: { name: string; role: Role | 'client' } }
  | { type: 'ATTACH_PRD'; artifactId: string; prd: PRD; actor: { name: string; role: Role | 'client' } }
  | { type: 'ADD_COMMENT'; artifactId: string; comment: string; actor: { name: string; role: Role | 'client' } }
  | { type: 'ADD_ARTIFACT'; artifact: Artifact }
  | { type: 'SET_DRAWER'; artifactId: string | null }
  | { type: 'SET_WORKSPACE_TAB'; tab: AppState['activeWorkspaceTab'] }
  | { type: 'TOGGLE_MODULE'; nodeId: string; module: ModuleKey; enabled: boolean | 'inherit' }
  | {
      type: 'TOGGLE_SERVICE'
      nodeId: string
      module: ModuleKey
      service: ServiceKey
      enabled: boolean | 'inherit'
    }
  | { type: 'RESET_STATE' }

function updateHierarchyNode(
  node: HierarchyNode,
  nodeId: string,
  module: ModuleKey,
  enabled: boolean | 'inherit',
): HierarchyNode {
  if (node.id === nodeId) {
    return {
      ...node,
      modules: {
        ...node.modules,
        [module]: {
          ...node.modules[module],
          enabled,
        },
      },
    }
  }

  return {
    ...node,
    children: node.children.map((child) => updateHierarchyNode(child, nodeId, module, enabled)),
  }
}

function updateHierarchyService(
  node: HierarchyNode,
  nodeId: string,
  module: ModuleKey,
  service: ServiceKey,
  enabled: boolean | 'inherit',
): HierarchyNode {
  if (node.id === nodeId) {
    return {
      ...node,
      modules: {
        ...node.modules,
        [module]: {
          ...node.modules[module],
          services: {
            ...node.modules[module].services,
            [service]: enabled,
          },
        },
      },
    }
  }

  return {
    ...node,
    children: node.children.map((child) =>
      updateHierarchyService(child, nodeId, module, service, enabled),
    ),
  }
}

function generateEventId(): string {
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_VIEW':
      return { ...state, view: action.view }

    case 'SET_ROLE':
      return {
        ...state,
        currentRole: action.role,
        currentUser: { name: action.name, role: action.role },
      }

    case 'SET_CLIENT_LOGGED_IN':
      return { ...state, isClientLoggedIn: action.loggedIn }

    case 'ADVANCE_ARTIFACT_STATUS': {
      const now = new Date().toISOString()
      return {
        ...state,
        artifacts: state.artifacts.map((artifact) => {
          if (artifact.id !== action.artifactId) return artifact

          const nextStatus = VALID_TRANSITIONS[artifact.status]
          if (!nextStatus) return artifact

          return {
            ...artifact,
            status: nextStatus,
            updatedAt: now,
            timeline: [
              ...artifact.timeline,
              {
                id: generateEventId(),
                type: 'status_change',
                actor: action.actor,
                timestamp: now,
                payload: { from: artifact.status, to: nextStatus },
              },
            ],
          }
        }),
      }
    }

    case 'ATTACH_PRD': {
      const now = new Date().toISOString()
      return {
        ...state,
        artifacts: state.artifacts.map((artifact) => {
          if (artifact.id !== action.artifactId) return artifact

          const hadPrd = Boolean(artifact.prd)

          return {
            ...artifact,
            prd: action.prd,
            updatedAt: now,
            timeline: [
              ...artifact.timeline,
              {
                id: generateEventId(),
                type: 'prd_attached',
                actor: action.actor,
                timestamp: now,
                payload: hadPrd
                  ? { note: 'PRD updated by Clinical' }
                  : { artifactId: action.artifactId },
              },
            ],
          }
        }),
      }
    }

    case 'ADD_COMMENT': {
      const now = new Date().toISOString()
      return {
        ...state,
        artifacts: state.artifacts.map((artifact) => {
          if (artifact.id !== action.artifactId) return artifact

          return {
            ...artifact,
            updatedAt: now,
            timeline: [
              ...artifact.timeline,
              {
                id: generateEventId(),
                type: 'comment',
                actor: action.actor,
                timestamp: now,
                payload: { comment: action.comment },
              },
            ],
          }
        }),
      }
    }

    case 'ADD_ARTIFACT':
      return {
        ...state,
        artifacts: [...state.artifacts, action.artifact],
      }

    case 'SET_DRAWER':
      return { ...state, drawerArtifactId: action.artifactId }

    case 'SET_WORKSPACE_TAB':
      return { ...state, activeWorkspaceTab: action.tab }

    case 'TOGGLE_MODULE':
      return {
        ...state,
        hierarchy: updateHierarchyNode(state.hierarchy, action.nodeId, action.module, action.enabled),
      }

    case 'TOGGLE_SERVICE':
      return {
        ...state,
        hierarchy: updateHierarchyService(
          state.hierarchy,
          action.nodeId,
          action.module,
          action.service,
          action.enabled,
        ),
      }

    case 'RESET_STATE':
      return createInitialState()

    default:
      return state
  }
}
