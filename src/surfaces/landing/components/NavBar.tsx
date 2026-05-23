import { useAppDispatch } from '../../../store/context'

const NAV_LINKS = [
  'Meet Hami',
  'Our Team',
  'Our Story',
  'Fellowship',
  'Careers',
  'Media',
  'Contact Us',
  'Request Pricing',
]

interface NavBarProps {
  onTeamLogin: () => void
  onStartJourney: () => void
}

function BhaiLogoMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="11" y="4" width="6" height="20" rx="1.5" fill="#0D7A6B" />
      <rect x="4" y="11" width="20" height="6" rx="1.5" fill="#0D7A6B" />
    </svg>
  )
}

export function NavBar({ onTeamLogin, onStartJourney }: NavBarProps) {
  const dispatch = useAppDispatch()

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-6">
        <div className="flex shrink-0 items-center gap-2">
          <BhaiLogoMark />
          <span className="text-lg font-bold tracking-tight text-slate-900">BostonHealthAI</span>
        </div>

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-5 xl:flex">
          {NAV_LINKS.map((label) => (
            <a
              key={label}
              href="#"
              onClick={(e) => e.preventDefault()}
              className="whitespace-nowrap text-sm text-[#595959] transition-colors hover:text-navy"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            className="hidden rounded-md border border-navy px-3 py-1.5 text-sm font-medium text-navy transition-colors hover:bg-bg-secondary sm:block"
          >
            Demo Hami
          </button>
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'SET_CLIENT_LOGGED_IN', loggedIn: false })
              dispatch({ type: 'SET_VIEW', view: 'portal' })
            }}
            className="rounded-md border border-navy px-3 py-1.5 text-sm font-medium text-navy transition-colors hover:bg-bg-secondary"
          >
            Client Portal
          </button>
          <button
            type="button"
            onClick={onStartJourney}
            className="hidden rounded-md bg-navy px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-navy-light md:block"
          >
            Start Your Journey
          </button>
          <button
            type="button"
            onClick={onTeamLogin}
            className="rounded-md bg-navy px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-navy-light"
          >
            Team Login
          </button>
        </div>
      </div>
    </header>
  )
}
