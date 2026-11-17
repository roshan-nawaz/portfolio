import { Badge } from '../atoms/Badge'

export interface SectionHeadingProps {
  id: string
  eyebrow: string
  title: string
  description: string
}

export function SectionHeading({ id, eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="max-w-2xl">
      <Badge variant="neutral">{eyebrow}</Badge>
      <h2 id={id} className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-4 text-lead leading-relaxed text-muted">{description}</p>
    </div>
  )
}
