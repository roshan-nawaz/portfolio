import { Link } from 'react-router-dom'
import { Badge } from '../components/atoms/Badge'

export function NotFoundPage() {
  return (
    <section className="py-section" aria-labelledby="not-found-heading">
      <Badge variant="neutral">404</Badge>
      <h1 id="not-found-heading" className="mt-6 text-4xl font-semibold tracking-tight">This page isn't here.</h1>
      <p className="mt-4 text-muted">The address may have changed, or the page hasn't been published yet.</p>
      <Link to="/" className="mt-8 inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">Back to the portfolio</Link>
    </section>
  )
}
