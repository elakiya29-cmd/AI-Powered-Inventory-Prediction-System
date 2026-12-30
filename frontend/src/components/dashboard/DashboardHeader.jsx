import { useEffect, useRef, useState } from 'react'
import { Bell, Menu, ChevronRight, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Avatar, SearchInput } from '../ui'

export default function DashboardHeader({
  user,
  collapsed,
  pageTitle = 'Dashboard',
  onToggleSidebar,
  onToggleMobile,
  onComingSoon,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const menuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="sticky top-0 z-30 h-16 bg-surface/90 backdrop-blur-md border-b border-border px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobile}
          aria-label="Open mobile menu"
          className="lg:hidden p-2 rounded-lg text-muted hover:text-ink hover:bg-slate-100 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className="hidden lg:inline-flex p-2 rounded-lg text-muted hover:text-ink hover:bg-slate-100 cursor-pointer"
        >
          {collapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
        </button>

        <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs text-muted">
          <span>Workspace</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="font-semibold text-ink">{pageTitle}</span>
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search preview..."
          aria-label="Search preview"
          className="hidden md:block w-56"
        />

        <button
          type="button"
          onClick={() => onComingSoon?.('Notifications (Preview)', 'Stage 7 & Stage 9')}
          aria-label="Notifications preview"
          className="relative p-2 rounded-lg text-muted hover:text-ink hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <Bell className="w-5 h-5" />
        </button>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Open user profile menu"
            className="flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 cursor-pointer"
          >
            <Avatar name={user?.full_name || 'User'} size="sm" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 bg-surface border border-border rounded-xl shadow-[var(--shadow-popover)] py-2 z-40"
            >
              <div className="px-4 py-2 border-b border-border">
                <p className="text-sm font-semibold text-ink truncate">
                  {user?.full_name || 'Authenticated User'}
                </p>
                <p className="text-xs text-muted truncate">{user?.email || ''}</p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false)
                  onLogout?.()
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-danger hover:bg-red-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
