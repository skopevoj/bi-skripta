// Mock exam: 120 minutes, 64 points, no hints. Code is graded by tests, λ by the checker, theory by the student.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { CodeBlock, DocHeader, Html, Icon, Link, Page, plural } from '@skripta/ui'
import { MOCKS, PARTS, areaOf } from './content'
import type { Task } from './content/types'
import { addAttempt, dropMock, saveMock, useData, type MockRun } from './engine/store'
import { runHaskell, runProlog, type RunResult } from './engine/run'
import { CheatDialog } from './cheat'
import { Answer, LambdaErrors, RunView, Rubric, Solution, judgeBuild, judgeLines, mentioned } from './components/tasks'
import { NotFound, useTitle } from './pages'

const LIMIT = 120 * 60_000
const PAPER = '(na papíře)'
const half = (x: number) => Math.round(x * 2) / 2
const onPaper = (t: Task) => t.kind === 'theory' || (t.kind === 'lambda' && t.mode !== 'errors')

export function MockPage({ id }: { id: string }) {
  const d = useData()
  const m = MOCKS.find((x) => x.id === id)
  useTitle(m?.title ?? 'Písemka nenalezena')
  const run = [...d.mocks].reverse().find((r) => r.mock === id)
  const [again, setAgain] = useState(false)
  if (!m || !m.tasks.length) return <NotFound />
  if (run && !run.finishedAt) return <Running key={run.id} tasks={m.tasks} run={run} title={m.title} />
  if (run && !again) return <Results key={run.id} tasks={m.tasks} run={run} title={m.title} onAgain={() => setAgain(true)} />
  return (
    <Page>
      <DocHeader title={m.title} meta={[{ icon: 'timer', label: '120 min' }, { icon: 'target', label: '64 bodů' }]} />
      <p className="sk-lede">Udělej si z toho opravdovou zkoušku: dvě hodiny v kuse, papír, tužka, žádný telefon.</p>
      <ul>
        <li>Teorii a λ můžeš psát na papír a po odevzdání si je opravíš podle vzoru.</li>
        <li>Kód se počítá, jen když projde základními testy. Spustit je můžeš kdykoli.</li>
        <li>Prošel bys s 32 body, když máš aspoň třetinu z každé části.</li>
        <li>Rozdělení bodů je odhad, oficiálně známý je jen součet 64.</li>
      </ul>
      <table className="pp-parts">
        <tbody>
          {PARTS.map((p) => {
            const ts = m.tasks.filter((t) => p.areas.includes(areaOf(t)))
            return (
              <tr key={p.id}>
                <th>{p.label}</th>
                <td>{plural(ts.length, ['úloha', 'úlohy', 'úloh'])}</td>
                <td>{ts.reduce((s, t) => s + (t.points ?? 0), 0)} b.</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <button type="button" className="sk-btn" onClick={() => (setAgain(false), saveMock({ id: `${id}-${Date.now()}`, mock: id, startedAt: Date.now(), answers: {} }))}>
        Začít, čas poběží
      </button>
    </Page>
  )
}

function Running({ tasks, run, title }: { tasks: Task[]; run: MockRun; title: string }) {
  const [i, setI] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [ask, setAsk] = useState<'' | 'end' | 'drop'>('')
  const [cheat, setCheat] = useState(false)
  const [answers, setAnswers] = useState(run.answers)
  const left = Math.max(0, run.startedAt + LIMIT - now)
  const finish = useCallback(() => saveMock({ ...run, answers, finishedAt: Math.min(Date.now(), run.startedAt + LIMIT) }), [run, answers])
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (left === 0) finish()
  }, [left, finish])
  const put = (id: string, s: string) => {
    const a = { ...answers, [id]: s }
    setAnswers(a)
    saveMock({ ...run, answers: a })
  }
  const t = tasks[i]!
  const part = PARTS.find((p) => p.areas.includes(areaOf(t)))!
  const paper = answers[t.id] === PAPER
  const s = Math.ceil(left / 1000)
  // At the exam everything is in one file; here the code of the previous tasks is at hand to be copied.
  const before = t.kind === 'haskell' || t.kind === 'prolog' ? tasks.slice(0, i).filter((x) => x.kind === t.kind && answers[x.id]?.trim()) : []
  return (
    <Page>
      <h1 className="pp-mock-h">{title}</h1>
      <div className="sk-t-head">
        <span className={`sk-timer${left < 10 * 60_000 ? ' low' : ''}`} role="timer">
          {Math.floor(s / 3600)}:{String(Math.floor(s / 60) % 60).padStart(2, '0')}:{String(s % 60).padStart(2, '0')}
        </span>
        <div className="sk-tnav">
          {tasks.map((x, j) => (
            <button key={x.id} type="button" className={`${j === i ? 'cur' : ''}${answers[x.id]?.trim() ? ' ans' : ''}`} title={x.title} aria-label={`Úloha ${j + 1}: ${x.title}`} onClick={() => setI(j)}>
              {j + 1}
            </button>
          ))}
        </div>
        <button type="button" className="sk-lnk" onClick={() => setCheat(true)}>
          Tahák
        </button>
      </div>
      <article className="pp-task" key={t.id}>
        <header>
          <span className={`pp-kind ${t.kind}`}>{part.label}</span>
          <h3>
            {i + 1}. {t.title}
          </h3>
          <span className="sk-badge">{t.points} b.</span>
        </header>
        <Html as="div" html={t.prompt} className="pp-prompt" />
        {onPaper(t) && (
          <label className="pp-check">
            <input type="checkbox" checked={paper} onChange={(e) => put(t.id, e.target.checked ? PAPER : '')} /> Píšu na papír
          </label>
        )}
        {before.length > 0 && (
          <details className="pp-given">
            <summary>Můj kód z předchozích úloh</summary>
            {before.map((x) => (
              <CodeBlock key={x.id} code={answers[x.id]!} lang={x.kind} caption={`${tasks.indexOf(x) + 1}. ${x.title}`} />
            ))}
          </details>
        )}
        {!paper && <Answer task={t} exam initial={answers[t.id] || undefined} onDraft={(x) => put(t.id, x)} onAttempt={() => {}} />}
        <footer className="pp-foot">
          <button type="button" className="sk-lnk" disabled={i === 0} onClick={() => setI(i - 1)}>
            Předchozí
          </button>
          <span className="pp-sp" />
          {i < tasks.length - 1 && (
            <button type="button" className="sk-btn ghost" onClick={() => setI(i + 1)}>
              Další úloha
            </button>
          )}
        </footer>
      </article>
      <div className="pp-bar">
        {ask ? (
          <span className="sk-confirm">
            {ask === 'end' ? 'Opravdu odevzdat?' : 'Zahodit celou písemku?'}
            <button type="button" className="sk-btn sm" onClick={() => (ask === 'end' ? finish() : dropMock(run.id))}>
              {ask === 'end' ? 'Odevzdat' : 'Zahodit'}
            </button>
            <button type="button" className="sk-lnk" onClick={() => setAsk('')}>
              Zpět
            </button>
          </span>
        ) : (
          <>
            <button type="button" className="sk-btn" onClick={() => setAsk('end')}>
              Odevzdat písemku
            </button>
            <button type="button" className="sk-lnk" onClick={() => setAsk('drop')}>
              Zahodit
            </button>
          </>
        )}
      </div>
      <CheatDialog open={cheat} onClose={() => setCheat(false)} />
    </Page>
  )
}

type Grade = { points: number; run?: RunResult; note?: string }

function Results({ tasks, run, title, onAgain }: { tasks: Task[]; run: MockRun; title: string; onAgain: () => void }) {
  const saved = run.points
  const [auto, setAuto] = useState<Record<string, Grade>>({})
  const [self, setSelf] = useState<Record<string, number>>({})
  const [ticks, setTicks] = useState<Record<string, boolean[]>>(() => Object.fromEntries(tasks.flatMap((t) => (t.kind === 'theory' ? [[t.id, run.answers[t.id] === PAPER ? t.points_.map(() => false) : mentioned(t, run.answers[t.id] ?? '')]] : []))))
  const [progress, setProgress] = useState(0)
  const selfGraded = (t: Task) => t.kind === 'theory' || run.answers[t.id] === PAPER

  // Grade everything the computer can grade, one after another (one compiler instance).
  useEffect(() => {
    if (saved) return
    let off = false
    void (async () => {
      for (const t of tasks) {
        if (off) return
        if (!selfGraded(t)) {
          const g = await grade(t, run.answers[t.id] ?? '')
          if (off) return
          setAuto((a) => ({ ...a, [t.id]: g }))
        }
        setProgress((p) => p + 1)
      }
    })()
    return () => void (off = true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pts = (t: Task): number => {
    if (saved) return saved[t.id] ?? 0
    if (t.kind === 'theory') return half(((ticks[t.id] ?? []).filter(Boolean).length / t.points_.length) * (t.points ?? 0))
    if (selfGraded(t)) return self[t.id] ?? 0
    return auto[t.id]?.points ?? 0
  }
  const ready = saved || progress >= tasks.length
  const parts = PARTS.map((p) => {
    const ts = tasks.filter((t) => p.areas.includes(areaOf(t)))
    const max = ts.reduce((s, t) => s + (t.points ?? 0), 0)
    const got = ts.reduce((s, t) => s + pts(t), 0)
    return { ...p, max, got, ok: got >= max / 3 }
  })
  const total = parts.reduce((s, p) => s + p.got, 0)
  const max = parts.reduce((s, p) => s + p.max, 0)
  const passed = total >= max / 2 && parts.every((p) => p.ok)
  const save = () => {
    const points = Object.fromEntries(tasks.map((t) => [t.id, pts(t)]))
    saveMock({ ...run, points })
    for (const t of tasks) addAttempt(t.id, { ok: pts(t) >= (t.points ?? 0), score: pts(t) / (t.points || 1), ms: 0, hints: 0, answer: run.answers[t.id] ?? '', mode: 'pisemka' })
  }
  const used = useMemo(() => Math.round(((run.finishedAt ?? 0) - run.startedAt) / 60000), [run])
  const fmt = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',')
  return (
    <Page>
      <DocHeader title={`${title}: výsledek`} meta={[{ icon: 'timer', label: `${used} min ze 120` }]} />
      {!ready && (
        <p aria-live="polite">
          Opravuju {progress} z {tasks.length}…
        </p>
      )}
      <p className="sk-score">
        {fmt(total)} <small>/ {max}</small>
      </p>
      {ready && (
        <p className={`sk-verdict ${passed ? 'ok' : 'bad'}`}>
          <Icon name={passed ? 'check' : 'x'} /> <b>{passed ? 'S tímhle projdeš' : 'S tímhle neprojdeš'}</b>
          <span>{!parts.every((p) => p.ok) ? `chybí třetina z části ${parts.filter((p) => !p.ok).map((p) => p.label).join(', ')}` : total < max / 2 ? 'chybí body do 32' : ''}</span>
        </p>
      )}
      <table className="pp-parts">
        <tbody>
          {parts.map((p) => (
            <tr key={p.id} className={p.ok ? '' : 'bad'}>
              <th>{p.label}</th>
              <td>
                {fmt(p.got)} / {p.max}
              </td>
              <td>minimum {fmt(Math.ceil((p.max / 3) * 2) / 2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!saved && ready && <p>Teorii a to, co máš na papíře, si teď oprav sám podle vzoru. Pak výsledek ulož.</p>}
      {tasks.map((t, i) => (
        <article className="pp-task" key={t.id}>
          <header>
            <span className={`pp-kind ${t.kind}`}>{PARTS.find((p) => p.areas.includes(areaOf(t)))!.label}</span>
            <h3>
              {i + 1}. {t.title}
            </h3>
            <span className={`sk-badge${pts(t) >= (t.points ?? 0) ? ' ok' : ''}`}>
              {fmt(pts(t))} / {t.points} b.
            </span>
          </header>
          <Html as="div" html={t.prompt} className="pp-prompt" />
          {run.answers[t.id] && run.answers[t.id] !== PAPER && t.kind !== 'quiz' && !(t.kind === 'lambda' && t.mode === 'errors') && (
            <details>
              <summary>Tvoje odpověď</summary>
              <pre className="pp-term">{run.answers[t.id]}</pre>
            </details>
          )}
          {auto[t.id]?.note && <p className="pp-warn">{auto[t.id]!.note}</p>}
          {auto[t.id]?.run && <RunView r={auto[t.id]!.run!} />}
          {t.kind === 'theory' ? (
            <Rubric task={t} ticks={ticks[t.id] ?? []} onTick={saved ? undefined : (j) => setTicks({ ...ticks, [t.id]: ticks[t.id]!.map((x, k) => (k === j ? !x : x)) })} />
          ) : t.kind === 'lambda' && t.mode === 'errors' ? (
            <LambdaErrors task={t} initial={run.answers[t.id]} onDraft={() => {}} onAttempt={() => {}} locked reveal />
          ) : (
            <details open={selfGraded(t) && !saved}>
              <summary>Vzorové řešení</summary>
              <Solution task={t} />
            </details>
          )}
          {!saved && selfGraded(t) && t.kind !== 'theory' && (
            <label className="pp-range">
              Kolik bodů bys dostal?
              <input type="range" min={0} max={t.points} step={0.5} value={self[t.id] ?? 0} onChange={(e) => setSelf({ ...self, [t.id]: Number(e.target.value) })} />
              <b>{fmt(self[t.id] ?? 0)}</b>
            </label>
          )}
          {saved && (
            <Link className="sk-lnk" href={`/uloha/${t.id}`}>
              Procvičit znovu
            </Link>
          )}
        </article>
      ))}
      <div className="pp-bar">
        {!saved ? (
          <button type="button" className="sk-btn" disabled={!ready} onClick={save}>
            Uložit výsledek
          </button>
        ) : (
          <>
            <Link className="sk-btn" href="/dril?stav=bad">
              Drilovat, co nedávám
            </Link>
            <button type="button" className="sk-btn ghost" onClick={onAgain}>
              Napsat písemku znovu
            </button>
          </>
        )}
      </div>
    </Page>
  )
}

async function grade(t: Task, answer: string): Promise<Grade> {
  const max = t.points ?? 0
  if (!answer.trim()) return { points: 0, note: 'Bez odpovědi.' }
  if (t.kind === 'haskell' || t.kind === 'prolog') {
    let r: RunResult
    try {
      r = t.kind === 'haskell' ? await runHaskell(t, answer) : await runProlog(t, answer)
    } catch (e) {
      return { points: 0, note: (e as Error).message }
    }
    const basic = r.tests.length > 0 && r.tests.every((x) => x.pass || x.hidden)
    if (!basic) return { points: 0, run: r, note: r.tests.length ? 'Neprošly základní testy, u zkoušky by se úloha neuznala.' : 'Kód nejde spustit, u zkoušky by se úloha neuznala.' }
    return { points: half((max * r.tests.filter((x) => x.pass).length) / r.tests.length), run: r }
  }
  if (t.kind === 'lambda') {
    if (t.mode === 'reduce') {
      const j = judgeLines(t, answer.split('\n'))
      if (j.done) return { points: max }
      const bad = j.states.find((s) => s && !s.ok)
      return { points: half((max / 2) * Math.min(1, j.valid / (t.steps.length - 1))), note: bad ? bad.note : 'Vyhodnocení není dotažené do konce.' }
    }
    if (t.mode === 'build') {
      const j = judgeBuild(t, answer)
      return { points: j.ok ? max : 0, note: j.ok ? undefined : (j.error ?? 'Pro některé vstupy to vrací něco jiného.') }
    }
    const sel = answer.split(',').filter(Boolean).map(Number)
    const wrong = t.lines.flatMap((l, i) => (l.why ? [i] : []))
    const hit = sel.filter((i) => wrong.includes(i)).length
    return { points: half(Math.max(0, (max * (hit - (sel.length - hit))) / wrong.length)) }
  }
  return { points: 0 }
}
