import { useEffect, useMemo, useRef, useState } from 'react'
import { Blocks, DocHeader, Icon, Link, Page, PrevNext, plain, plural, readingMinutes, useProgressActions } from '@skripta/ui'
import { AREAS, KIND_LABEL, LESSONS, MOCKS, TASKS, lessonOf, lessonTasks, shortTitle, taskById } from './content'
import type { Area } from './content/types'
import { STATUS_LABEL, filterTasks, lessonState, mockDone, nextLesson, pick, totals, visibleTasks, type Filter, type Status } from './engine/progress'
import { exportData, getData, importData, skipLesson, taskState, useData } from './engine/store'
import { navigate } from './router'
import { StatusDot, TaskCard } from './components/TaskCard'
import { Mod } from './components/tasks'

export function useTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · BI-PPA` : 'BI-PPA · Dril na zkoušku'
  }, [title])
}
const areaLabel = (a: Area) => AREAS.find((x) => x.id === a)!.label

export function Meter({ n }: { n: Record<Status, number> }) {
  const all = n.new + n.bad + n.learning + n.known || 1
  const seg = (k: Status) => n[k] > 0 && <i key={k} className={k} style={{ flexGrow: n[k] / all }} title={`${STATUS_LABEL[k]}: ${n[k]}`} />
  return <span className="pp-meter">{(['known', 'learning', 'bad', 'new'] as const).map(seg)}</span>
}

// ---------------------------------------------------------------- home = course

export function Home() {
  useTitle('')
  const d = useData()
  const next = nextLesson(d)
  const started = Object.keys(d.tasks).length > 0
  const all = visibleTasks(d)
  const n = totals(d, all)
  return (
    <Page>
      <header className="sk-doc-h pp-home-h">
        <div>
          <p className="sk-eyebrow">BI-PPA · FIT ČVUT</p>
          <h1>Dril na zkoušku</h1>
          <p className="sk-lede">Krátká teorie, hned úlohy, a pak dokola, dokud to nenapíšeš z hlavy. Na zkoušce potřebuješ 32 bodů z 64 a třetinu z každé části.</p>
          <div className="sk-actions">
            {next && (
              <Link className="sk-btn" href={`/lekce/${next.id}`}>
                {started ? 'Pokračovat' : 'Začít'}: {next.title}
              </Link>
            )}
            {started && (
              <Link className="sk-btn ghost" href="/dril">
                Drilovat
              </Link>
            )}
          </div>
        </div>
        <figure className="pp-comic">
          <img
            src="https://imgs.xkcd.com/comics/haskell.png"
            srcSet="https://imgs.xkcd.com/comics/haskell_2x.png 2x"
            width={224}
            height={320}
            alt="Komiks xkcd: Kód v Haskellu prý zaručeně nemá vedlejší efekty. Protože ho nikdo nikdy nespustí?"
          />
          <figcaption>
            <a href="https://xkcd.com/1312/" target="_blank" rel="noreferrer">
              xkcd 1312
            </a>
          </figcaption>
        </figure>
      </header>
      {started && (
        <div className="pp-overview">
          <Meter n={n} />
          <p>
            {(['known', 'learning', 'bad', 'new'] as const).map((s) => (
              <Link key={s} href={`/ulohy?stav=${s}`} className={`pp-ov ${s}`}>
                <b>{n[s]}</b> {STATUS_LABEL[s].toLowerCase()}
              </Link>
            ))}
          </p>
        </div>
      )}
      {AREAS.map((a) => (
        <div key={a.id}>
          <h2>{a.label}</h2>
          <ol className="pp-lessons">
            {LESSONS.filter((l) => l.area === a.id).map((l) => {
              const s = lessonState(d, l.id)
              return (
                <li key={l.id} className={s.done ? 'done' : s.open ? '' : 'locked'}>
                  <Link href={`/lekce/${l.id}`}>
                    <span className="pp-l-ic">{s.done ? <Icon name="check" /> : LESSONS.filter((x) => x.area === a.id).indexOf(l) + 1}</span>
                    <span className="pp-l-t">
                      <b>{shortTitle(l.title)}</b>
                      <span>{l.goal}</span>
                    </span>
                    <span className="pp-l-n">
                      {s.open ? `${s.coreDone} / ${s.core}` : 'zamčeno'}
                      <span>{s.open ? 'klíčových' : 'nejdřív předchozí'}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </div>
      ))}
      <h2>Písemky nanečisto</h2>
      <MockList />
      <Backup />
    </Page>
  )
}

export function MockList() {
  const d = useData()
  return (
    <>
      <p>120 minut, 64 bodů, bez nápověd. První si dej, až budeš mít hotové klíčové úlohy ze všech částí.</p>
      <ul className="pp-lessons">
        {MOCKS.map((m) => {
          const run = [...d.mocks].reverse().find((r) => r.mock === m.id)
          const pts = run?.points && Object.values(run.points).reduce((x, y) => x + y, 0)
          return (
            <li key={m.id} className={pts !== undefined ? 'done' : ''}>
              <Link href={`/pisemka/${m.id}`}>
                <span className="pp-l-ic">{m.id}</span>
                <span className="pp-l-t">
                  <b>{m.title}</b>
                  <span>{plural(m.tasks.length, ['úloha', 'úlohy', 'úloh'])}</span>
                </span>
                <span className="pp-l-n">{pts !== undefined ? `${String(Math.round(pts * 10) / 10).replace('.', ',')} b.` : run ? (run.finishedAt ? 'k opravení' : 'rozepsaná') : ''}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </>
  )
}
export function MocksPage() {
  useTitle('Písemky')
  return (
    <Page>
      <DocHeader title="Písemky nanečisto" />
      <MockList />
    </Page>
  )
}

function Backup() {
  const [msg, setMsg] = useState('')
  const file = useRef<HTMLInputElement>(null)
  return (
    <details className="pp-backup">
      <summary>Záloha postupu</summary>
      <p>Postup se ukládá jen v tomhle prohlížeči.</p>
      <div className="pp-bar">
        <button
          type="button"
          className="sk-btn ghost sm"
          onClick={() => {
            const a = document.createElement('a')
            a.href = URL.createObjectURL(new Blob([exportData()], { type: 'application/json' }))
            a.download = `ppa-postup-${new Date().toISOString().slice(0, 10)}.json`
            a.click()
          }}
        >
          Stáhnout zálohu
        </button>
        <button type="button" className="sk-btn ghost sm" onClick={() => file.current?.click()}>
          Nahrát zálohu
        </button>
        <input
          ref={file}
          type="file"
          accept="application/json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            try {
              importData(await f.text())
              setMsg('Postup je nahraný.')
            } catch (x) {
              setMsg((x as Error).message)
            }
          }}
        />
        <span aria-live="polite">{msg}</span>
      </div>
    </details>
  )
}

// ---------------------------------------------------------------- lesson

export function LessonPage({ id }: { id: string }) {
  const d = useData()
  const { markRead } = useProgressActions()
  const l = LESSONS.find((x) => x.id === id)
  useTitle(l?.title ?? 'Lekce nenalezena')
  const s = l ? lessonState(d, l.id) : null
  // The sidebar tick comes from the shared "read" progress.
  useEffect(() => {
    if (l && s?.done) markRead(l.id)
  }, [l, s?.done, markRead])
  if (!l || !s) return <NotFound />
  const ts = lessonTasks(l.id)
  const i = LESSONS.indexOf(l)
  const link = (x?: (typeof LESSONS)[number]) => (x ? { href: `/lekce/${x.id}`, title: x.title } : null)
  const tasksMin = ts.length * 4
  return (
    <Page>
      <DocHeader
        eyebrow={areaLabel(l.area)}
        title={l.title}
        meta={[
          { icon: 'clock', label: `${readingMinutes(l.blocks)} min čtení` },
          { icon: 'steps', label: `${plural(ts.length, ['úloha', 'úlohy', 'úloh'])}, asi ${tasksMin} min` },
        ]}
      />
      <p className="sk-lede">{l.goal}</p>
      {!s.open ? (
        <div className="pp-lock">
          <p>
            <b>Nejdřív dodělej klíčové úlohy předchozí lekce.</b> Tahle na ni navazuje.
          </p>
          <div className="pp-bar">
            <Link className="sk-btn" href={`/lekce/${LESSONS[i - 1]!.id}`}>
              Zpět na předchozí lekci
            </Link>
            <button type="button" className="sk-btn ghost" onClick={() => skipLesson(l.id)}>
              Stejně otevřít
            </button>
          </div>
        </div>
      ) : (
        <>
          <Blocks blocks={l.blocks} secId={l.id} />
          <h2 id="ulohy">Úlohy</h2>
          <p className="pp-dim">
            Klíčové musíš dát bez nápovědy: {s.coreDone} z {s.core}.
          </p>
          {ts.map((t) => (
            <TaskCard key={t.id} task={t} mode="lekce" />
          ))}
          {s.done && (
            <div className="pp-lock ok">
              <p>
                <b>Lekce je hotová.</b> Zbylé úlohy se ti vrátí v drilu.
              </p>
              <div className="pp-bar">
                {LESSONS[i + 1] && (
                  <Link className="sk-btn" href={`/lekce/${LESSONS[i + 1]!.id}`}>
                    Další: {LESSONS[i + 1]!.title}
                  </Link>
                )}
                <Link className="sk-btn ghost" href={`/dril?lekce=${l.id}`}>
                  Drilovat tuhle lekci
                </Link>
              </div>
            </div>
          )}
        </>
      )}
      <PrevNext prev={link(LESSONS[i - 1])} next={link(LESSONS[i + 1])} />
    </Page>
  )
}

// ---------------------------------------------------------------- filters

const readFilter = (): Filter => {
  const q = new URLSearchParams(location.search)
  const f: Filter = { scope: q.get('vse') ? 'all' : 'open' }
  const [lekce, stav] = [q.get('lekce'), q.get('stav')]
  const oblasti = q.get('oblast')?.split(',') ?? []
  f.areas = AREAS.map((a) => a.id).filter((a) => oblasti.includes(a))
  if (lekce && LESSONS.some((l) => l.id === lekce)) f.lesson = lekce
  if (stav && stav in STATUS_LABEL) f.status = stav as Status
  if (q.get('hvezda')) f.star = true
  if (q.get('klicove')) f.core = true
  return f
}
const filterQuery = (f: Filter) => {
  const q = new URLSearchParams()
  if (f.areas?.length) q.set('oblast', f.areas.join(','))
  if (f.lesson) q.set('lekce', f.lesson)
  if (f.status) q.set('stav', f.status)
  if (f.star) q.set('hvezda', '1')
  if (f.core) q.set('klicove', '1')
  if (f.scope === 'all') q.set('vse', '1')
  const s = q.toString()
  return s ? `?${s}` : ''
}
function useFilter(path: string, scope: Filter['scope']) {
  const [f, setF] = useState<Filter>(() => ({ ...readFilter(), ...(scope === 'all' ? { scope } : {}) }))
  const set = (p: Partial<Filter>) => {
    const next = { ...f, ...p }
    if ('areas' in p) next.lesson = undefined
    setF(next)
    navigate(path + filterQuery(next), { replace: true, scroll: false })
  }
  return [f, set] as const
}

function Filters({ f, set, children }: { f: Filter; set: (p: Partial<Filter>) => void; children?: React.ReactNode }) {
  const on = (a: Area) => !!f.areas?.includes(a)
  const toggle = (a: Area) => set({ areas: AREAS.map((x) => x.id).filter((x) => (x === a ? !on(x) : on(x))) })
  return (
    <div className="sk-filters">
      <div className="sk-sel" role="group" aria-label="Téma, jde jich vybrat víc">
        Téma
        <div className="sk-seg">
          {AREAS.map((a) => (
            <button key={a.id} type="button" aria-pressed={on(a.id)} onClick={() => toggle(a.id)}>
              {a.label}
            </button>
          ))}
        </div>
      </div>
      <label className="sk-sel">
        Lekce
        <select value={f.lesson ?? ''} onChange={(e) => set({ lesson: e.target.value || undefined })}>
          <option value="">Všechny</option>
          {AREAS.filter((a) => !f.areas?.length || on(a.id)).map((a) => (
            <optgroup key={a.id} label={a.label}>
              {LESSONS.filter((l) => l.area === a.id).map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <label className="sk-sel">
        Stav
        <select value={f.status ?? ''} onChange={(e) => set({ status: (e.target.value || undefined) as Status | undefined })}>
          <option value="">Všechny</option>
          {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </label>
      <label className="pp-check">
        <input type="checkbox" checked={!!f.star} onChange={(e) => set({ star: e.target.checked || undefined })} /> Jen s hvězdičkou
      </label>
      {children}
    </div>
  )
}

// ---------------------------------------------------------------- drill

export function Drill() {
  useTitle('Dril')
  const d = useData()
  const [f, set] = useFilter('/dril', 'open')
  const pool = useMemo(() => filterTasks(getData(), f), [f, d.mocks, d.skipped])
  const [recent, setRecent] = useState<string[]>([])
  const [cur, setCur] = useState(() => pick(getData(), filterTasks(getData(), f), [])?.id ?? null)
  const [n, setN] = useState(0)
  const [count, setCount] = useState({ all: 0, ok: 0 })
  const [done, setDone] = useState(false)
  const change = (p: Partial<Filter>) => {
    set(p)
    const next = { ...f, ...p, ...('areas' in p ? { lesson: undefined } : {}) }
    setCur(pick(getData(), filterTasks(getData(), next), recent)?.id ?? null)
    setN((x) => x + 1)
  }
  const advance = () => {
    const r = cur ? [...recent, cur].slice(-200) : recent
    setRecent(r)
    setCur(pick(getData(), filterTasks(getData(), f), r)?.id ?? null)
    setN((x) => x + 1)
    setDone(false)
    window.scrollTo({ top: 0 })
  }
  // ⌘Enter runs the tests; once the task is finished, it goes on to the next one.
  const next = useRef(advance)
  next.current = advance
  useEffect(() => {
    if (!done) return
    const f = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || !(e.metaKey || e.ctrlKey)) return
      e.preventDefault()
      e.stopPropagation()
      next.current()
    }
    const t = setTimeout(() => window.addEventListener('keydown', f, true), 300)
    return () => (clearTimeout(t), window.removeEventListener('keydown', f, true))
  }, [done])
  const task = cur ? taskById(cur) : undefined
  return (
    <Page>
      <DocHeader title="Dril" meta={[{ icon: 'target', label: `Teď ${count.all}, z toho ${count.ok} správně` }]} />
      <Filters f={f} set={change}>
        <label className="pp-check">
          <input type="checkbox" checked={!!f.core} onChange={(e) => change({ core: e.target.checked || undefined })} /> Jen klíčové
        </label>
        <label className="pp-check">
          <input type="checkbox" checked={f.scope === 'all'} onChange={(e) => change({ scope: e.target.checked ? 'all' : 'open' })} /> I zamčené lekce
        </label>
      </Filters>
      <Meter n={totals(d, pool)} />
      {task ? (
        <TaskCard
          key={`${task.id}-${n}`}
          task={task}
          mode="dril"
          autoFocus
          onDone={(ok) => {
            setDone(ok)
            setCount((c) => ({ all: c.all + 1, ok: c.ok + (ok ? 1 : 0) }))
          }}
          footer={(finished) => (
            <>
              {done && <Mod />}
              <button type="button" className={finished ? 'sk-btn' : 'sk-lnk'} onClick={advance}>
                {finished ? 'Další úloha' : 'Přeskočit'}
              </button>
            </>
          )}
        />
      ) : (
        <p className="sk-empty">Tomuhle výběru neodpovídá žádná úloha. Uber nějaký filtr.</p>
      )}
      <p className="pp-dim">Co nedáš, vrátí se za chvíli. Co dáš třikrát po sobě bez nápovědy, uvidíš už jen zřídka.</p>
    </Page>
  )
}

// ---------------------------------------------------------------- bank

export function Bank() {
  useTitle('Úlohy')
  const d = useData()
  const [f, set] = useFilter('/ulohy', 'all')
  const [q, setQ] = useState('')
  const ts = filterTasks(d, f).filter((t) => !q.trim() || (t.title + ' ' + plain(t.prompt)).toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <Page>
      <DocHeader title="Úlohy" meta={[{ icon: 'bank', label: plural(ts.length, ['úloha', 'úlohy', 'úloh']) }]} />
      <Filters f={f} set={set}>
        <label className="sk-sel">
          Hledat
          <input className="pp-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="mergeSort" />
        </label>
      </Filters>
      {ts.length === 0 && <p className="sk-empty">Nic neodpovídá. Uber nějaký filtr.</p>}
      <ul className="pp-bank">
        {ts.map((t) => {
          const s = taskState(d, t.id)
          return (
            <li key={t.id}>
              <Link href={`/uloha/${t.id}`}>
                <span className="pp-b-t">
                  <b>{t.title}</b>
                  <span>{plain(t.prompt)}</span>
                  <span className="pp-b-m">
                    {lessonOf(t).title} · {KIND_LABEL[t.kind]}
                    {s.attempts.length ? ` · ${plural(s.attempts.length, ['pokus', 'pokusy', 'pokusů'])}` : ''}
                    {s.note ? ' · poznámka' : ''}
                    {s.star ? ' · ★' : ''}
                  </span>
                </span>
                <StatusDot id={t.id} />
              </Link>
            </li>
          )
        })}
      </ul>
      {MOCKS.some((m) => !mockDone(d, m.id)) && <p className="pp-dim">Úlohy z písemek se tu objeví, až si písemku dáš.</p>}
    </Page>
  )
}

export function TaskPage({ id }: { id: string }) {
  const t = taskById(id)
  useTitle(t?.title ?? 'Úloha nenalezena')
  const d = useData()
  if (!t || (t.mock && !mockDone(d, t.mock))) return <NotFound />
  const same = visibleTasks(d).filter((x) => x.lesson === t.lesson)
  const i = same.indexOf(t)
  const link = (x?: (typeof TASKS)[number]) => (x ? { href: `/uloha/${x.id}`, title: x.title } : null)
  return (
    <Page>
      <p className="pp-crumb">
        <Link className="sk-lnk" href="/ulohy">
          Úlohy
        </Link>{' '}
        <span className="pp-dim">/ {lessonOf(t).title}</span>
      </p>
      <TaskCard key={t.id} task={t} mode="dril" autoFocus />
      <PrevNext prev={link(same[i - 1])} next={link(same[i + 1])} />
    </Page>
  )
}

export function NotFound() {
  useTitle('Stránka nenalezena')
  return (
    <Page>
      <DocHeader title="Stránka nenalezena" />
      <p>
        <Link href="/">Zpět na kurz</Link>
      </p>
    </Page>
  )
}
