// What the student knows and what comes next in the drill.
import { LESSONS, MOCKS, TASKS, areaOf, lessonTasks } from '../content'
import type { Area, Task } from '../content/types'
import type { Attempt, Data } from './store'
import { taskState } from './store'

export type Status = 'new' | 'bad' | 'learning' | 'known'
export const STATUS_LABEL: Record<Status, string> = { new: 'Nové', bad: 'Nedávám', learning: 'Rozdělané', known: 'Umím' }
/** Solved without hints and without the solution. */
export const clean = (a: Attempt) => a.ok && !a.revealed && a.hints === 0
export const KNOWN_AFTER = 3

export function streak(attempts: Attempt[]): number {
  let n = 0
  for (let i = attempts.length - 1; i >= 0 && clean(attempts[i]!); i--) n++
  return n
}
export function status(d: Data, id: string): Status {
  const a = taskState(d, id).attempts
  if (!a.length) return 'new'
  if (streak(a) >= KNOWN_AFTER) return 'known'
  const last = a.at(-1)!
  return last.ok && !last.revealed ? 'learning' : 'bad'
}

export type LessonState = { done: boolean; open: boolean; core: number; coreDone: number; total: number; solved: number }
export function lessonState(d: Data, id: string): LessonState {
  const ts = lessonTasks(id)
  const core = ts.filter((t) => t.core)
  const coreDone = core.filter((t) => taskState(d, t.id).attempts.some(clean)).length
  const solved = ts.filter((t) => taskState(d, t.id).attempts.some((a) => a.ok && !a.revealed)).length
  const done = core.length > 0 && coreDone === core.length
  return { done, open: isOpen(d, id), core: core.length, coreDone, total: ts.length, solved }
}
const coreDoneOf = (d: Data, id: string) => {
  const core = lessonTasks(id).filter((t) => t.core)
  return core.length > 0 && core.every((t) => taskState(d, t.id).attempts.some(clean))
}
/** The first lesson of each area is open, the next one after the previous is finished (or by skipping the lock). */
export function isOpen(d: Data, id: string): boolean {
  if (d.skipped[id]) return true
  const l = LESSONS.find((x) => x.id === id)
  if (!l) return false
  const same = LESSONS.filter((x) => x.area === l.area)
  const i = same.indexOf(l)
  return i === 0 || coreDoneOf(d, same[i - 1]!.id) || taskTouched(d, id)
}
const taskTouched = (d: Data, id: string) => lessonTasks(id).some((t) => taskState(d, t.id).attempts.length > 0)

/** Lesson to continue with: the first open unfinished one, in course order. */
export function nextLesson(d: Data) {
  return LESSONS.find((l) => !coreDoneOf(d, l.id) && isOpen(d, l.id)) ?? LESSONS.find((l) => !coreDoneOf(d, l.id))
}

export const mockDone = (d: Data, m: string) => d.mocks.some((r) => r.mock === m && r.finishedAt)
/** Mock tasks stay out of the bank and the drill until their mock is finished. */
export const visibleTasks = (d: Data): Task[] => TASKS.filter((t) => !t.mock || mockDone(d, t.mock))

/** `areas` and `lessons` empty or missing = all of them. */
export type Filter = { areas?: Area[]; lessons?: string[]; status?: Status; star?: boolean; core?: boolean; kind?: string; scope?: 'open' | 'all' }
export function filterTasks(d: Data, f: Filter): Task[] {
  return visibleTasks(d).filter(
    (t) =>
      (!f.areas?.length || f.areas.includes(areaOf(t))) &&
      (!f.lessons?.length || f.lessons.includes(t.lesson)) &&
      (!f.status || status(d, t.id) === f.status) &&
      (!f.star || taskState(d, t.id).star) &&
      (!f.core || !!t.core) &&
      (!f.kind || t.kind === f.kind) &&
      (f.scope !== 'open' || !!t.mock || isOpen(d, t.lesson)),
  )
}

/** After how many other tasks a task comes back: failed soon, solved later, known rarely. */
function gap(d: Data, id: string): number {
  const s = status(d, id)
  const k = streak(taskState(d, id).attempts)
  return s === 'bad' ? 3 : s === 'learning' ? (k === 0 ? 5 : k === 1 ? 10 : 22) : 80
}

/** Next task of the drill. `recent` = ids answered in this session, newest last. */
export function pick(d: Data, pool: Task[], recent: string[]): Task | null {
  if (!pool.length) return null
  const since = (id: string) => {
    const i = recent.lastIndexOf(id)
    return i < 0 ? 1000 : recent.length - 1 - i
  }
  const last = recent.at(-1)
  const cand = pool.length > 1 ? pool.filter((t) => t.id !== last) : pool
  const seen = cand.filter((t) => status(d, t.id) !== 'new')
  const due = seen
    .map((t) => ({ t, over: since(t.id) / gap(d, t.id), s: status(d, t.id) }))
    .filter((x) => x.s !== 'known' && x.over >= 1)
    .sort((a, b) => (a.s === b.s ? b.over - a.over : a.s === 'bad' ? -1 : 1))
  // Skipped new tasks go to the end of the queue.
  const fresh = cand.filter((t) => status(d, t.id) === 'new').sort((a, b) => since(b.id) - since(a.id))
  // Alternate: two repetitions, then something new, so the queue of failed tasks cannot starve new ones.
  if (due.length && (recent.length % 3 !== 2 || !fresh.length)) return due[0]!.t
  if (fresh.length) {
    // New tasks in course order, but rotate the areas so that the head does not get tired of one language.
    const lastArea = last ? TASKS.find((t) => t.id === last) : undefined
    const other = lastArea && fresh.find((t) => areaOf(t) !== areaOf(lastArea))
    return recent.length % 4 === 3 && other ? other : fresh[0]!
  }
  if (due.length) return due[0]!.t
  return [...seen].sort((a, b) => since(b.id) / gap(d, b.id) - since(a.id) / gap(d, a.id))[0] ?? cand[0]!
}

export function totals(d: Data, tasks: Task[]) {
  const out: Record<Status, number> = { new: 0, bad: 0, learning: 0, known: 0 }
  for (const t of tasks) out[status(d, t.id)]++
  return out
}
export { MOCKS }
