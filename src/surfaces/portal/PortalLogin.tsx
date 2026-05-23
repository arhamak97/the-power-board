import { useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { useAppDispatch } from '../../store/context'
import { OnboardingModal } from '../landing/components/OnboardingModal'
import { WelcomeSplash } from './WelcomeSplash'

const ORGANISATIONS = [
  'MedGroup Partners',
  'Emirates Health Services',
  'Northeast Medical Group',
  'Lakeside Community Health',
]

const MODULE_CARDS = [
  {
    name: 'Intake',
    description:
      'Hami meets patients before the physician does. Structured intake, voice-first, in any language.',
  },
  {
    name: 'Scribe',
    description:
      'Every consultation documented in real time. No notes after hours. No detail missed.',
  },
  {
    name: 'Billing',
    description:
      'From clinical encounter to clean claim, automatically. Less denials, faster reimbursement.',
  },
]

function BhaiLogoMarkWhite() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="11" y="4" width="6" height="20" rx="1.5" fill="white" />
      <rect x="4" y="11" width="20" height="6" rx="1.5" fill="white" />
    </svg>
  )
}

function BhaiLogoMarkNavy() {
  return (
    <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="11" y="4" width="6" height="20" rx="1.5" fill="#1B3A5C" />
      <rect x="4" y="11" width="20" height="6" rx="1.5" fill="#1B3A5C" />
    </svg>
  )
}

type Phase = 'form' | 'loading' | 'fade' | 'splash'

export function PortalLogin() {
  const dispatch = useAppDispatch()
  const [organisation, setOrganisation] = useState(ORGANISATIONS[0])
  const [password, setPassword] = useState('')
  const [phase, setPhase] = useState<Phase>('form')
  const [showOnboarding, setShowOnboarding] = useState(false)

  function handleSignIn(e: FormEvent) {
    e.preventDefault()
    if (!password.trim()) return
    setPhase('loading')
    window.setTimeout(() => setPhase('fade'), 1500)
    window.setTimeout(() => setPhase('splash'), 1800)
  }

  function handleSplashComplete() {
    dispatch({ type: 'SET_CLIENT_LOGGED_IN', loggedIn: true })
  }

  if (phase === 'splash') {
    return <WelcomeSplash organisationName={organisation} onComplete={handleSplashComplete} />
  }

  return (
    <>
      <div className="relative flex min-h-screen">
        <div
          className={`flex h-full min-h-screen w-[70%] flex-col bg-[#1B3A5C] p-12 transition-opacity duration-300 ${
            phase === 'fade' ? 'opacity-0' : 'opacity-100'
          }`}
        >
        <div className="flex items-center gap-2">
          <BhaiLogoMarkWhite />
          <span className="font-sans text-sm font-semibold text-white">BostonHealthAI</span>
        </div>

        <div className="flex flex-1 flex-col justify-center">
          <p className="mb-6 text-xs font-semibold tracking-widest text-white/50 uppercase">
            Clinical Intelligence Platform
          </p>
          <h1 className="mb-4 font-serif text-5xl leading-tight text-white italic">
            Every patient deserves
            <br />
            a clinician who has
            <br />
            time to listen.
          </h1>
          <p className="mb-16 text-xl font-normal text-white/70">Hami gives that time back.</p>

          <div className="grid grid-cols-3 gap-4">
            {MODULE_CARDS.map((card) => (
              <div
                key={card.name}
                className="rounded-lg border border-white/15 border-l-[3px] border-l-[#0D7A6B] bg-white/8 p-5"
              >
                <p className="mb-2 text-sm font-semibold text-white">{card.name}</p>
                <p className="text-sm leading-relaxed text-white/65">{card.description}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-auto pt-8 text-xs font-normal text-white/35">
          Trusted by health systems across North America and the Middle East.
        </p>
      </div>

      <div
        className={`relative flex w-[30%] flex-col justify-center bg-white px-10 transition-opacity duration-300 ${
          phase === 'fade' ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {phase === 'fade' && <div className="absolute inset-0 z-10 bg-white" />}

        <div className="mb-8 flex items-center gap-2">
          <BhaiLogoMarkNavy />
          <span className="text-sm font-semibold text-[#1A1A1A]">Boston Health AI</span>
        </div>

        <p className="mb-6 text-xs tracking-wide text-[#595959] uppercase">Client Portal</p>

        <hr className="mb-6 border-[#E5E7EB]" />

        <blockquote className="mb-8 text-sm leading-relaxed text-[#595959]">
          Welcome to your Hami portal. Behind this login is a system managing intake, documentation,
          and billing across your sites — quietly, accurately, continuously.
        </blockquote>

        <hr className="mb-6 border-[#E5E7EB]" />

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label htmlFor="org" className="mb-1 block text-sm font-medium text-[#1A1A1A]">
              Organisation
            </label>
            <select
              id="org"
              value={organisation}
              onChange={(e) => setOrganisation(e.target.value)}
              disabled={phase === 'loading'}
              className="w-full rounded-[6px] border border-[#E5E7EB] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B3A5C] focus:outline-none focus:ring-1 focus:ring-[#1B3A5C]"
            >
              {ORGANISATIONS.map((org) => (
                <option key={org} value={org}>
                  {org}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-[#1A1A1A]">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={phase === 'loading'}
              placeholder="••••••••••"
              className="w-full rounded-[6px] border border-[#E5E7EB] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B3A5C] focus:outline-none focus:ring-1 focus:ring-[#1B3A5C]"
            />
          </div>

          <button
            type="submit"
            disabled={phase === 'loading' || !password.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#1B3A5C] py-3 text-sm font-medium text-white hover:bg-[#2A5080] disabled:opacity-60"
          >
            {phase === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                <span>Signing in…</span>
              </>
            ) : (
              'Sign In →'
            )}
          </button>

          <div className="text-center mt-4">
            <button
              type="button"
              onClick={() => setShowOnboarding(true)}
              className="text-sm text-[#595959] transition-colors hover:text-[#1B3A5C]"
            >
              Not in the system yet?{' '}
              <span className="font-medium text-[#1B3A5C] underline underline-offset-2">
                Request access →
              </span>
            </button>
          </div>
        </form>

        <hr className="mt-8 border-[#E5E7EB]" />

        <p className="mt-8 text-center text-xs text-[#9CA3AF]">
          Boston Health AI
          <br />
          HIPAA Compliant · SOC 2 Type II
        </p>
      </div>
      </div>

      <OnboardingModal isOpen={showOnboarding} onClose={() => setShowOnboarding(false)} />
    </>
  )
}
