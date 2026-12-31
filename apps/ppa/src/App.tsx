import { Shell, plain, type NavChapter, type SearchItem } from '@skripta/ui'
import { AREAS, LESSONS, TASKS, shortTitle } from './content'
import { CheatPage } from './cheat'
import { MockPage } from './mock'
import { Bank, Drill, Home, LessonPage, MocksPage, NotFound, TaskPage } from './pages'
import { parsePath, useLocation } from './router'
import { PpaProvider } from './skripta'

const NAV: NavChapter[] = AREAS.map((a, i) => {
  const ls = LESSONS.filter((l) => l.area === a.id)
  return {
    number: String(i + 1),
    title: a.label,
    href: `/lekce/${ls[0]?.id ?? ''}`,
    sections: ls.map((l, j) => ({ id: l.id, number: `${i + 1}.${j + 1}`, title: shortTitle(l.title), href: `/lekce/${l.id}` })),
  }
})
const SEARCH: SearchItem[] = [
  ...LESSONS.map((l) => ({ k: 's' as const, t: l.title, d: l.goal, href: `/lekce/${l.id}` })),
  ...TASKS.filter((t) => !t.mock).map((t) => ({ k: 'q' as const, t: t.title, d: plain(t.prompt), href: `/uloha/${t.id}` })),
]
const TABS = [
  { href: '/', label: 'Kurz', match: ['/', '/lekce'] },
  { href: '/dril', label: 'Dril' },
  { href: '/ulohy', label: 'Úlohy', match: ['/ulohy', '/uloha'] },
  { href: '/pisemky', label: 'Písemky', match: ['/pisemky', '/pisemka'] },
  { href: '/tahak', label: 'Tahák' },
]

function Content() {
  const { pathname } = useLocation()
  const { page, id } = parsePath(pathname)
  if (page === '') return <Home />
  if (page === 'lekce' && id) return <LessonPage key={id} id={id} />
  if (page === 'uloha' && id) return <TaskPage key={id} id={id} />
  if (page === 'dril') return <Drill />
  if (page === 'ulohy') return <Bank />
  if (page === 'pisemky') return <MocksPage />
  if (page === 'pisemka') return <MockPage key={id} id={id ?? 'A'} />
  if (page === 'tahak') return <CheatPage />
  return <NotFound />
}

export default function App() {
  return (
    <PpaProvider>
      <Shell nav={NAV} search={SEARCH} tabs={TABS}>
        <Content />
      </Shell>
    </PpaProvider>
  )
}
