import { useId, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Button } from '../atoms/Button'
import type { NavigationItem } from '../../types/navigation'

export interface NavbarProps {
  items: readonly NavigationItem[]
}

export function Navbar({ items }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const menuId = useId()

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-4 px-gutter py-6">
        <a href="/" className="flex items-center gap-3 font-semibold tracking-tight" aria-label="Engineering portfolio home">
          <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-control bg-ink font-mono text-sm text-surface">e.</span>
          Engineering <span className="font-normal text-muted">/ Portfolio</span>
        </a>
        <Button variant="quiet" className="md:hidden" aria-expanded={isOpen} aria-controls={menuId} aria-label={isOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setIsOpen(open => !open)}>
          {isOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </Button>
        <nav id={menuId} aria-label="Main navigation" className={`${isOpen ? 'flex' : 'hidden'} w-full flex-col gap-1 md:flex md:w-auto md:flex-row md:gap-6`}>
          {items.map(item => (
            <a key={item.href} href={item.href} onClick={() => setIsOpen(false)} className="rounded-control px-2 py-3 text-sm text-muted hover:text-accent">{item.label}</a>
          ))}
        </nav>
      </div>
    </header>
  )
}
