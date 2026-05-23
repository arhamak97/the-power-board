import { useState } from 'react'
import { Search } from 'lucide-react'
import { AuthModal } from '../../../shared/AuthModal'
import { useAppState } from '../../../store/context'
import { ROLE_LABELS } from '../../../shared/ui/statusLabels'

function BhaiLogoMark() {
  return (
    <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="11" y="4" width="6" height="20" rx="1.5" fill="white" />
      <rect x="4" y="11" width="20" height="6" rx="1.5" fill="white" />
    </svg>
  )
}

export function TopBar() {
  const { currentRole, currentUser } = useAppState()
  const [authOpen, setAuthOpen] = useState(false)

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-6 bg-navy px-4 text-white">
        <div className="flex min-w-[200px] items-center gap-2">
          <BhaiLogoMark />
          <span className="font-sans text-base font-semibold">The Power Board</span>
        </div>

        <div className="flex flex-1 items-center justify-center gap-2">
          {currentRole && (
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              {ROLE_LABELS[currentRole]}
            </span>
          )}
          {currentUser && <span className="text-sm font-medium text-white">{currentUser.name}</span>}
        </div>

        <div className="flex min-w-[280px] items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="rounded-md border border-white/40 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/10"
            title="Switch role"
          >
            Switch Role
          </button>
          <div className="relative hidden md:block">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50"
              aria-hidden
            />
            <input
              type="search"
              placeholder="Search artifacts..."
              className="w-52 rounded-md border border-white/20 bg-white/10 py-1.5 pr-3 pl-8 text-sm text-white placeholder:text-white/50"
              readOnly
              aria-label="Search artifacts (decorative)"
            />
          </div>
        </div>
      </header>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} mode="switch" />
    </>
  )
}
