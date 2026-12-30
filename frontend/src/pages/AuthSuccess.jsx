import { useNavigate } from 'react-router-dom'
import { CheckCircle2, LogOut } from 'lucide-react'
import BrandLogo from '../components/BrandLogo'
import { Alert, Button, Card } from '../components/ui'
import { Container, PageWrapper } from '../layouts'
import { useAuth } from '../hooks/useAuth'

export default function AuthSuccess() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <PageWrapper>
      <Container className="max-w-xl">
        <Card padding="p-6 sm:p-8" className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <BrandLogo />
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Logout
            </Button>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-success shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h1 className="text-xl font-bold text-ink">
                Welcome, {user?.full_name || 'User'}
              </h1>
              <p className="text-sm text-muted mt-0.5">{user?.email}</p>
            </div>
          </div>

          <Alert variant="success" title="Authentication Successful">
            Your session is active and verified via HttpOnly cookie authentication.
          </Alert>

          <p className="text-xs text-muted">
            This is a temporary protected page for Stage 4 verification. The main dashboard is
            coming in Stage 5.
          </p>
        </Card>
      </Container>
    </PageWrapper>
  )
}
