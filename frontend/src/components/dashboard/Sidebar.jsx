import { useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Sparkles,
  BarChart3,
  User,
  LogOut,
  X,
} from 'lucide-react'
import BrandLogo from '../BrandLogo'
import { Tooltip } from '../ui'

const NAV_GROUPS = [
  {
    title: 'WORKSPACE',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      { id: 'products', label: 'Products', icon: Package, path: '/products' },
      { id: 'inventory', label: 'Inventory', icon: Boxes, stage: 'Stage 7 (Inventory Management)' },
      { id: 'sales', label: 'Sales', icon: ShoppingCart, stage: 'Stage 8 (Sales Management)' },
    ],
  },
  {
    title: 'INTELLIGENCE',
    items: [
      { id: 'ai-predictions', label: 'AI Predictions', icon: Sparkles, stage: 'Stage 9 (Gemini AI)' },
      { id: 'reports', label: 'Reports and Analytics', icon: BarChart3, stage: 'Stage 10 (Reports & Analytics)' },
    ],
  },
  {
    title: 'ACCOUNT',
    items: [
      { id: 'profile', label: 'Profile', icon: User, stage: 'Stage 11 (Settings & Profile)' },
    ],
  },
]

function SidebarContent({ collapsed, onComingSoon, onLogout, onCloseMobile }) {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <div className="flex flex-col h-full bg-surface border-r border-border">
      <div className="flex items-center justify-between h-16 px-4 border-b border-border shrink-0">
        {collapsed ? (
          <div className="mx-auto w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center">
            <Boxes className="w-5 h-5" aria-hidden="true" />
          </div>
        ) : (
          <BrandLogo />
        )}
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-muted hover:text-ink hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <nav aria-label="Dashboard navigation" className="flex-1 overflow-y-auto p-3 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            {!collapsed && (
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted/80 mb-1.5">
                {group.title}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon
              const isActive = item.path && location.pathname === item.path
              const btn = (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.path) {
                      navigate(item.path)
                    } else if (item.stage) {
                      onComingSoon?.(item.label, item.stage)
                    }
                    onCloseMobile?.()
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50 text-primary'
                      : 'text-muted hover:text-ink hover:bg-slate-50'
                  } ${collapsed ? 'justify-center' : ''}`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </button>
              )

              return collapsed ? (
                <Tooltip key={item.id} content={item.label}>
                  {btn}
                </Tooltip>
              ) : (
                btn
              )
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-border shrink-0">
        <button
          type="button"
          onClick={onLogout}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-danger hover:bg-red-50 transition-colors cursor-pointer ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  )
}

export default function Sidebar({
  collapsed,
  mobileOpen,
  onCloseMobile,
  onComingSoon,
  onLogout,
}) {
  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 motion-reduce:transition-none ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent
            collapsed={collapsed}
            onComingSoon={onComingSoon}
            onLogout={onLogout}
          />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            <SidebarContent
              collapsed={false}
              onComingSoon={onComingSoon}
              onLogout={onLogout}
              onCloseMobile={onCloseMobile}
            />
          </aside>
        </div>
      )}
    </>
  )
}
