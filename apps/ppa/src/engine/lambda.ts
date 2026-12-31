// λ-calculus: parser, printer, α-equality, reductions and the check "does this line follow from the previous one?".
//
// Syntax: `λx y. x (y x)` (also `\x y. …`, `λxy. …`). Lower-case letters are variables (one letter each, `xs` = `x s`,
// optional index `x1`), capitals are macros (`T`, `AND`, `ZERO`, `Y`), numbers are Church numerals, `+ - *` are prefix.

export type Term =
  | { t: 'v'; n: string }
  | { t: 'l'; p: string; b: Term }
  | { t: 'a'; f: Term; x: Term }
  /** macro, numeral or operator */
  | { t: 'm'; n: string }

const V = (n: string): Term => ({ t: 'v', n })
const L = (p: string, b: Term): Term => ({ t: 'l', p, b })
const A = (f: Term, x: Term): Term => ({ t: 'a', f, x })
const M = (n: string): Term => ({ t: 'm', n })

export class LambdaError extends Error {}

// ---------------------------------------------------------------- parser

type Tok = { k: 'lam' | 'dot' | '(' | ')' | 'var' | 'mac'; s: string; at: number }
function lex(src: string): Tok[] {
  const out: Tok[] = []
  let i = 0
  while (i < src.length) {
    const c = src[i]!
    const push = (k: Tok['k'], s: string) => {
      out.push({ k, s, at: i })
      i += s.length
    }
    if (/\s/.test(c)) i++
    else if (c === 'λ' || c === '\\' || c === 'Λ') push('lam', c)
    else if (c === '.') push('dot', c)
    else if (c === '(' || c === '[') (push('(', c))
    else if (c === ')' || c === ']') (push(')', c))
    else if (/[a-z]/.test(c)) push('var', /^[a-z](?:[0-9]+|[₀-₉]+)?'*/.exec(src.slice(i))![0])
    else if (/[A-Z]/.test(c)) push('mac', /^[A-Z][A-Z0-9_]*/.exec(src.slice(i))![0])
    else if (/[0-9]/.test(c)) push('mac', /^[0-9]+/.exec(src.slice(i))![0])
    else if (/[-+*−·⋅×]/.test(c)) push('mac', c)
    else throw new LambdaError(`Znak „${c}“ sem nepatří.`)
  }
  return out.map((t) => (t.k === 'mac' ? { ...t, s: t.s === '−' ? '-' : /[·⋅×]/.test(t.s) ? '*' : t.s } : t))
}

export function parse(src: string): Term {
  const toks = lex(src)
  if (!toks.length) throw new LambdaError('Řádek je prázdný.')
  let i = 0
  const app = (): Term => {
    let f: Term | null = null
    while (i < toks.length && toks[i]!.k !== ')') {
      const t = toks[i]!
      let x: Term
      if (t.k === 'lam') x = lam()
      else if (t.k === '(') {
        i++
        x = app()
        if (toks[i]?.k !== ')') throw new LambdaError('Chybí pravá závorka.')
        i++
      } else if (t.k === 'var') (i++, (x = V(t.s)))
      else if (t.k === 'mac') (i++, (x = M(t.s)))
      else throw new LambdaError('Tečka patří jen za proměnné u λ.')
      f = f ? A(f, x) : x
    }
    if (!f) throw new LambdaError('Prázdné závorky nebo λ bez těla.')
    return f
  }
  const lam = (): Term => {
    i++
    const ps: string[] = []
    while (toks[i]?.k === 'var') ps.push(toks[i++]!.s)
    if (!ps.length) throw new LambdaError('Za λ chybí proměnná.')
    if (toks[i]?.k !== 'dot') throw new LambdaError('Za proměnnými u λ chybí tečka.')
    i++
    const b = app()
    return ps.reduceRight((acc, p) => L(p, acc), b)
  }
  const r = app()
  if (i < toks.length) throw new LambdaError('Přebývá pravá závorka.')
  return r
}

export function show(t: Term): string {
  if (t.t === 'v' || t.t === 'm') return t.n
  if (t.t === 'l') {
    const ps = [t.p]
    let b = t.b
    while (b.t === 'l') (ps.push(b.p), (b = b.b))
    return `λ${ps.join(' ')}. ${show(b)}`
  }
  const f = t.f.t === 'l' ? `(${show(t.f)})` : show(t.f)
  const x = t.x.t === 'v' || t.x.t === 'm' ? show(t.x) : `(${show(t.x)})`
  return `${f} ${x}`
}

/** α-invariant key (de Bruijn). */
export function key(t: Term, env: string[] = []): string {
  if (t.t === 'v') {
    const i = env.indexOf(t.n)
    return i < 0 ? `'${t.n}` : String(i)
  }
  if (t.t === 'm') return `#${t.n}`
  if (t.t === 'l') return `L${key(t.b, [t.p, ...env])}`
  return `(${key(t.f, env)} ${key(t.x, env)})`
}
export const alphaEq = (a: Term, b: Term) => key(a) === key(b)

export function free(t: Term, bound: ReadonlySet<string> = new Set(), out: Set<string> = new Set()): Set<string> {
  if (t.t === 'v') {
    if (!bound.has(t.n)) out.add(t.n)
  } else if (t.t === 'l') free(t.b, new Set([...bound, t.p]), out)
  else if (t.t === 'a') (free(t.f, bound, out), free(t.x, bound, out))
  return out
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'
function fresh(n: string, taken: Set<string>): string {
  const start = LETTERS.indexOf(n[0]!)
  for (let i = 1; i < 26; i++) {
    const c = LETTERS[(start + i) % 26]!
    if (!taken.has(c)) return c
  }
  for (let i = 1; ; i++) if (!taken.has(n[0]! + i)) return n[0]! + i
}

/** b[x := s] without capturing free variables of `s`. `naive` leaves the renaming out (to recognise that mistake). */
export function subst(b: Term, x: string, s: Term, naive = false): Term {
  if (b.t === 'v') return b.n === x ? s : b
  if (b.t === 'm') return b
  if (b.t === 'a') return A(subst(b.f, x, s, naive), subst(b.x, x, s, naive))
  if (b.p === x) return b
  const fs = free(s)
  if (!naive && fs.has(b.p) && free(b.b).has(x)) {
    const p = fresh(b.p, new Set([...fs, ...free(b.b), x]))
    return L(p, subst(subst(b.b, b.p, V(p)), x, s))
  }
  return L(b.p, subst(b.b, x, s, naive))
}

// ---------------------------------------------------------------- macros

/** Definitions from the official cheat sheet. */
export const SHEET: Record<string, string> = {
  T: 'λt f. t',
  F: 'λt f. f',
  AND: 'λx y. x y F',
  OR: 'λx y. x T y',
  NOT: 'λx t f. x f t',
  SUCC: 'λx s z. s (x s z)',
  PRED: 'λx s z. x (λf g. g (f s)) (λg. z) (λm. m)',
  ADD: 'λx y s z. x s (y s z)',
  MUL: 'λx y s z. x (y s) z',
  ZERO: 'λn. n (λx. F) T',
  Y: 'λf. (λx. f (x x)) (λx. f (x x))',
}

export type Env = { macros?: Record<string, string>; symbolic?: boolean }

export const church = (n: number): Term => {
  let b: Term = V('z')
  for (let i = 0; i < n; i++) b = A(V('s'), b)
  return L('s', L('z', b))
}

const cache = new Map<string, Term>()
const P = (s: string) => {
  let t = cache.get(s)
  if (!t) cache.set(s, (t = parse(s)))
  return t
}
const isNum = (n: string) => /^[0-9]+$/.test(n)

/** Definition of one macro, or null when it stays symbolic / is unknown. */
export function define(n: string, env: Env): Term | null {
  const own = env.macros?.[n]
  if (own) return P(own)
  if (env.symbolic && (isNum(n) || ['+', '-', '*', 'ZERO', 'Y', 'ADD', 'MUL'].includes(n))) return null
  if (isNum(n)) return Number(n) <= 40 ? church(Number(n)) : null
  if (n === '+') return P(SHEET.ADD!)
  if (n === '*') return P(SHEET.MUL!)
  if (n === '-') return P('λm n. n PRED m')
  return SHEET[n] ? P(SHEET[n]!) : null
}

const YK = key(P(SHEET.Y!))
/** Folds an expanded Y (also applied: (λx. f (x x)) (λx. f (x x))) back, so that both notations are the same term. */
function foldY(t: Term): Term {
  if (key(t) === YK) return M('Y')
  if (t.t === 'l') return L(t.p, foldY(t.b))
  if (t.t !== 'a') return t
  const { f, x } = t
  if (f.t === 'l' && x.t === 'l' && f.b.t === 'a' && f.b.x.t === 'a' && f.b.x.f.t === 'v' && f.b.x.f.n === f.p && f.b.x.x.t === 'v' && f.b.x.x.n === f.p && !free(f.b.f).has(f.p) && alphaEq(f, x))
    return A(M('Y'), foldY(f.b.f))
  return A(foldY(f), foldY(x))
}

/** Replaces all macros by their definitions (except the symbolic ones). */
export function expand(t: Term, env: Env, depth = 0): Term {
  if (depth > 60) return t
  if (t.t === 'm') {
    const d = define(t.n === 'ADD' && env.symbolic ? '+' : t.n === 'MUL' && env.symbolic ? '*' : t.n, env)
    if (d) return expand(d, env, depth + 1)
    return env.symbolic && t.n === 'ADD' ? M('+') : env.symbolic && t.n === 'MUL' ? M('*') : t
  }
  if (t.t === 'l') return L(t.p, expand(t.b, env, depth))
  if (t.t === 'a') return A(expand(t.f, env, depth), expand(t.x, env, depth))
  return t
}
/** Constant arithmetic is free in symbolic tasks: `- 2 1` and `1` are the same term. */
function arith(t: Term): Term {
  if (t.t === 'l') return L(t.p, arith(t.b))
  if (t.t !== 'a') return t
  const f = arith(t.f)
  const n = A(f, arith(t.x))
  return f.t === 'a' && f.f.t === 'm' && '+-*'.includes(f.f.n) ? (delta(n) ?? n) : n
}
const canon = (t: Term, env: Env) => (env.symbolic ? arith(foldY(expand(t, env))) : expand(t, env))

/** Has the student reached the goal? Macros have to be written out in pure tasks. */
export function reached(line: Term, goal: Term, env: Env): boolean {
  if (alphaEq(line, goal)) return true
  return !!env.symbolic && goal.t !== 'm' && key(canon(line, env)) === key(canon(goal, env))
}

export function unknownMacros(t: Term, env: Env): string[] {
  const out = new Set<string>()
  const go = (x: Term) => {
    if (x.t === 'm' && !isNum(x.n) && !['+', '-', '*'].includes(x.n) && !SHEET[x.n] && !env.macros?.[x.n]) out.add(x.n)
    if (x.t === 'l') go(x.b)
    if (x.t === 'a') (go(x.f), go(x.x))
  }
  go(t)
  return [...out]
}

// ---------------------------------------------------------------- reductions

/** Symbolic rules: + 2 3 → 5, ZERO 0 → T, Y f → f (Y f). */
function delta(t: Term): Term | null {
  if (t.t !== 'a') return null
  if (t.f.t === 'm' && t.f.n === 'Y') return A(t.x, t)
  if (t.f.t === 'm' && t.f.n === 'ZERO' && t.x.t === 'm' && isNum(t.x.n)) return P(Number(t.x.n) === 0 ? SHEET.T! : SHEET.F!)
  if (t.f.t === 'a' && t.f.f.t === 'm' && t.f.x.t === 'm' && t.x.t === 'm' && isNum(t.f.x.n) && isNum(t.x.n)) {
    const [a, b] = [Number(t.f.x.n), Number(t.x.n)]
    if (t.f.f.n === '+') return M(String(a + b))
    if (t.f.f.n === '*') return M(String(a * b))
    if (t.f.f.n === '-') return M(String(Math.max(0, a - b)))
  }
  return null
}

type Kind = 'β' | 'δ' | 'η' | 'Y'
type Red = { term: Term; kind: Kind }
type Opts = { symbolic?: boolean; naive?: boolean; partial?: boolean }

/** Replaces only the first occurrence of x (a common mistake). */
function substFirst(b: Term, x: string, s: Term): Term {
  let done = false
  const go = (t: Term): Term => {
    if (t.t === 'v') return !done && t.n === x ? ((done = true), s) : t
    if (t.t === 'm') return t
    if (t.t === 'a') {
      const f = go(t.f)
      return A(f, go(t.x))
    }
    return t.p === x ? t : L(t.p, go(t.b))
  }
  return go(b)
}

/** All one-step reducts, leftmost-outermost first. */
export function reducts(t: Term, o: Opts = {}): Red[] {
  const out: Red[] = []
  const go = (x: Term, wrap: (y: Term) => Term) => {
    if (x.t === 'a') {
      if (x.f.t === 'l') out.push({ kind: 'β', term: wrap(o.partial ? substFirst(x.f.b, x.f.p, x.x) : subst(x.f.b, x.f.p, x.x, o.naive)) })
      if (o.symbolic) {
        const d = delta(x)
        if (d) out.push({ kind: x.f.t === 'm' && x.f.n === 'Y' ? 'Y' : 'δ', term: wrap(d) })
      }
      go(x.f, (y) => wrap(A(y, x.x)))
      go(x.x, (y) => wrap(A(x.f, y)))
    } else if (x.t === 'l') {
      if (x.b.t === 'a' && x.b.x.t === 'v' && x.b.x.n === x.p && !free(x.b.f).has(x.p)) out.push({ kind: 'η', term: wrap(x.b.f) })
      go(x.b, (y) => wrap(L(x.p, y)))
    }
  }
  go(t, (y) => y)
  return out
}

/** First normal-order step; δ-redexes count, so `ZERO (- 1 1)` works from the inside when the outside is stuck. */
export function stepNormal(t: Term, symbolic = false): Term | null {
  return reducts(t, { symbolic }).find((r) => r.kind !== 'η')?.term ?? null
}

/** First applicative-order step: the innermost leftmost redex (arguments before the function is applied). */
export function stepApplicative(t: Term, symbolic = false): Term | null {
  if (t.t === 'l') {
    const b = stepApplicative(t.b, symbolic)
    return b && L(t.p, b)
  }
  if (t.t !== 'a') return null
  const f = stepApplicative(t.f, symbolic)
  if (f) return A(f, t.x)
  const x = stepApplicative(t.x, symbolic)
  if (x) return A(t.f, x)
  if (t.f.t === 'l') return subst(t.f.b, t.f.p, t.x)
  return symbolic ? delta(t) : null
}

const size = (t: Term): number => (t.t === 'a' ? 1 + size(t.f) + size(t.x) : t.t === 'l' ? 1 + size(t.b) : 1)

export function normalize(t: Term, env: Env = {}, fuel = 4000): Term | null {
  let c: Term | null = canon(t, env)
  for (let i = 0; i < fuel; i++) {
    const n = stepNormal(c!, env.symbolic)
    if (!n) return c
    if (size(n) > 6000) return null
    c = n
  }
  return null
}
function etaNormal(t: Term): Term {
  for (let c = t; ; ) {
    const e = reducts(c).find((r) => r.kind === 'η')
    if (!e) return c
    c = e.term
  }
}
/** Same value: equal normal forms up to α and η (1 = λs z. s z = λs. s). */
export function sameValue(a: Term, b: Term, env: Env = {}): boolean | null {
  const x = normalize(a, env)
  const y = normalize(b, env)
  return x && y ? key(etaNormal(x)) === key(etaNormal(y)) : null
}
export const hasRedex = (t: Term) => reducts(t).some((r) => r.kind === 'β')
export const hasMacro = (t: Term): boolean => t.t === 'm' || (t.t === 'l' ? hasMacro(t.b) : t.t === 'a' ? hasMacro(t.f) || hasMacro(t.x) : false)

// ---------------------------------------------------------------- checking a line

export type StepResult =
  | { ok: true; kind: 'same' | 'alpha' | 'macro' | 'step'; steps: number; note: string }
  | { ok: false; note: string }

const plural = (n: number) => (n === 1 ? '1 krok' : n < 5 ? `${n} kroky` : `${n} kroků`)

export function checkStep(prev: Term, next: Term, env: Env, order?: 'normal' | 'applicative', maxDepth = 5): StepResult {
  const unknown = unknownMacros(next, env)
  if (unknown.length) return { ok: false, note: `Neznám makro ${unknown.join(', ')}. Velká písmena jsou makra, proměnné piš malými.` }
  const a = canon(prev, env)
  const b = canon(next, env)
  const target = key(b)
  if (key(a) === target) {
    if (show(prev) === show(next)) return { ok: true, kind: 'same', steps: 0, note: 'Stejný výraz jako předtím.' }
    if (key(prev) === key(next)) return { ok: true, kind: 'alpha', steps: 0, note: 'α-konverze, jen přejmenování.' }
    if (env.symbolic && key(expand(prev, env)) !== key(expand(next, env)) && !/Y|λ/.test(show(next).replace(show(prev), ''))) return { ok: true, kind: 'macro', steps: 0, note: 'Dopočítaná aritmetika.' }
    return { ok: true, kind: 'macro', steps: 0, note: 'Rozepsané (nebo složené) makro.' }
  }
  if (order) {
    const step = order === 'normal' ? stepNormal : stepApplicative
    let c: Term | null = a
    for (let d = 1; d <= maxDepth + 1 && (c = step(c, env.symbolic)); d++) if (key(c) === target) return { ok: true, kind: 'step', steps: d, note: plural(d) }
  }
  if (!order && env.symbolic) {
    // Recursion on paper skips the trivial steps (ZERO, picking a branch), so a longer straight run is accepted.
    let c: Term | null = a
    for (let d = 1; d <= 12 && (c = stepNormal(c, true)); d++) if (key(arith(c)) === target) return { ok: true, kind: 'step', steps: d, note: d === 1 ? 'platný krok' : plural(d) }
  }
  // Breadth-first over all possible reductions.
  let layer: Term[] = [a]
  const seen = new Set([key(a)])
  for (let d = 1; d <= maxDepth && seen.size < 6000; d++) {
    const nextLayer: Term[] = []
    for (const t of layer)
      for (const r0 of reducts(t, { symbolic: env.symbolic })) {
        const r = env.symbolic ? { ...r0, term: arith(r0.term) } : r0
        const k = key(r.term)
        if (k === target) {
          if (order) return { ok: false, note: order === 'normal' ? 'Krok je platný, ale ne v normálním pořadí. Redukuj nejlevější vnější redex.' : 'Krok je platný, ale ne v aplikativním pořadí. Nejdřív vyhodnoť argument (vnitřní redex).' }
          return { ok: true, kind: 'step', steps: d, note: d === 1 ? { β: 'β-redukce', η: 'η-konverze', δ: 'výpočet', Y: 'Y R = R (Y R)' }[r.kind] : plural(d) }
        }
        if (seen.size < 6000 && !seen.has(k) && size(r.term) < 1500) (seen.add(k), nextLayer.push(r.term))
      }
    layer = nextLayer
  }
  // Recognise the usual mistakes.
  for (const r of reducts(a, { naive: true })) if (key(r.term) === target) return { ok: false, note: 'Volná proměnná se ti zachytila pod λ. Nejdřív přejmenuj vázanou proměnnou (α), pak dosaď.' }
  for (const r of reducts(a, { partial: true })) if (r.kind === 'β' && key(r.term) === target) return { ok: false, note: 'Dosadil jsi jen do prvního výskytu. Nahradit se musí všechny výskyty proměnné v těle.' }
  const same = sameValue(prev, next, env)
  if (same) return { ok: false, note: 'Hodnota sedí, ale skok je moc velký na to, aby šel zkontrolovat. Rozepiš ho.' }
  if (same === false) return { ok: false, note: 'Z předchozího řádku tohle nevyjde. Zkontroluj závorky: a b c znamená (a b) c.' }
  return { ok: false, note: 'Z předchozího řádku se k tomu nedá dojít. Zkontroluj závorky a dosazení.' }
}

/** One suggested next line, macros are expanded only where they are needed. */
export function suggest(prev: Term, env: Env, order: 'normal' | 'applicative' = 'normal'): string | null {
  const headed = headExpand(prev, env)
  const n = (order === 'normal' ? stepNormal : stepApplicative)(headed, env.symbolic)
  if (n) return show(n)
  const full = (order === 'normal' ? stepNormal : stepApplicative)(canon(prev, env), env.symbolic)
  return full && show(full)
}
/** Expands the macro in the function position of the leftmost application, if that is what blocks the reduction. */
function headExpand(t: Term, env: Env): Term {
  if (t.t === 'a') {
    let h: Term = t
    const args: Term[] = []
    while (h.t === 'a') (args.unshift(h.x), (h = h.f))
    if (h.t === 'm') {
      const d = define(h.n, env)
      if (d) return args.reduce((f, x) => A(f, x), d)
      // symbolic operator: work on its first argument that is not a number yet
      const i = args.findIndex((x) => !(x.t === 'm' && isNum(x.n)))
      if (i >= 0 && h.n !== 'Y') args[i] = headExpand(args[i]!, env)
    }
    return args.reduce((f, x) => A(f, x), h)
  }
  if (t.t === 'l') return L(t.p, headExpand(t.b, env))
  return t
}
