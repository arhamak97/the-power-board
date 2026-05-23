import { useState } from 'react'
import { AuthModal } from '../../shared/AuthModal'
import { HeroSection } from './components/HeroSection'
import { IntroSection } from './components/IntroSection'
import { NavBar } from './components/NavBar'
import { OnboardingModal } from './components/OnboardingModal'

export function LandingPage() {
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)

  return (
    <div className="min-h-screen bg-white">
      <NavBar
        onTeamLogin={() => setAuthModalOpen(true)}
        onStartJourney={() => setShowOnboarding(true)}
      />
      <HeroSection />
      <IntroSection />
      <div className="h-64 bg-gradient-to-b from-blue-900 to-slate-100" />
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <OnboardingModal isOpen={showOnboarding} onClose={() => setShowOnboarding(false)} />
    </div>
  )
}
