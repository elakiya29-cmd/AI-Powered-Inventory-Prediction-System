import { useNavigate } from 'react-router-dom'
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

export default function LandingPage() {
  const navigate = useNavigate()

  const handleAuthNavigation = (label) => {
    if (label === 'Login') {
      navigate('/login')
    } else {
      navigate('/register')
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-ink">
      <Navbar onAuthAction={handleAuthNavigation} />

      <main className="flex-1">
        <HeroSection onGetStarted={handleAuthNavigation} />
        <FeaturesSection />
        <HowItWorks />
        <BenefitsSection />
        <AISection />
        <AboutSection />
        <CTASection onGetStarted={handleAuthNavigation} />
      </main>

      <Footer />
    </div>
  )
}
