import LandingNav from '../components/landing/LandingNav'
import HeroSection from '../components/landing/HeroSection'
import HowItWorksSection from '../components/landing/HowItWorksSection'
import FeaturesSection from '../components/landing/FeaturesSection'
import LandingFooter from '../components/landing/LandingFooter'
import { usePageTitle } from '../hooks/usePageTitle'

export default function LandingPage() {
  usePageTitle(null) // root title: "AI Codebase Archeologist"

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F1F5F9]">
      <LandingNav />
      <main>
        <HeroSection />
        <HowItWorksSection />
        <FeaturesSection />
      </main>
      <LandingFooter />
    </div>
  )
}
