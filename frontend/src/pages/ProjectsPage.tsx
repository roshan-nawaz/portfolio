import { Link } from 'react-router-dom'
import { Badge } from '../components/atoms/Badge'
import { SectionHeading } from '../components/molecules/SectionHeading'

export function ProjectsPage() {
  return (
    <>
      <section aria-labelledby="projects-heading" className="border-b border-line py-section">
        <Badge>Projects</Badge>
        <h1 id="projects-heading" className="mt-6 max-w-4xl text-display font-semibold leading-[1.05] tracking-tight">
          The work behind the decisions.
        </h1>
        <p className="mt-6 max-w-2xl text-lead leading-relaxed text-muted">
          A place to explore engineering projects: the problems they address,
          the architecture behind them, and the trade-offs along the way.
        </p>
      </section>

      <section aria-labelledby="case-studies-heading" className="py-section">
        <SectionHeading
          id="case-studies-heading"
          eyebrow="Case studies"
          title="Project stories, with context."
          description="Each case study will bring together the problem, approach, architecture, and lessons learned."
        />
        <div className="mt-8 rounded-panel border border-dashed border-line bg-surface p-8 sm:p-12">
          <Badge variant="neutral">Coming next</Badge>
          <h3 className="mt-4 text-xl font-semibold">No projects published yet.</h3>
          <p className="mt-3 max-w-xl leading-relaxed text-muted">
            Case studies will appear here once their details are ready to share.
          </p>
        </div>
        <Link to="/" className="mt-8 inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">
          Back to the homepage
        </Link>
      </section>
    </>
  )
}
