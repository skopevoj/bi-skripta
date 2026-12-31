// Compares solutions reported by the Prolog harness (src/workers/harness.pl) with the expected ones.
import type { PlTest } from '../content/types'

export type PlRaw = { kind: 'ok' | 'err' | 'limit'; sols: string[]; more: boolean; error: string | null }
export type Verdict = { pass: boolean; got: string; warn?: string }

const norm = (s: string) => s.replace(/\s+/g, ' ').trim()

export function judge(t: PlTest, r: PlRaw): Verdict {
  if (r.kind === 'err') return { pass: false, got: r.error || 'chyba' }
  const sols = [...new Set(r.sols.map(norm))]
  const shown = sols.length === 0 ? 'false' : sols[0] === 'true' ? 'true' : sols.join(' ; ') + (r.more ? ' ; …' : '')
  if (r.kind === 'limit' && !(t.open && Array.isArray(t.expect) && sols.length >= t.expect.length))
    return { pass: false, got: (sols.length ? `${shown} ; ` : '') + 'a pak se výpočet zacyklí' }
  const dup = r.sols.length > sols.length ? 'Stejné řešení vychází víckrát. U zkoušky to většinou nevadí, spraví to podmínka nebo řez.' : undefined
  if (t.expect === 'yes') return { pass: sols.length > 0, got: shown, warn: dup }
  if (t.expect === 'no') return { pass: sols.length === 0, got: shown }
  const want = t.expect.map(norm)
  if (t.open) return { pass: want.every((w, i) => sols[i] === w), got: shown, warn: dup }
  const pass = sols.length === want.length && want.every((w) => sols.includes(w))
  return { pass, got: shown, warn: pass ? dup : undefined }
}

export const showExpect = (t: PlTest) => (t.expect === 'yes' ? 'true' : t.expect === 'no' ? 'false' : t.expect.join(' ; ') + (t.open ? ' ; …' : ''))
