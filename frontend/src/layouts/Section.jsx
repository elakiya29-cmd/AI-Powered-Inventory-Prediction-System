export default function Section({ title, description, children, className = '' }) {
  return (
    <section className={`space-y-4 ${className}`}>
      {(title || description) && (
        <div>
          {title && <h2 className="text-lg font-semibold text-ink">{title}</h2>}
          {description && <p className="text-sm text-muted mt-0.5">{description}</p>}
        </div>
      )}
      {children}
    </section>
  )
}
