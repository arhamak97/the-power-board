import { useEffect } from 'react'

interface WelcomeSplashProps {
  organisationName: string
  onComplete: () => void
}

function BhaiLogoMarkWhite() {
  return (
    <svg width="40" height="40" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="11" y="4" width="6" height="20" rx="1.5" fill="white" />
      <rect x="4" y="11" width="20" height="6" rx="1.5" fill="white" />
    </svg>
  )
}

export function WelcomeSplash({ organisationName, onComplete }: WelcomeSplashProps) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 2000)
    return () => window.clearTimeout(timer)
  }, [onComplete])

  return (
    <div className="welcome-splash-root fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#1B3A5C]">
      <BhaiLogoMarkWhite />
      <p className="welcome-splash-name mt-8 font-sans text-2xl font-medium text-white/60">
        Welcome back,
      </p>
      <p className="welcome-splash-name mt-1 font-sans text-4xl font-semibold text-white">
        {organisationName}.
      </p>
      <div className="welcome-splash-line mt-6 mb-6 h-[2px] bg-[#0D7A6B]" />
      <p className="welcome-splash-ready text-base font-light text-white/70">
        Your Hami portal is ready.
      </p>
      <p className="welcome-splash-modules mt-3 text-sm tracking-widest text-white/30 uppercase">
        Intake · Scribe · Billing
      </p>
    </div>
  )
}
