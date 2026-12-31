// Checks the λ tasks themselves: model steps follow from each other, wrong steps are really wrong, solutions pass.
import type { LambdaTask } from '../content/types'
import { alphaEq, checkStep, hasMacro, hasRedex, parse, sameValue, type Env, type Term } from './lambda'

export function runChecks(t: Extract<LambdaTask, { mode: 'build' }>, answer: Term): { apply: string; expect: string; ok: boolean }[] {
  const env: Env = { macros: t.macros, symbolic: t.symbolic }
  const put = (x: Term): Term => (x.t === 'm' && x.n === 'ANSWER' ? answer : x.t === 'l' ? { ...x, b: put(x.b) } : x.t === 'a' ? { ...x, f: put(x.f), x: put(x.x) } : x)
  return t.checks.map((c) => ({ ...c, ok: sameValue(put(parse(c.apply)), parse(c.expect), env) === true }))
}

export function verifyLambda(t: LambdaTask): string[] {
  const bad: string[] = []
  const env: Env = { macros: t.macros, symbolic: t.symbolic }
  try {
    if (t.mode === 'reduce') {
      if (!alphaEq(parse(t.steps[0]!), parse(t.start))) bad.push('první řádek vzoru není start')
      for (let i = 1; i < t.steps.length; i++) {
        const r = checkStep(parse(t.steps[i - 1]!), parse(t.steps[i]!), env, t.order)
        if (!r.ok) bad.push(`krok ${i} „${t.steps[i]}“: ${r.note}`)
      }
      if (!alphaEq(parse(t.steps.at(-1)!), parse(t.goal))) bad.push('poslední řádek vzoru není cíl')
    } else if (t.mode === 'build') {
      const s = parse(t.solution)
      for (const c of runChecks(t, s)) if (!c.ok) bad.push(`řešení neprojde: ${c.apply} ≠ ${c.expect}`)
      if (t.normal && (hasRedex(s) || hasMacro(s))) bad.push('řešení není v normálním tvaru')
    } else {
      let prev = t.start
      t.lines.forEach((l, i) => {
        const r = checkStep(parse(prev), parse(l.term), env)
        if (r.ok && l.why) bad.push(`řádek ${i + 1} má být chybný, ale platí (${r.note})`)
        if (!r.ok && !l.why) bad.push(`řádek ${i + 1} má platit: ${r.note}`)
        prev = l.term
      })
      if (!t.lines.some((l) => l.why)) bad.push('žádná chyba k nalezení')
    }
  } catch (e) {
    bad.push((e as Error).message)
  }
  return bad
}
