import { useId } from 'react'
import { ChevronDown } from 'lucide-react'

export default function Select({
  label,
  error,
  options = [],
  placeholder = 'Select an option',
  id,
  className = '',
  ...props
}) {
  const generatedId = useId()
  const selectId = id || generatedId

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={Boolean(error)}
          className={`w-full h-9 pl-3 pr-9 text-sm bg-surface text-ink border rounded-lg appearance-none transition-colors focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-muted disabled:cursor-not-allowed ${
            error
              ? 'border-danger focus:ring-danger/20'
              : 'border-border focus:border-primary focus:ring-primary/20'
          } ${className}`}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="w-4 h-4 text-muted pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}
