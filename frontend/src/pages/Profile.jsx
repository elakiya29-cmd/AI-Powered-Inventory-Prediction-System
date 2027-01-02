import { useNavigate } from 'react-router-dom'
import { LogOut, Mail, ShieldCheck, User as UserIcon } from 'lucide-react'
import DashboardLayout from '../layouts/DashboardLayout'
import { Avatar, Badge, Button, Card } from '../components/ui'
import { useAuth } from '../hooks/useAuth'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Profile</h1>
          <p className="text-sm text-muted mt-0.5">
            Your StockPilot AI account details and session information.
          </p>
        </div>

        <Card padding="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
            <div className="flex items-center gap-4">
              <Avatar name={user?.full_name || 'User'} size="lg" />
              <div>
                <h2 className="text-lg font-semibold text-ink">
                  {user?.full_name || 'Authenticated User'}
                </h2>
                <p className="text-sm text-muted">{user?.email || ''}</p>
              </div>
            </div>
            <Badge variant={user?.is_active !== false ? 'success' : 'danger'}>
              {user?.is_active !== false ? 'Active Account' : 'Inactive'}
            </Badge>
          </div>

          <dl className="divide-y divide-border text-sm mt-2">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-muted">
                <UserIcon className="w-4 h-4" aria-hidden="true" />
                Full Name
              </dt>
              <dd className="font-medium text-ink">{user?.full_name || '—'}</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-muted">
                <Mail className="w-4 h-4" aria-hidden="true" />
                Email Address
              </dt>
              <dd className="font-medium text-ink">{user?.email || '—'}</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-muted">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Role
              </dt>
              <dd className="font-medium text-ink capitalize">{user?.role || 'user'}</dd>
            </div>
          </dl>

          <div className="pt-5 mt-2 border-t border-border flex justify-end">
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Logout
            </Button>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
