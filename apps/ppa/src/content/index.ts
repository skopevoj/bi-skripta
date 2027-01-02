import { haskell } from './haskell'
import { lambda } from './lambda'
import { prolog } from './prolog'
import { teorie } from './teorie'
import type { Area, Lesson, MockId, Task } from './types'

export const AREAS: { id: Area; label: string; short: string }[] = [
  { id: 'haskell', label: 'Haskell', short: 'HS' },
  { id: 'prolog', label: 'Prolog', short: 'PL' },
  { id: 'lambda', label: 'λ-kalkulus', short: 'λ' },
  { id: 'teorie', label: 'Teorie', short: 'T' },
]
export const LESSONS: Lesson[] = [haskell, prolog, lambda, teorie].flatMap((p) => p.lessons)
export const TASKS: Task[] = [haskell, prolog, lambda, teorie].flatMap((p) => p.tasks)

const byId = new Map(TASKS.map((t) => [t.id, t]))
export const lessonById = new Map(LESSONS.map((l) => [l.id, l]))
export const taskById = (id: string) => byId.get(id)
export const lessonOf = (t: Task) => lessonById.get(t.lesson)!
export const areaOf = (t: Task): Area => lessonOf(t).area
export const lessonTasks = (id: string) => TASKS.filter((t) => t.lesson === id && !t.mock)

export const MOCKS: { id: MockId; title: string; tasks: Task[] }[] = (['A', 'B', 'C'] as const).map((id) => {
  const order: Area[] = ['teorie', 'lambda', 'haskell', 'prolog']
  return { id, title: `Písemka ${id}`, tasks: TASKS.filter((t) => t.mock === id).sort((a, b) => order.indexOf(areaOf(a)) - order.indexOf(areaOf(b))) }
})
/** Parts of the exam: every one needs a third of its points. */
export const PARTS: { id: string; label: string; areas: Area[] }[] = [
  { id: 'teorie', label: 'Teorie a λ', areas: ['teorie', 'lambda'] },
  { id: 'haskell', label: 'Haskell', areas: ['haskell'] },
  { id: 'prolog', label: 'Prolog', areas: ['prolog'] },
]
export const KIND_LABEL: Record<Task['kind'], string> = { haskell: 'Kód', prolog: 'Kód', lambda: 'λ', theory: 'Zpaměti', quiz: 'Kvíz' }
/** Title without the area prefix ("Haskell: seznamy" → "Seznamy"), for places where the area is already visible. */
export const shortTitle = (t: string) => {
  const s = t.replace(/^(Haskell|Prolog|λ|Teorie): /, '')
  return s[0]!.toUpperCase() + s.slice(1)
}
