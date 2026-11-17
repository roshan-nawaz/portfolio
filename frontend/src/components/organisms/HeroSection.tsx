import { ArrowDown } from 'lucide-react'
import { Badge } from '../atoms/Badge'

export interface HeroSectionProps {
  title: string
  description: string
}

export function HeroSection({ title, description }: HeroSectionProps) {
  return (
    <section aria-labelledby="intro-heading" className="border-b border-line py-section">
      <Badge>Engineering portfolio · In progress</Badge>
      <h1 id="intro-heading" className="mt-8 max-w-4xl whitespace-pre-line text-display font-semibold leading-[1.05] tracking-tight">{title}</h1>
      <p className="mt-8 max-w-xl text-lead leading-relaxed text-muted">{description}</p>
      <a href="#work" className="mt-8 inline-flex min-h-11 items-center gap-3 font-semibold text-accent underline-offset-4 hover:underline">Explore the portfolio <ArrowDown size={18} aria-hidden="true" /></a>
    </section>
  )
}
