import type { ReactNode } from 'react'
import { Navbar } from '../organisms/Navbar'
import type { NavigationItem } from '../../types/navigation'

export interface RootLayoutProps {
  children: ReactNode
  navigation: readonly NavigationItem[]
}

export function RootLayout({ children, navigation }: RootLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col">
      <a href="#main-content" className="sr-only z-10 bg-surface p-4 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <Navbar items={navigation} />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-content flex-1 px-gutter">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-content flex-col gap-2 px-gutter py-8 text-sm text-muted sm:flex-row sm:justify-between">
          <p>Engineering, with context.</p>
          <p>A portfolio in progress.</p>
        </div>
      </footer>
    </div>
  )
}
