// Runs student code in the browser, each language in its own worker: Haskell in MicroHs, Prolog in SWI-Prolog.
import type { HaskellTask, PrologTask } from '../content/types'
import { buildProgram, parseOutput } from './haskell'
import { judge, showExpect, type PlRaw } from './prolog'

export type TestResult = { label: string; expect: string; got: string; pass: boolean; hidden?: boolean; warn?: string; skipped?: boolean }
export type RunResult = {
  ok: boolean
  /** Compilation / loading problem; no tests ran. */
  error?: { text: string; line?: number; tip?: string }
  /** Warnings that did not stop the program (Prolog singletons…). */
  warnings?: { text: string; line?: number; tip?: string }[]
  tests: TestResult[]
  ms: number
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '') + '/runtime/'

// ---------------------------------------------------------------- Haskell

type HsMsg = { src?: 'hs'; key?: string; type: 'ready' | 'fail' | 'out' | 'done'; id?: number; text?: string; error?: string | null; output?: string }
class HsRunner {
  private w: Worker | null = null
  private frame: HTMLIFrameElement | null = null
  private key = ''
  private ready: Promise<void> | null = null
  private onMsg: ((m: HsMsg) => void) | null = null
  private n = 0
  /** Browsers without JSPI cannot start MicroHs in a worker; they use a hidden iframe instead. */
  private useFrame = false

  constructor() {
    window.addEventListener('message', (e: MessageEvent<HsMsg>) => {
      if (e.origin === location.origin && e.data?.src === 'hs' && e.data.key === this.key) this.onMsg?.(e.data)
    })
  }
  boot(): Promise<void> {
    if (this.ready) return this.ready
    const start = () =>
      new Promise<void>((res, rej) => {
        const fail = (m?: string | null) => (clearTimeout(to), rej(new Error(m || 'Kompilátor Haskellu se nenačetl.')))
        const to = setTimeout(() => fail(), 40000)
        this.onMsg = (m) => {
          if (m.type === 'ready') (clearTimeout(to), res())
          if (m.type === 'fail') fail(m.error)
        }
        if (this.useFrame) {
          this.key = 'k' + ++this.n
          const f = document.createElement('iframe')
          f.title = 'Kompilátor Haskellu'
          f.style.display = 'none'
          f.src = `${BASE}hs-frame.html#${this.key}`
          this.frame = f
          document.body.append(f)
        } else {
          const w = new Worker(`${BASE}hs-worker.js`)
          w.onmessage = (e: MessageEvent<HsMsg>) => this.w === w && this.onMsg?.(e.data)
          w.onerror = (e) => fail(e.message)
          this.w = w
        }
      })
    this.ready = start().catch((e: Error) => {
      if (this.useFrame) throw e
      this.stop()
      this.useFrame = true
      return start()
    })
    this.ready.catch(() => this.kill())
    return this.ready
  }
  private stop() {
    this.w?.terminate()
    this.w = null
    this.frame?.remove()
    this.frame = null
  }
  kill() {
    this.stop()
    this.ready = null
  }
  async run(code: string, limit: number): Promise<{ out: string; error: string | null; timeout: boolean }> {
    await this.boot()
    return new Promise((res) => {
      let out = ''
      const id = ++this.n
      const restart = () => {
        this.kill()
        void this.boot().catch(() => {})
      }
      const to = setTimeout(() => (restart(), res({ out, error: null, timeout: true })), limit)
      this.onMsg = (m) => {
        if (m.type === 'out') out += m.text ?? ''
        if (m.type === 'fail') (clearTimeout(to), restart(), res({ out, error: m.error || 'Program spadl.', timeout: false }))
        if (m.type === 'done' && m.id === id) (clearTimeout(to), res({ out: m.output || out, error: m.error ?? null, timeout: false }))
      }
      if (this.useFrame) this.frame!.contentWindow!.postMessage({ src: 'ppa', id, code }, location.origin)
      else this.w!.postMessage({ id, code })
    })
  }
}
let hs: HsRunner | null = null
const haskellRunner = () => (hs ??= new HsRunner())
/** Load the compiler ahead of the first run. */
export const warmUp = (kind: 'haskell' | 'prolog') => void (kind === 'haskell' ? haskellRunner().boot() : prologRunner().boot()).catch(() => {})

/** Czech explanation of the usual compiler messages. */
function hsTip(msg: string): string | undefined {
  let m: RegExpExecArray | null
  if ((m = /undefined value: (\S+)/.exec(msg))) return `Jméno „${m[1]}“ nikde není definované. Překlep, chybějící argument vlevo od =, nebo zakázaná knihovní funkce, kterou si musíš napsat.`
  if ((m = /undefined type: (\S+)/.exec(msg))) return `Typ „${m[1]}“ neexistuje. Typy začínají velkým písmenem, typové proměnné malým.`
  if (/undefined constructor|undefined data/i.test(msg)) return 'Neznámý konstruktor. Seznam má jen Nil a Cons.'
  if (/found eof|unexpected|syntax|parse/i.test(msg)) return 'Syntaktická chyba. Zkontroluj závorky, odsazení větví case pod sebou, šipku -> a jestli má if i else.'
  if (/Cannot satisfy constraint: *\(?(Eq|Ord|Num|Show)/.test(msg)) {
    const c = /constraint: *\(?(Eq|Ord|Num|Show)/.exec(msg)![1]!
    if (c === 'Num') return 'Počítáš s něčím, co není číslo, nebo číslo stojí tam, kde má být jiný typ (třeba seznam).'
    if (c === 'Show') return 'Hodnotu tohohle typu neumí vypsat. Nejspíš vracíš funkci, tedy chybí argument.'
    return `Porovnáváš hodnoty, které to neumí. Do typu funkce přidej ${c} a => na začátek.`
  }
  if (/~/.test(msg) && /->/.test(msg)) return 'Nesedí počet argumentů: funkce jich dostala moc, nebo málo. Argument složený z víc slov musí být v závorce, třeba Cons h (append t b).'
  if (/~|type error|cannot unify/i.test(msg)) return 'Nesedí typy: výraz má jiný typ, než jaký tam patří. Častá příčina: chybí závorky kolem argumentu nebo větve case nevrací totéž.'
  if (/duplicate|multiple/i.test(msg)) return 'Stejné jméno definuješ dvakrát.'
  if (/arity|different number/i.test(msg)) return 'Řádky jedné funkce mají různý počet argumentů.'
  return undefined
}
const rtTip = (s: string) =>
  /Non-exhaustive|no match/i.test(s) ? 'chybí větev case pro tenhle vstup' : /undefined/.test(s) ? 'zavolalo se undefined' : /divide|div/i.test(s) ? 'dělení nulou' : /stack|heap|memory/i.test(s) ? 'nekonečná rekurze' : s

export async function runHaskell(t: HaskellTask, code: string, only: 'visible' | 'all' = 'all'): Promise<RunResult> {
  const t0 = performance.now()
  const tests = only === 'visible' ? t.tests.filter((x) => !x.hidden) : t.tests
  const p = buildProgram(t, code, tests.map((x) => x.expr))
  const r = await haskellRunner().run(p.code, 8000)
  const ms = Math.round(performance.now() - t0)
  const { started, results } = parseOutput(r.out)
  if (!started) {
    if (r.timeout) return { ok: false, tests: [], ms, error: { text: 'Překlad trvá moc dlouho. Zkus to spustit znovu.' } }
    const raw = (r.error || r.out || 'Program se nepodařilo přeložit.').replace(/^\*\*\* Exception: /gm, '').replace(/^error: /gm, '')
    const loc = /line (\d+), col (\d+)/.exec(raw)
    const user = code.split('\n').length
    const line = loc ? Number(loc[1]) - p.offset + 1 : undefined
    const text = raw.replace(/"\.\/Main\.hs": line \d+, col \d+: ?/g, '').replace(/\n\s*fully qualified:.*/g, '').trim()
    if (line !== undefined && line > user) return { ok: false, tests: [], ms, error: { text, tip: 'Tvůj kód se přeložil, ale nejde zavolat tak, jak ho volají testy. Nejspíš se změnil název funkce, pořadí argumentů nebo typ.' } }
    return { ok: false, tests: [], ms, error: { text, line: line !== undefined && line >= 1 ? line : undefined, tip: hsTip(text) } }
  }
  let stuck = false
  const out: TestResult[] = tests.map((x, i) => {
    const g = results.find((y) => y.i === i)
    const base = { label: x.expr, expect: x.expect, hidden: x.hidden }
    if (g) return { ...base, got: g.ok ? g.text : `chyba: ${rtTip(g.text)}`, pass: g.ok && g.text === x.expect }
    if (stuck) return { ...base, got: 'nespuštěno', pass: false, skipped: true }
    stuck = true
    return { ...base, got: r.timeout ? 'nekonečná rekurze (zastaveno po 8 s)' : 'program spadl, nejspíš nekonečná rekurze', pass: false }
  })
  return { ok: out.every((x) => x.pass), tests: out, ms }
}

// ---------------------------------------------------------------- Prolog

type PlMsg = { type: 'ready' | 'fail' | 'loaded' | 'test' | 'done'; id?: number; i?: number; log?: string[]; error?: string | null } & Partial<PlRaw>
class PlRunner {
  private w: Worker | null = null
  private ready: Promise<void> | null = null
  private onMsg: ((m: PlMsg) => void) | null = null
  private n = 0
  boot(): Promise<void> {
    if (this.ready) return this.ready
    const w = new Worker(`${BASE}pl-worker.js`)
    this.w = w
    this.ready = new Promise<void>((res, rej) => {
      this.onMsg = (m) => (m.type === 'ready' ? res() : m.type === 'fail' ? rej(new Error(m.error || 'SWI-Prolog se nenačetl.')) : undefined)
      w.onerror = () => rej(new Error('SWI-Prolog se nenačetl.'))
    })
    w.onmessage = (e: MessageEvent<PlMsg>) => this.onMsg?.(e.data)
    this.ready.catch(() => this.kill())
    return this.ready
  }
  kill() {
    this.w?.terminate()
    this.w = null
    this.ready = null
  }
  async run(code: string, tests: { goal: string; max?: number }[], limit: number) {
    await this.boot()
    return new Promise<{ log: string[]; raws: (PlRaw | undefined)[]; error?: string; timeout: boolean }>((res) => {
      const id = ++this.n
      const raws: (PlRaw | undefined)[] = tests.map(() => undefined)
      let log: string[] = []
      const to = setTimeout(() => {
        this.kill()
        void this.boot().catch(() => {})
        res({ log, raws, timeout: true })
      }, limit)
      this.onMsg = (m) => {
        if (m.id !== id) return
        if (m.type === 'loaded') log = m.log ?? []
        if (m.type === 'test') raws[m.i!] = { kind: m.kind!, sols: m.sols!, more: m.more!, error: m.error ?? null }
        if (m.type === 'done') (clearTimeout(to), res({ log, raws, error: m.error ?? undefined, timeout: false }))
      }
      this.w!.postMessage({ id, code, tests })
    })
  }
}
let pl: PlRunner | null = null
const prologRunner = () => (pl ??= new PlRunner())

function plTip(s: string): string | undefined {
  if (/Singleton/i.test(s)) return 'Proměnná je v klauzuli jen jednou. Buď je to překlep, nebo ji nahraď podtržítkem _.'
  if (/Syntax error.*(Operator expected|end of clause|Illegal start|Unexpected)/is.test(s)) return 'Syntaktická chyba. Nejčastěji chybí tečka na konci klauzule nebo čárka mezi podmínkami.'
  if (/Unknown procedure|procedure .* does not exist/i.test(s)) return 'Takový predikát neexistuje. Zkontroluj název a počet argumentů.'
  if (/not sufficiently instantiated/i.test(s)) return 'Výraz za is nebo porovnání obsahuje proměnnou bez hodnoty. Přehoď pořadí podmínek.'
  if (/No permission/i.test(s)) return 'Predikát s tímhle jménem už v systému je, pojmenuj ho jinak.'
  return undefined
}

export async function runProlog(t: PrologTask, code: string, only: 'visible' | 'all' = 'all'): Promise<RunResult> {
  const t0 = performance.now()
  const tests = only === 'visible' ? t.tests.filter((x) => !x.hidden) : t.tests
  const given = t.given ? t.given + '\n' : ''
  const offset = given.split('\n').length // the worker puts one directive line in front
  const r = await prologRunner().run(given + code, tests.map((x) => ({ goal: x.goal, max: x.open && Array.isArray(x.expect) ? x.expect.length : 10 })), 15000)
  const ms = Math.round(performance.now() - t0)
  const messages = parseLog(r.log, offset)
  const fatal = messages.find((m) => m.fatal)
  if (r.error) return { ok: false, tests: [], ms, error: { text: r.error } }
  let stuck = false
  const out: TestResult[] = tests.map((x, i) => {
    const raw = r.raws[i]
    const base = { label: '?- ' + x.goal + '.', expect: showExpect(x), hidden: x.hidden }
    if (!raw) {
      const res = { ...base, got: stuck ? 'nespuštěno' : 'nekonečné prohledávání (zastaveno)', pass: false, skipped: stuck }
      stuck = true
      return res
    }
    const v = judge(x, raw)
    v.got = v.got.replace(/^\w+:\w+\/\d+: /, '')
    return { ...base, got: v.got + (raw.kind === 'err' && plTip(v.got) ? ` (${plTip(v.got)})` : ''), pass: v.pass, warn: v.warn }
  })
  const ok = out.every((x) => x.pass)
  // After a syntax error the rest of the results only repeats that the predicate is missing.
  if (fatal && !ok) return { ok: false, tests: [], ms, error: { text: fatal.text, line: fatal.line, tip: plTip(fatal.text) } }
  return { ok, tests: out, ms, warnings: messages.map((m) => ({ text: m.text, line: m.line, tip: plTip(m.text) })) }
}

function parseLog(log: string[], offset: number) {
  // "Warning: /user.pl:4:\nWarning:    Singleton variables: [X]" – messages continue on lines with the same prefix.
  const out: { text: string; line?: number; fatal: boolean }[] = []
  for (const l of log.join('\n').split('\n')) {
    const m = /^(Warning|ERROR):\s*(?:\[Thread \w+\]\s*)?(?:\/user\.pl:(\d+)(?::\d+)*:?)?\s*(.*)$/.exec(l.trim())
    if (!m) {
      if (out.length && l.trim()) out.at(-1)!.text += ' ' + l.trim()
      continue
    }
    if (m[2]) out.push({ text: m[3]!, line: Number(m[2]) - offset, fatal: m[1] === 'ERROR' })
    else if (out.length) out.at(-1)!.text = (out.at(-1)!.text + ' ' + m[3]!).trim()
    else out.push({ text: m[3]!, fatal: m[1] === 'ERROR' })
  }
  return out.filter((x) => x.text)
}
