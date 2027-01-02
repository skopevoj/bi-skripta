// A task with everything around it: prompt, answer area, graded hints, solution, note, history of attempts.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Html, Icon, Link } from '@skripta/ui'
import { KIND_LABEL, lessonOf } from '../content'
import type { Task } from '../content/types'
import { KNOWN_AFTER, STATUS_LABEL, clean, status, streak } from '../engine/progress'
import { addAttempt, setDraft, setNote, taskState, toggleStar, useData, type Attempt, type Mode } from '../engine/store'
import { Answer, Solution, type Outcome } from './tasks'

const when = (t: number) => {
  const d = new Date(t)
  const today = new Date().toDateString() === d.toDateString()
  return (today ? 'dnes' : d.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' })) + ' ' + d.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' })
}
export const mmss = (ms: number) => {
  const s = Math.round(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function StatusDot({ id }: { id: string }) {
  const d = useData()
  const s = status(d, id)
  const k = streak(taskState(d, id).attempts)
  return (
    <span className={`pp-st ${s}`} title={STATUS_LABEL[s]}>
      {[0, 1, 2].slice(0, KNOWN_AFTER).map((i) => (
        <i key={i} className={i < k ? 'on' : ''} />
      ))}
      <span>{STATUS_LABEL[s]}</span>
    </span>
  )
}

export function TaskCard({ task, mode, onDone, footer, autoFocus }: { task: Task; mode: Mode; /** first success (or shown solution) */ onDone?: (ok: boolean) => void; footer?: (done: boolean) => ReactNode; autoFocus?: boolean }) {
  const d = useData()
  const st = taskState(d, task.id)
  const [hints, setHints] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [solved, setSolved] = useState(false)
  const [round, setRound] = useState(0)
  const [start, setStart] = useState<string | undefined>(st.draft)
  const t0 = useRef(Date.now())
  const lastBad = useRef('')
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    // Ticking lessons in the filter swaps the task; the focus has to stay in that menu.
    if (autoFocus && !document.activeElement?.closest('.pp-menu-p')) ref.current?.querySelector<HTMLElement>('.cm-content, .pp-lam input, textarea')?.focus({ preventScroll: true })
  }, [autoFocus, round])

  const attempt = useCallback(
    (o: Outcome) => {
      if (solved) return
      // The same wrong answer sent twice is one attempt.
      if (!o.ok && o.answer === lastBad.current) return
      lastBad.current = o.ok ? '' : o.answer
      addAttempt(task.id, { ok: o.ok, score: o.score, ms: Date.now() - t0.current, hints, revealed: revealed || undefined, answer: o.answer, mode })
      if (o.ok) {
        setSolved(true)
        onDone?.(true)
      }
    },
    [solved, task.id, hints, revealed, mode, onDone],
  )
  const reveal = () => {
    setRevealed(true)
    if (!solved) {
      addAttempt(task.id, { ok: false, ms: Date.now() - t0.current, hints, revealed: true, answer: st.draft ?? '', mode })
      onDone?.(false)
    }
  }
  const again = (text?: string) => {
    setDraft(task.id, undefined)
    setStart(text)
    setHints(0)
    setRevealed(false)
    setSolved(false)
    lastBad.current = ''
    t0.current = Date.now()
    setRound(round + 1)
  }
  const hasSolution = task.kind !== 'quiz' && task.kind !== 'theory'
  const failedOnce = st.attempts.some((a) => a.t >= t0.current && !a.ok)

  return (
    <article className="pp-task" ref={ref} id={task.id}>
      <header>
        <span className={`pp-kind ${task.kind}`}>{task.kind === 'haskell' ? 'Haskell' : task.kind === 'prolog' ? 'Prolog' : KIND_LABEL[task.kind]}</span>
        <h3>{task.title}</h3>
        {task.core && mode === 'lekce' && <span className="sk-badge">klíčová</span>}
        <StatusDot id={task.id} />
        <button type="button" className={`pp-star${st.star ? ' on' : ''}`} aria-pressed={!!st.star} aria-label="Označit hvězdičkou" title="Označit hvězdičkou" onClick={() => toggleStar(task.id)}>
          {st.star ? '★' : '☆'}
        </button>
      </header>
      <Html as="div" html={task.prompt} className="pp-prompt" />
      <Answer key={round} task={task} initial={start} onDraft={(s) => setDraft(task.id, s)} onAttempt={attempt} onHint={() => setHints((h) => h + 1)} />

      {hints > 0 && task.hints.length > 0 && (
        <ol className="pp-hints">
          {task.hints.slice(0, hints).map((h, i) => (
            <Html key={i} as="li" html={h} />
          ))}
        </ol>
      )}
      {(solved || revealed) && (
        <div className={`pp-after ${solved ? 'ok' : ''}`} aria-live="polite">
          {solved && (
            <p className="pp-after-h">
              <Icon name="check" /> <b>{hints || revealed ? 'Hotovo s nápovědou' : 'Hotovo bez nápovědy'}</b>
              <span>{mmss(st.attempts.at(-1)?.ms ?? 0)}</span>
            </p>
          )}
          {task.takeaway && <Html as="p" html={task.takeaway} />}
          {hasSolution && (
            <details open={revealed && !solved}>
              <summary>Vzorové řešení</summary>
              <Solution task={task} />
            </details>
          )}
          {revealed && !solved && <p className="pp-dim">Přečti si ho, zavři a napiš ho sám od začátku.</p>}
        </div>
      )}
      <footer className="pp-foot">
        {!solved && task.hints.length > 0 && hints < task.hints.length && (
          <button type="button" className="sk-lnk" onClick={() => setHints(hints + 1)}>
            <Icon name="bulb" /> Nápověda {hints + 1} z {task.hints.length}
          </button>
        )}
        {!solved && !revealed && hasSolution && (hints >= Math.min(2, task.hints.length) || failedOnce) && (
          <button type="button" className="sk-lnk" onClick={reveal}>
            Ukázat řešení
          </button>
        )}
        {(solved || revealed) && task.kind !== 'quiz' && task.kind !== 'theory' && (
          <button type="button" className={revealed && !solved ? 'sk-btn' : 'sk-lnk'} onClick={() => again()}>
            Napsat znovu od nuly
          </button>
        )}
        <span className="pp-sp" />
        {footer?.(solved || revealed)}
      </footer>
      <Extras task={task} attempts={st.attempts} note={st.note} onLoad={hasSolution ? again : undefined} mode={mode} />
    </article>
  )
}

function Extras({ task, attempts, note, onLoad, mode }: { task: Task; attempts: Attempt[]; note?: string; onLoad?: (text: string) => void; mode: Mode }) {
  const [text, setText] = useState(note ?? '')
  const l = lessonOf(task)
  return (
    <div className="pp-extras">
      <details open={!!note}>
        <summary>Moje poznámka{note ? '' : ' (žádná)'}</summary>
        <textarea value={text} rows={2} placeholder="Co si u téhle úlohy pamatovat" aria-label="Poznámka" onChange={(e) => (setText(e.target.value), setNote(task.id, e.target.value))} />
      </details>
      {attempts.length > 0 && (
        <details>
          <summary>Historie pokusů ({attempts.length})</summary>
          <ul className="pp-hist">
            {[...attempts].reverse().map((a) => (
              <li key={a.t}>
                <details>
                  <summary>
                    <Icon name={a.ok ? 'check' : 'x'} className={a.ok ? 'ok' : 'bad'} />
                    <span>{when(a.t)}</span>
                    <span>{mmss(a.ms)}</span>
                    <span className="pp-dim">
                      {a.revealed ? 'ukázané řešení' : a.hints ? `nápovědy: ${a.hints}` : clean(a) ? 'bez nápovědy' : a.score ? `${Math.round(a.score * 100)} %` : ''}
                      {a.mode === 'pisemka' ? ' · písemka' : ''}
                    </span>
                  </summary>
                  <pre>{a.answer || '(prázdné)'}</pre>
                  {onLoad && a.answer && task.kind !== 'quiz' && !(task.kind === 'lambda' && task.mode === 'errors') && (
                    <button type="button" className="sk-lnk" onClick={() => onLoad(a.answer)}>
                      Vrátit do editoru
                    </button>
                  )}
                </details>
              </li>
            ))}
          </ul>
        </details>
      )}
      {mode !== 'lekce' && (
        <Link className="sk-lnk" href={`/lekce/${l.id}`}>
          Teorie: {l.title}
        </Link>
      )}
    </div>
  )
}
