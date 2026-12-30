export default function PageWrapper({ children, className = '' }) {
  return (
    <div className={`min-h-screen bg-background text-ink py-8 sm:py-10 ${className}`}>
      {children}
    </div>
  )
}
