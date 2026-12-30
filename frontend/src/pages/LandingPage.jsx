import { useState } from 'react'
import {
  AISection,
  AboutSection,
  BenefitsSection,
  CTASection,
  FeaturesSection,
  Footer,
  HeroSection,
  HowItWorks,
  Navbar,
} from '../components/landing'
import { Button, Modal } from '../components/ui'

export default function LandingPage() {
  const [authNotice, setAuthNotice] = useState(null)

  return (
    <div className="min-h-screen flex flex-col bg-background text-ink">
      <Navbar onAuthAction={(label) => setAuthNotice(label)} />

      <main className="flex-1">
        <HeroSection onGetStarted={(label) => setAuthNotice(label)} />
        <FeaturesSection />
        <HowItWorks />
        <BenefitsSection />
        <AISection />
        <AboutSection />
        <CTASection onGetStarted={(label) => setAuthNotice(label)} />
      </main>

      <Footer />

      <Modal
        open={Boolean(authNotice)}
        onClose={() => setAuthNotice(null)}
        title={`${authNotice || 'Authentication'} — Coming in Stage 4`}
        description="Authentication and user accounts are scheduled for Stage 4."
        footer={
          <Button onClick={() => setAuthNotice(null)}>Got it</Button>
        }
      >
        <p className="text-sm text-muted">
          You are currently viewing the Stage 3 landing page for StockPilot AI. Login and
          registration will be enabled in Stage 4.
        </p>
      </Modal>
    </div>
  )
}
