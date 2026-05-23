import { AppProvider, useAppState } from './store/context'
import { LandingPage } from './surfaces/landing/LandingPage'
import { CustomerPortal } from './surfaces/portal/CustomerPortal'
import { WorkspaceShell } from './surfaces/workspace/WorkspaceShell'

function AppContent() {
  const { view } = useAppState()

  if (view === 'portal') {
    return <CustomerPortal />
  }

  if (view === 'workspace') {
    return <WorkspaceShell />
  }

  return <LandingPage />
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
