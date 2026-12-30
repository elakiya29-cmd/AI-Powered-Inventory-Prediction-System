const SIZES = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-11 h-11 text-base',
}

export default function Avatar({ name = 'SP', src, size = 'md', className = '' }) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`rounded-full object-cover border border-border ${SIZES[size] || SIZES.md} ${className}`}
      />
    )
  }

  return (
    <span
      aria-label={name}
      className={`inline-flex items-center justify-center rounded-full bg-indigo-50 text-primary font-semibold border border-indigo-200 ${SIZES[size] || SIZES.md} ${className}`}
    >
      {initials}
    </span>
  )
}
