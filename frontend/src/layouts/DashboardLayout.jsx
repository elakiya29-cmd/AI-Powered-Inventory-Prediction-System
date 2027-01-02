import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Sidebar from '../components/dashboard/Sidebar'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import { Button, Modal } from '../components/ui'
import { useAuth } from '../hooks/useAuth'

const SIDEBAR_STORAGE_KEY = 'stockpilot_sidebar_collapsed'

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
    } catch {
      return false
    }
  })
  const [mobileOpen, setMobileOpen] = useState(false)
  const [comingSoon, setComingSoon] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed))
    } catch {
      // Ignore storage errors
    }
  }, [collapsed])

  useEffect(() => {
    if (!mobileOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen])

  const handleToggleSidebar = () => setCollapsed((prev) => !prev)

  const handleComingSoon = (label, stage) => {
    setComingSoon({ label, stage })
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const pageTitle = location.pathname.startsWith('/products')
    ? 'Products'
    : location.pathname.startsWith('/inventory')
      ? 'Inventory'
      : location.pathname.startsWith('/sales')
        ? 'Sales'
        : location.pathname.startsWith('/predictions')
          ? 'AI Predictions'
          : location.pathname.startsWith('/reports')
            ? 'Reports & Analytics'
            : location.pathname.startsWith('/profile')
              ? 'Profile'
              : 'Dashboard'

  return (
    <div className="min-h-screen flex bg-background text-ink">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onComingSoon={handleComingSoon}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader
          user={user}
          collapsed={collapsed}
          pageTitle={pageTitle}
          onToggleSidebar={handleToggleSidebar}
          onToggleMobile={() => setMobileOpen(true)}
          onComingSoon={handleComingSoon}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {typeof children === 'function'
            ? children({ user, onComingSoon: handleComingSoon })
            : children}
        </main>
      </div>

      <Modal
        open={Boolean(comingSoon)}
        onClose={() => setComingSoon(null)}
        title={`${comingSoon?.label || 'Module'} — Coming Soon`}
        description={`Scheduled for ${comingSoon?.stage || 'a future stage'}.`}
        footer={<Button onClick={() => setComingSoon(null)}>Close</Button>}
      >
        <p className="text-sm text-muted">
          This module is part of the StockPilot AI roadmap and will be implemented in{' '}
          <span className="font-semibold text-ink">{comingSoon?.stage}</span>.
        </p>
      </Modal>
    </div>
  )
}
