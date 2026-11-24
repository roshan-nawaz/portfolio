import { HeroSection } from '../components/organisms/HeroSection'
import { SectionHeading } from '../components/molecules/SectionHeading'
import { Badge } from '../components/atoms/Badge'
import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <>
      <HeroSection title={'Good engineering.\nClearly explained.'} description="A place for projects, the decisions behind them, and lessons learned along the way. This portfolio is taking shape; approved case studies and experience will be added here." />
      <section id="work" aria-labelledby="work-heading" className="py-section">
        <SectionHeading id="work-heading" eyebrow="01 / The work" title="More than a finished result." description="Project case studies will connect the problem, the design choices, and the implementation. Experience and architecture details will give that work its context." />
        <div className="mt-8 rounded-panel border border-dashed border-line bg-surface p-8 sm:p-12">
          <Badge variant="neutral">Coming next</Badge>
          <h3 className="mt-4 text-xl font-semibold">The first case study starts here.</h3>
          <p className="mt-3 max-w-xl leading-relaxed text-muted">Project details are awaiting approved content. There are no published projects or resume downloads yet.</p>
        </div>
        <Link to="/projects" className="mt-6 inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">
          View the projects page
        </Link>
      </section>
      <section id="approach" aria-labelledby="approach-heading" className="border-t border-line py-section">
        <SectionHeading id="approach-heading" eyebrow="02 / The approach" title="Clarity at every layer." description="This project is being built incrementally to explore React, system design, AWS, and production engineering." />
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div className="border-l-2 border-accent pl-6">
            <h3 className="text-lg font-semibold">Start with the portfolio.</h3>
            <p className="mt-3 leading-relaxed text-muted">Keep the work readable, the navigation straightforward, and the experience useful on a small screen.</p>
          </div>
          <div className="border-l-2 border-line pl-6">
            <h3 className="text-lg font-semibold">Add AI with a clear purpose.</h3>
            <p className="mt-3 leading-relaxed text-muted">A future assistant will help explore approved portfolio information with source references. The portfolio will remain usable on its own.</p>
          </div>
        </div>
      </section>
    </>
  )
}
