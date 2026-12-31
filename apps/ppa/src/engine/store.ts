// Progress of the drill: every attempt, notes, drafts, mock exams. One localStorage key, survives reloads.
import { useSyncExternalStore } from 'react'

export type Mode = 'lekce' | 'dril' | 'pisemka'
export type Attempt = {
  t: number
  ok: boolean
  /** 0–1, for tasks with partial success */
  score?: number
  /** time spent, ms */
  ms: number
  hints: number
  /** the solution was shown */
  revealed?: boolean
  /** what was written (code, λ lines, text, chosen options) */
  answer: string
  mode: Mode
}
export type TaskState = { attempts: Attempt[]; note?: string; draft?: string; star?: boolean }
export type MockRun = {
  id: string
  mock: string
  startedAt: number
  /** ms already used before the last pause / reload */
  finishedAt?: number
  answers: Record<string, string>
  /** points per task, filled after submitting */
  points?: Record<string, number>
}
export type Data = { tasks: Record<string, TaskState>; mocks: MockRun[]; skipped: Record<string, true>; n: number }

const KEY = 'ppa-drill-v1'
const EMPTY: Data = { tasks: {}, mocks: [], skipped: {}, n: 0 }
const MAX_ATTEMPTS = 40

let data: Data | null = null
const subs = new Set<() => void>()

function read(): Data {
  if (data) return data
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<Data> | null
    data = { ...EMPTY, ...(raw && typeof raw === 'object' ? raw : {}) }
  } catch {
    data = { ...EMPTY }
  }
  return data
}
function write(next: Data) {
  data = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage unavailable: keep in memory */
  }
  subs.forEach((f) => f())
}
if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      data = null
      subs.forEach((f) => f())
    }
  })

const subscribe = (f: () => void) => {
  subs.add(f)
  return () => void subs.delete(f)
}
export const useData = () => useSyncExternalStore(subscribe, read, () => EMPTY)
export const getData = read

const NONE: TaskState = { attempts: [] }
export const taskState = (d: Data, id: string): TaskState => d.tasks[id] ?? NONE

function patchTask(id: string, p: Partial<TaskState>) {
  const d = read()
  write({ ...d, tasks: { ...d.tasks, [id]: { ...taskState(d, id), ...p } } })
}
export const setNote = (id: string, note: string) => patchTask(id, { note: note || undefined })
export const setDraft = (id: string, draft: string | undefined) => patchTask(id, { draft })
export const toggleStar = (id: string) => patchTask(id, { star: !taskState(read(), id).star })
export function addAttempt(id: string, a: Omit<Attempt, 't'>) {
  const d = read()
  const s = taskState(d, id)
  // `n` counts attempts of all tasks: the drill measures distance between repetitions with it.
  write({ ...d, n: d.n + 1, tasks: { ...d.tasks, [id]: { ...s, attempts: [...s.attempts, { ...a, t: Date.now() }].slice(-MAX_ATTEMPTS), draft: a.ok ? undefined : s.draft } } })
}
export function skipLesson(id: string) {
  const d = read()
  write({ ...d, skipped: { ...d.skipped, [id]: true } })
}
export function saveMock(run: MockRun) {
  const d = read()
  const i = d.mocks.findIndex((m) => m.id === run.id)
  write({ ...d, mocks: i < 0 ? [...d.mocks, run] : d.mocks.map((m, j) => (j === i ? run : m)) })
}
export function dropMock(id: string) {
  const d = read()
  write({ ...d, mocks: d.mocks.filter((m) => m.id !== id) })
}
export const exportData = () => JSON.stringify(read(), null, 1)
export function importData(json: string) {
  const x = JSON.parse(json) as Data
  if (!x || typeof x !== 'object' || typeof x.tasks !== 'object') throw new Error('Tohle není záloha postupu.')
  write({ ...EMPTY, ...x })
}
