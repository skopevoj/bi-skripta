// BI-PPA ↔ @skripta/ui: router and highlighter.
import type { ReactNode } from 'react'
import { SkriptaProvider } from '@skripta/ui'
import { highlight } from './engine/highlight'
import { RouterLink, navigate, useLocation } from './router'

const COURSE = { id: 'bi-ppa', code: 'BI-PPA', name: 'Programovací paradigmata', storage: 'ppa' }

export function PpaProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  return (
    <SkriptaProvider course={COURSE} Link={RouterLink} pathname={pathname} navigate={navigate} highlight={highlight} codeLangs={{ haskell: 'Haskell', prolog: 'Prolog', lambda: 'λ' }} defaultLang="haskell">
      {children}
    </SkriptaProvider>
  )
}
