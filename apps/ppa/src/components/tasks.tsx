// One answer area per task kind. Each reports finished attempts through `onAttempt`.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { CodeBlock, Html, Icon } from '@skripta/ui'
import type { HaskellTask, LambdaTask, PrologTask, QuizTask, Task, TheoryTask } from '../content/types'
import { template } from '../engine/haskell'
import { checkStep, hasMacro, hasRedex, parse, reached, show, suggest, type Env } from '../engine/lambda'
import { runChecks } from '../engine/lambdaVerify'
import { runHaskell, runProlog, warmUp, type RunResult } from '../engine/run'
import { CodeEditor, type EditorHandle } from './CodeEditor'

export type Outcome = { ok: boolean; score: number; answer: string }
export type AnswerProps<T extends Task = Task> = {
  task: T
  /** Text to start with (draft or an older attempt). */
  initial?: string
  onDraft: (s: string) => void
  /** The student asked for a check; the attempt is recorded by the caller. */
  onAttempt: (o: Outcome) => void
  /** A hint-like action inside the answer area (λ "next step"). */
  onHint?: () => void
  /** Mock exam: only basic tests, nothing is given away. */
  exam?: boolean
  /** Finished: inputs are locked. */
  locked?: boolean
}

export const Mod = () => <kbd className="pp-kbd">{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'}↵</kbd>

// ---------------------------------------------------------------- code

export function CodeAnswer({ task, initial, onDraft, onAttempt, exam }: AnswerProps<HaskellTask | PrologTask>) {
  const ed = useRef<EditorHandle | null>(null)
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState<RunResult | null>(null)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    warmUp(task.kind)
    return () => void (alive.current = false)
  }, [task.kind])
  const run = async () => {
    if (busy || !ed.current) return
    const code = ed.current.get()
    setBusy(true)
    let r: RunResult
    try {
      r = task.kind === 'haskell' ? await runHaskell(task, code, exam ? 'visible' : 'all') : await runProlog(task, code, exam ? 'visible' : 'all')
    } catch (e) {
      r = { ok: false, tests: [], ms: 0, error: { text: (e as Error).message } }
    }
    if (!alive.current) return
    setBusy(false)
    setRes(r)
    ed.current?.mark([r.error?.line, ...(r.warnings ?? []).map((w) => w.line)].filter((x): x is number => !!x))
    const passed = r.tests.filter((t) => t.pass).length
    onAttempt({ ok: r.ok, score: r.tests.length ? passed / r.tests.length : 0, answer: code })
  }
  const given = task.kind === 'haskell' ? template(task) : task.given
  return (
    <div className="pp-code">
      {given && (
        <details className="pp-given" open={task.kind === 'prolog' || !!task.given}>
          <summary>{task.kind === 'haskell' ? (task.given ? 'Šablona a připravený kód' : 'Šablona (List, map, filter, foldr, foldl)') : 'Připravený kód'}</summary>
          <CodeBlock code={task.kind === 'haskell' && task.given ? task.given : given} lang={task.kind} actions={false} />
        </details>
      )}
      <CodeEditor initial={initial ?? task.starter} lang={task.kind} onRun={() => void run()} onChange={onDraft} handle={ed} />
      <div className="pp-bar">
        <button type="button" className="sk-btn" onClick={() => void run()} disabled={busy}>
          <Icon name="play" /> {busy ? 'Běží…' : exam ? 'Základní testy' : 'Spustit testy'}
        </button>
        <Mod />
        <span className="pp-sp" />
        <button type="button" className="sk-lnk" onClick={() => (ed.current?.set(task.starter), setRes(null), ed.current?.focus())}>
          Začít znovu
        </button>
      </div>
      <div aria-live="polite">{res && <RunView r={res} />}</div>
    </div>
  )
}

export function RunView({ r }: { r: RunResult }) {
  const bad = r.tests.filter((t) => !t.pass)
  const shown = r.tests.filter((t) => !t.skipped && (!t.hidden || !t.pass))
  const skipped = r.tests.filter((t) => t.skipped).length
  return (
    <div className={`pp-run ${r.ok ? 'ok' : 'bad'}`}>
      {r.error && (
        <div className="pp-err">
          <p className="pp-err-h">
            <Icon name="warn" /> <b>{r.error.line ? `Chyba na řádku ${r.error.line}` : 'Kód nejde spustit'}</b>
          </p>
          {r.error.tip && <p>{r.error.tip}</p>}
          <pre>{r.error.text}</pre>
        </div>
      )}
      {r.tests.length > 0 && (
        <>
          <p className="pp-run-h">
            <Icon name={r.ok ? 'check' : 'x'} /> <b>{r.ok ? 'Všechny testy prošly' : `Neprošlo ${bad.length} z ${r.tests.length}`}</b>
          </p>
          <ul className="pp-tests">
            {shown.map((t, i) => (
              <li key={i} className={t.pass ? 'ok' : 'bad'}>
                <Icon name={t.pass ? 'check' : 'x'} />
                <div>
                  <code>{t.label}</code>
                  {t.pass ? (
                    <span className="pp-got">{t.got}</span>
                  ) : (
                    <dl>
                      <dt>čekám</dt>
                      <dd>{t.expect}</dd>
                      <dt>mám</dt>
                      <dd>{t.got}</dd>
                    </dl>
                  )}
                  {t.warn && <span className="pp-warn">{t.warn}</span>}
                </div>
              </li>
            ))}
          </ul>
          {skipped > 0 && <p className="pp-dim">Další testy se kvůli tomu nespustily ({skipped}).</p>}
        </>
      )}
      {r.warnings?.map((w, i) => (
        <p key={i} className="pp-warn">
          {w.line ? `Řádek ${w.line}: ` : ''}
          {w.text} {w.tip}
        </p>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- λ

const lam = (s: string) => s.replace(/\\/g, 'λ')
const envOf = (t: LambdaTask): Env => ({ macros: t.macros, symbolic: t.symbolic })
type LineState = { ok: boolean; note: string } | null

export function judgeLines(t: Extract<LambdaTask, { mode: 'reduce' }>, lines: string[]): { states: LineState[]; done: boolean; valid: number } {
  const env = envOf(t)
  const states: LineState[] = []
  let prev = parse(t.start)
  let done = false
  let valid = 0
  for (const l of lines) {
    if (!l.trim()) {
      states.push(null)
      continue
    }
    try {
      const cur = parse(l)
      const r = checkStep(prev, cur, env, t.order)
      states.push({ ok: r.ok, note: r.note })
      if (!r.ok) break
      prev = cur
      valid++
      done = reached(cur, parse(t.goal), env)
    } catch (e) {
      states.push({ ok: false, note: (e as Error).message })
      break
    }
  }
  return { states, done, valid }
}

export function LambdaReduce({ task, initial, onDraft, onAttempt, onHint, exam, locked }: AnswerProps<Extract<LambdaTask, { mode: 'reduce' }>>) {
  const [lines, setLines] = useState<string[]>(() => {
    const l = (initial ?? '').split('\n')
    return l.length ? l : ['']
  })
  const [checked, setChecked] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const { states, done } = useMemo(() => judgeLines(task, lines), [task, lines])
  const failed = states.findIndex((s) => s && !s.ok)
  const reported = useRef('')
  const update = (next: string[]) => {
    setLines(next)
    onDraft(next.join('\n'))
  }
  const focus = (i: number) => requestAnimationFrame(() => box.current?.querySelectorAll('input')[i]?.focus())
  const report = (ok: boolean, answer: string) => {
    if (reported.current === answer) return
    reported.current = answer
    onAttempt({ ok, score: ok ? 1 : 0, answer })
  }
  const commit = (i: number) => {
    setChecked(Math.max(checked, i + 1))
    const s = states[i]
    if (!s) return
    if (exam) {
      if (i === lines.length - 1) (update([...lines, '']), focus(i + 1))
      return
    }
    const upto = lines.slice(0, i + 1)
    if (!s.ok) return report(false, upto.join('\n'))
    if (done && lines.slice(i + 1).every((l) => !l.trim())) return report(true, upto.join('\n'))
    if (i === lines.length - 1) update([...lines, ''])
    focus(i + 1)
  }
  const key = (e: KeyboardEvent<HTMLInputElement>, i: number) => {
    if (e.key === 'Enter') (e.preventDefault(), commit(i))
    else if (e.key === 'Backspace' && !lines[i] && lines.length > 1) {
      e.preventDefault()
      update(lines.filter((_, j) => j !== i))
      setChecked(Math.min(checked, i))
      focus(Math.max(0, i - 1))
    } else if (e.key === 'ArrowUp') focus(i - 1)
    else if (e.key === 'ArrowDown') focus(i + 1)
  }
  const next = () => {
    const good = failed >= 0 ? lines.slice(0, failed) : lines.filter((l) => l.trim())
    const s = suggest(parse(good.at(-1) ?? task.start), envOf(task), task.order)
    if (!s) return
    onHint?.()
    update([...good, s, ''])
    setChecked(good.length + 1)
    focus(good.length + 1)
  }
  return (
    <div className="pp-lam" ref={box}>
      <div className="pp-lam-start">
        <span className="pp-ln">0</span>
        <code>{task.start}</code>
      </div>
      {lines.map((l, i) => {
        const s = i < checked && !exam ? states[i] : null
        return (
          <div key={i} className={`pp-lam-row${s ? (s.ok ? ' ok' : ' bad') : ''}`}>
            <span className="pp-ln">{i + 1}</span>
            <input
              value={l}
              disabled={locked}
              onChange={(e) => {
                update(lines.map((x, j) => (j === i ? lam(e.target.value) : x)))
                if (checked > i) setChecked(i)
              }}
              onKeyDown={(e) => key(e, i)}
              placeholder={i === 0 ? 'další krok, Enter ho zkontroluje' : ''}
              aria-label={`Řádek ${i + 1}`}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
            />
            {s && <span className="pp-lam-note">{s.note}</span>}
          </div>
        )
      })}
      {!locked && (
        <div className="pp-bar">
          <LambdaKeys root={box} />
          <span className="pp-sp" />
          {!exam && (
            <button type="button" className="sk-lnk" onClick={next}>
              Ukázat další krok
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** Buttons that insert λ and brackets at the cursor (phones, and keyboards without a backslash). */
function LambdaKeys({ root }: { root: React.RefObject<HTMLElement | null> }) {
  const last = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null)
  useEffect(() => {
    const el = root.current
    const f = (e: Event) => void (e.target instanceof HTMLInputElement && (last.current = e.target))
    el?.addEventListener('focusin', f)
    return () => el?.removeEventListener('focusin', f)
  }, [root])
  const put = (s: string) => {
    const i = last.current ?? root.current?.querySelector('input:not(:disabled)')
    if (!(i instanceof HTMLInputElement)) return
    const at = i.selectionStart ?? i.value.length
    const v = i.value.slice(0, at) + s + i.value.slice(i.selectionEnd ?? at)
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(i, v)
    i.dispatchEvent(new Event('input', { bubbles: true }))
    i.focus()
    requestAnimationFrame(() => i.setSelectionRange(at + s.length, at + s.length))
  }
  return (
    <span className="pp-keys">
      {['λ', '.', '(', ')'].map((k) => (
        <button key={k} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => put(k)} aria-label={`Vložit ${k}`}>
          {k}
        </button>
      ))}
    </span>
  )
}

export function judgeBuild(t: Extract<LambdaTask, { mode: 'build' }>, src: string): { ok: boolean; error?: string; checks: { apply: string; expect: string; ok: boolean }[] } {
  try {
    const term = parse(src)
    const checks = runChecks(t, term)
    if (t.normal && hasMacro(term)) return { ok: false, error: 'Zbylo makro nebo číslo. V normálním tvaru musí být všechno rozepsané.', checks }
    if (t.normal && hasRedex(term)) return { ok: false, error: 'Není to normální tvar, uvnitř je ještě co redukovat.', checks }
    return { ok: checks.every((c) => c.ok), checks }
  } catch (e) {
    return { ok: false, error: (e as Error).message, checks: [] }
  }
}

export function LambdaBuild({ task, initial, onDraft, onAttempt, exam, locked }: AnswerProps<Extract<LambdaTask, { mode: 'build' }>>) {
  const [v, setV] = useState(initial ?? '')
  const [r, setR] = useState<ReturnType<typeof judgeBuild> | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const check = () => {
    if (!v.trim()) return
    const x = judgeBuild(task, v)
    setR(x)
    onAttempt({ ok: x.ok, score: x.ok ? 1 : 0, answer: v })
  }
  return (
    <div className="pp-lam" ref={box}>
      <div className={`pp-lam-row${r && !exam ? (r.ok ? ' ok' : ' bad') : ''}`}>
        <input
          value={v}
          disabled={locked}
          placeholder="λ…"
          aria-label="Výraz"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          onChange={(e) => (setV(lam(e.target.value)), onDraft(lam(e.target.value)), setR(null))}
          onKeyDown={(e) => e.key === 'Enter' && !exam && (e.preventDefault(), check())}
        />
      </div>
      {!locked && (
        <div className="pp-bar">
          {!exam && (
            <button type="button" className="sk-btn" onClick={check} disabled={!v.trim()}>
              Zkontrolovat
            </button>
          )}
          <LambdaKeys root={box} />
        </div>
      )}
      {r && !exam && (
        <div aria-live="polite" className={`pp-run ${r.ok ? 'ok' : 'bad'}`}>
          {r.error && <p className="pp-run-h"><Icon name="x" /> <b>{r.error}</b></p>}
          {r.checks.length > 0 && (
            <ul className="pp-tests">
              {r.checks.map((c, i) => (
                <li key={i} className={c.ok ? 'ok' : 'bad'}>
                  <Icon name={c.ok ? 'check' : 'x'} />
                  <div>
                    <code>{c.apply.replace('ANSWER', 'tvoje')}</code> <span className="pp-got">má být {c.expect}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

export function LambdaErrors({ task, initial, onDraft, onAttempt, exam, locked, reveal }: AnswerProps<Extract<LambdaTask, { mode: 'errors' }>> & { reveal?: boolean }) {
  const [sel, setSel] = useState<number[]>(() => (initial ? initial.split(',').filter(Boolean).map(Number) : []))
  const [checked, setChecked] = useState(false)
  const showAll = reveal || (checked && !exam)
  const toggle = (i: number) => {
    const n = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i].sort((a, b) => a - b)
    setSel(n)
    setChecked(false)
    onDraft(n.join(','))
  }
  const wrong = task.lines.flatMap((l, i) => (l.why ? [i] : []))
  const ok = wrong.length === sel.length && wrong.every((i) => sel.includes(i))
  return (
    <div className="pp-lam">
      <div className="pp-lam-start">
        <span className="pp-ln">0</span>
        <code>{task.start}</code>
      </div>
      {task.lines.map((l, i) => {
        const on = sel.includes(i)
        const cls = showAll ? (l.why ? (on ? ' hit' : ' miss') : on ? ' false' : '') : on ? ' on' : ''
        return (
          <div key={i} className={`pp-errline${cls}`}>
            <button type="button" aria-pressed={on} disabled={locked || showAll} onClick={() => toggle(i)}>
              <span className="pp-ln">{i + 1}</span>
              <code>{l.term}</code>
              <span className="pp-errtag">{showAll ? (l.why ? (on ? 'chyba, našel jsi ji' : 'přehlédnutá chyba') : on ? 'tohle platí' : '') : on ? 'chyba' : ''}</span>
            </button>
            {showAll && l.why && <Html as="p" html={l.why} className="pp-errwhy" />}
          </div>
        )
      })}
      {!locked && !exam && !showAll && (
        <div className="pp-bar">
          <button type="button" className="sk-btn" disabled={!sel.length} onClick={() => (setChecked(true), onAttempt({ ok, score: ok ? 1 : 0, answer: sel.join(',') }))}>
            Zkontrolovat
          </button>
          <span className="pp-dim">Klikni na řádky, které neplynou z předchozího.</span>
        </div>
      )}
      {showAll && !reveal && !ok && (
        <button type="button" className="sk-lnk" onClick={() => (setChecked(false), setSel([]))}>
          Zkusit znovu
        </button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- theory

const strip = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
export const mentioned = (t: TheoryTask, text: string) => {
  const x = strip(text)
  return t.points_.map((p) => p.keys.some((k) => x.includes(strip(k))))
}

export function TheoryAnswer({ task, initial, onDraft, onAttempt, exam, locked }: AnswerProps<TheoryTask>) {
  const [text, setText] = useState(initial ?? '')
  const [ticks, setTicks] = useState<boolean[] | null>(null)
  const [saved, setSaved] = useState(false)
  const n = ticks?.filter(Boolean).length ?? 0
  const need = Math.ceil(task.points_.length * 0.8)
  const save = () => {
    setSaved(true)
    onAttempt({ ok: n >= need, score: n / task.points_.length, answer: text })
  }
  return (
    <div className="pp-theory">
      <textarea
        value={text}
        disabled={locked || !!ticks}
        rows={6}
        placeholder={exam ? 'Odpověz jako na papír.' : 'Napiš odpověď zpaměti. Stačí heslovitě, ale přesně.'}
        aria-label="Odpověď"
        onChange={(e) => (setText(e.target.value), onDraft(e.target.value))}
        onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !exam && !ticks && setTicks(mentioned(task, text))}
      />
      {!exam && !ticks && (
        <div className="pp-bar">
          <button type="button" className="sk-btn" onClick={() => setTicks(mentioned(task, text))}>
            Porovnat se vzorem
          </button>
          <Mod />
          <span className="pp-dim">Odpověděl sis nahlas? Klikni i s prázdným polem.</span>
        </div>
      )}
      {ticks && (
        <Rubric task={task} ticks={ticks} onTick={saved ? undefined : (i) => setTicks(ticks.map((x, j) => (j === i ? !x : x)))}>
          {saved ? (
            <button type="button" className="sk-lnk" onClick={() => (setTicks(null), setSaved(false), setText(''), onDraft(''))}>
              Napsat znovu
            </button>
          ) : (
            <button type="button" className="sk-btn" onClick={save}>
              Uložit: měl jsem {n} z {task.points_.length}
            </button>
          )}
        </Rubric>
      )}
    </div>
  )
}

export function Rubric({ task, ticks, onTick, children }: { task: TheoryTask; ticks: boolean[]; onTick?: (i: number) => void; children?: ReactNode }) {
  return (
    <div className="pp-rubric">
      <p className="sk-label">Vzorová odpověď</p>
      <Html as="div" html={task.model} className="pp-model" />
      <p className="sk-label">Co v ní musí být</p>
      <ul>
        {task.points_.map((p, i) => (
          <li key={i}>
            <label className={ticks[i] ? 'on' : ''}>
              <input type="checkbox" checked={!!ticks[i]} disabled={!onTick} onChange={() => onTick?.(i)} />
              <span>{p.text}</span>
            </label>
          </li>
        ))}
      </ul>
      {onTick && <p className="pp-dim">Předvyplněno podle klíčových slov. Oprav to podle pravdy.</p>}
      <div className="pp-bar">{children}</div>
    </div>
  )
}

// ---------------------------------------------------------------- quiz

/** Options in a stable random order, so the position is not what gets remembered. */
function shuffled(t: QuizTask, seed: number) {
  const idx = t.options.map((_, i) => i)
  let s = seed || 1
  for (let i = idx.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    const j = s % (i + 1)
    ;[idx[i], idx[j]] = [idx[j]!, idx[i]!]
  }
  return idx
}

export function QuizAnswer({ task, onAttempt }: AnswerProps<QuizTask>) {
  const [round, setRound] = useState(() => (Date.now() % 9973) + 1)
  const order = useMemo(() => shuffled(task, round), [task, round])
  const [sel, setSel] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const many = task.options.filter((o) => o.ok).length > 1
  const ok = task.options.every((o, i) => o.ok === sel.includes(i))
  const check = () => {
    setDone(true)
    onAttempt({ ok, score: ok ? 1 : 0, answer: sel.map((i) => task.options[i]!.text.replace(/<[^>]+>/g, '')).join(' | ') })
  }
  return (
    <div className="pp-quiz">
      <p className="pp-dim">{many ? 'Správných je víc.' : 'Vyber všechny správné, může být i jen jedna.'}</p>
      <ul className="sk-opts">
        {order.map((i) => {
          const o = task.options[i]!
          const on = sel.includes(i)
          const cls = done ? `${o.ok ? 'right' : 'wrong'} ${on ? 'picked' : o.ok ? 'missed' : 'neutral'}` : ''
          return (
            <li key={i}>
              <button type="button" className={`sk-opt ${cls}`} aria-pressed={on} disabled={done} onClick={() => setSel(on ? sel.filter((x) => x !== i) : [...sel, i])}>
                <span className="sk-chk">
                  <Icon name="check" />
                </span>
                <span className="sk-ot">
                  <Html as="span" html={o.text} />
                  {done && <Html as="span" html={o.why} className="pp-why" />}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <div className="pp-bar">
        {done ? (
          !ok && (
            <button type="button" className="sk-btn ghost" onClick={() => (setDone(false), setSel([]), setRound(round + 1))}>
              Zkusit znovu
            </button>
          )
        ) : (
          <button type="button" className="sk-btn" disabled={!sel.length} onClick={check}>
            Zkontrolovat
          </button>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- solution

export function Solution({ task }: { task: Task }) {
  switch (task.kind) {
    case 'haskell':
    case 'prolog':
      return <CodeBlock code={task.solution} lang={task.kind} actions={false} />
    case 'theory':
      return <Html as="div" html={task.model} className="pp-model" />
    case 'quiz':
      return null
    case 'lambda':
      if (task.mode === 'reduce')
        return (
          <ol className="pp-steps" start={0}>
            {task.steps.map((s, i) => (
              <li key={i}>
                <code>{s}</code>
              </li>
            ))}
          </ol>
        )
      if (task.mode === 'build') return <pre className="pp-term">{show(parse(task.solution))}</pre>
      return (
        <ul>
          {task.lines.map((l, i) => l.why && <Html key={i} as="li" html={`<strong>Řádek ${i + 1}:</strong> ${l.why}`} />)}
        </ul>
      )
  }
}

export function Answer(p: AnswerProps) {
  const t = p.task
  if (t.kind === 'haskell' || t.kind === 'prolog') return <CodeAnswer {...p} task={t} />
  if (t.kind === 'theory') return <TheoryAnswer {...p} task={t} />
  if (t.kind === 'quiz') return <QuizAnswer {...p} task={t} />
  if (t.mode === 'reduce') return <LambdaReduce {...p} task={t} />
  if (t.mode === 'build') return <LambdaBuild {...p} task={t} />
  return <LambdaErrors {...p} task={t} />
}
