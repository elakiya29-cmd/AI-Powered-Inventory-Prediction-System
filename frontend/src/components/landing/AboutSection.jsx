import { Container } from '../../layouts'

export default function AboutSection() {
  return (
    <section id="about" className="py-16 sm:py-20 bg-surface border-t border-border">
      <Container>
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            About the Project
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Designed for Modern, Clarity-First Stock Planning
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            StockPilot AI is an AI-based smart inventory prediction system designed to simplify
            inventory management and support better stock planning for businesses. Built as a
            full-stack web application using React, FastAPI, MongoDB Atlas, and the Google Gemini
            API, it unifies product tracking, sales history, and demand estimation in one clean
            workspace.
          </p>
        </div>
      </Container>
    </section>
  )
}
