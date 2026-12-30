import { useId } from 'react'

export default function Input({
  label,
  error,
  hint,
  id,
  className = '',
  ...props
}) {
  const generatedId = useId()
  const inputId = id || generatedId

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={`w-full h-9 px-3 text-sm bg-surface text-ink placeholder:text-muted/70 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:bg-slate-50 disabled:text-muted disabled:cursor-not-allowed ${
          error
            ? 'border-danger focus:ring-danger/20'
            : 'border-border focus:border-primary focus:ring-primary/20'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
      {!error && hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}
