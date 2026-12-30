import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowLeft, Boxes, ShieldCheck } from 'lucide-react'
import BrandLogo from '../../components/BrandLogo'
import { Alert, Button, Card, Input } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const successMessage = location.state?.message || ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.')
      return
    }

    setSubmitting(true)
    try {
      await login({ email: email.trim(), password })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Invalid email or password.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-background text-ink">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-primary text-white">
        <div className="inline-flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
            <Boxes className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight">StockPilot AI</span>
        </div>

        <div className="space-y-4 max-w-md">
          <h1 className="text-3xl font-bold tracking-tight leading-snug">
            Smarter Inventory. Better Business.
          </h1>
          <p className="text-sm text-indigo-100 leading-relaxed">
            Sign in to access your StockPilot AI workspace, manage inventory records, and
            prepare for AI-powered demand forecasting.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-indigo-100">
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Protected by HttpOnly cookie authentication & Argon2 hashing</span>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <BrandLogo />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to Home
            </Link>
          </div>

          <Card padding="p-6 sm:p-7">
            <div className="space-y-1 mb-5">
              <h2 className="text-xl font-bold text-ink">Welcome back</h2>
              <p className="text-xs text-muted">
                Sign in to your StockPilot AI account.
              </p>
            </div>

            {successMessage && (
              <Alert variant="success" className="mb-4">
                {successMessage}
              </Alert>
            )}

            {error && (
              <Alert variant="danger" className="mb-4">
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label="Email address"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-ink"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full h-9 pl-3 pr-10 text-sm bg-surface text-ink placeholder:text-muted/70 border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button type="submit" loading={submitting} className="w-full">
                Sign In
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-muted">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-semibold text-primary hover:underline">
                Create account
              </Link>
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
