import { Badge } from '../ui'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function WelcomeSection({ user }) {
  const firstName = user?.full_name?.trim().split(' ')[0] || 'there'
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          {getGreeting()}, {firstName}
        </h1>
        <p className="text-sm text-muted mt-0.5">
          Here&apos;s what&apos;s happening with your inventory today.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs text-muted">{today}</span>
        <Badge variant="primary">Preview Mode · Sample Data</Badge>
      </div>
    </div>
  )
}
