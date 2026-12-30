const TONES = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
}

export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  tone = 'primary',
}) {
  const percent = Math.min(100, Math.max(0, Math.round((value / max) * 100)))

  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-ink">{label}</span>
          <span className="text-muted tabular-nums">{percent}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${TONES[tone] || TONES.primary}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
