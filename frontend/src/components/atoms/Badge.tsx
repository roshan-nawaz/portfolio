import type { ReactNode } from 'react'

export interface BadgeProps {
  children: ReactNode
  variant?: 'accent' | 'neutral'
}

export function Badge({ children, variant = 'accent' }: BadgeProps) {
  return <span className={`badge badge--${variant}`}>{children}</span>
}
