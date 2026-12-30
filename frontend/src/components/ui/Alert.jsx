import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react'

const ALERT_STYLES = {
  info: {
    box: 'bg-indigo-50/70 border-indigo-200 text-indigo-900',
    icon: Info,
  },
  success: {
    box: 'bg-emerald-50/70 border-emerald-200 text-emerald-900',
    icon: CheckCircle2,
  },
  warning: {
    box: 'bg-amber-50/70 border-amber-200 text-amber-900',
    icon: AlertTriangle,
  },
  danger: {
    box: 'bg-red-50/70 border-red-200 text-red-900',
    icon: AlertCircle,
  },
}

export default function Alert({ variant = 'info', title, children, className = '' }) {
  const config = ALERT_STYLES[variant] || ALERT_STYLES.info
  const Icon = config.icon

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 p-4 border rounded-xl text-sm ${config.box} ${className}`}
    >
      <Icon className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
      <div className="space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {children && <p className="text-xs opacity-90">{children}</p>}
      </div>
    </div>
  )
}
