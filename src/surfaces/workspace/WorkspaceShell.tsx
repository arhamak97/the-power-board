import { useState } from 'react'
import { ArtifactDetailDrawer } from '../../shared/ArtifactDetailDrawer'
import { AuthModal } from '../../shared/AuthModal'
import { useAppState } from '../../store/context'
import { BoardView } from './components/BoardView'
import { HierarchyView } from './components/HierarchyView'
import { LeftRail } from './components/LeftRail'
import { MyFocusView } from './components/MyFocusView'
import { TopBar } from './components/TopBar'
import { ToolsView } from './components/ToolsView'

export function WorkspaceShell() {
  const { activeWorkspaceTab, currentRole } = useAppState()
  const [authOpen, setAuthOpen] = useState(false)

  if (!currentRole) {
    return (
      <>
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg-secondary px-6">
          <p className="text-sm text-slate-600">Sign in with your team role to access the workspace.</p>
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-light"
          >
            Team Login
          </button>
        </div>
        <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      </>
    )
  }

  let tabContent
  switch (activeWorkspaceTab) {
    case 'focus':
      tabContent = <MyFocusView />
      break
    case 'hierarchy':
      tabContent = <HierarchyView />
      break
    case 'tools':
      tabContent = <ToolsView />
      break
    case 'board':
    default:
      tabContent = <BoardView />
      break
  }

  return (
    <>
      <div className="flex h-screen flex-col overflow-hidden bg-white">
        <TopBar />
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <LeftRail />
          <main className="min-h-0 flex-1 overflow-hidden bg-bg-secondary p-6">
            <div key={activeWorkspaceTab} className="tab-content-enter h-full">
              {tabContent}
            </div>
          </main>
        </div>
      </div>
      <ArtifactDetailDrawer />
    </>
  )
}
