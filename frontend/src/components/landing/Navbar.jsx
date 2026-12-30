import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import BrandLogo from '../BrandLogo'
import { Button } from '../ui'
import { Container } from '../../layouts'

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
]

export default function Navbar({ onAuthAction }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLinkClick = () => setMobileOpen(false)

  return (
    <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-border">
      <Container>
        <nav
          aria-label="Primary navigation"
          className="flex items-center justify-between h-16"
        >
          <a href="#home" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 rounded-lg">
            <BrandLogo />
          </a>

          <div className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted hover:text-ink transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onAuthAction?.('Login')}
            >
              Login
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onAuthAction?.('Get Started')}
            >
              Get Started
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-lg text-muted hover:text-ink hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>

        {mobileOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-border space-y-2 transition-all">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="block px-3 py-2 text-sm font-medium text-muted hover:text-ink hover:bg-slate-50 rounded-lg transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="flex items-center gap-2 pt-2 px-1">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => {
                  handleLinkClick()
                  onAuthAction?.('Login')
                }}
              >
                Login
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="flex-1"
                onClick={() => {
                  handleLinkClick()
                  onAuthAction?.('Get Started')
                }}
              >
                Get Started
              </Button>
            </div>
          </div>
        )}
      </Container>
    </header>
  )
}
