import { ArtifactDetailDrawer } from '../../shared/ArtifactDetailDrawer'
import { useAppState } from '../../store/context'
import { PortalLogin } from './PortalLogin'
import { AccountSummaryBar } from './components/AccountSummaryBar'
import { CostCard } from './components/CostCard'
import { MyRequests } from './components/MyRequests'
import { PortalHeader } from './components/PortalHeader'
import { SiteList } from './components/SiteList'
import { UsageCard } from './components/UsageCard'

export function CustomerPortal() {
  const { isClientLoggedIn } = useAppState()

  if (!isClientLoggedIn) {
    return <PortalLogin />
  }

  return (
    <>
      <div className="mx-auto min-h-screen max-w-[1100px] px-6 py-8">
        <PortalHeader />
        <div className="mt-6">
          <AccountSummaryBar />
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <UsageCard />
          <CostCard />
        </div>
        <div className="mt-10">
          <SiteList />
        </div>
        <div className="mt-10 pb-12">
          <MyRequests />
        </div>
      </div>
      <ArtifactDetailDrawer />
    </>
  )
}
