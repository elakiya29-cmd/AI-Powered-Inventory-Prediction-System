const COLS_MAP = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}

export default function ResponsiveGrid({ cols = 3, children, className = '' }) {
  return (
    <div className={`grid gap-4 sm:gap-6 ${COLS_MAP[cols] || COLS_MAP[3]} ${className}`}>
      {children}
    </div>
  )
}
