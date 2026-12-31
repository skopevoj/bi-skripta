// Runs every model solution through real GHC / SWI-Prolog and checks the content rules.
//   npx tsx scripts/verify.ts [haskell|prolog|teorie|lambda]
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { HaskellTask, Pack, PrologTask, Task } from '../src/content/types'
import { buildProgram, parseOutput } from '../src/engine/haskell'
import { judge, showExpect } from '../src/engine/prolog'

const app = join(dirname(fileURLToPath(import.meta.url)), '..')
const only = process.argv[2]
const tmp = mkdtempSync(join(tmpdir(), 'ppa-verify-'))
let bad = 0
const fail = (id: string, msg: string) => {
  bad++
  console.log(`✗ ${id}: ${msg}`)
}

type Out = { status: number | null; stdout: string; stderr: string }
function sh(cmd: string, args: string[], timeout = 60000): Promise<Out> {
  return new Promise((res) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], timeout, killSignal: 'SIGKILL' })
    let [stdout, stderr] = ['', '']
    p.stdout.on('data', (d) => (stdout += d))
    p.stderr.on('data', (d) => (stderr += d))
    p.on('error', (e) => res({ status: 1, stdout, stderr: String(e) }))
    p.on('close', (status) => res({ status, stdout, stderr }))
  })
}
/** Runs the jobs side by side on half of the cores, so the computer stays usable. */
async function pool<T>(items: T[], job: (x: T) => Promise<void>) {
  const queue = [...items]
  const n = Math.max(2, Math.floor(availableParallelism() / 2))
  await Promise.all(Array.from({ length: n }, async () => { for (let x = queue.shift(); x !== undefined; x = queue.shift()) await job(x) }))
}

function haskell(ts: HaskellTask[]) {
  return pool(ts, async (t) => {
    const p = buildProgram(t, t.solution, t.tests.map((x) => x.expr))
    const f = join(tmp, t.id.replace(/\W/g, '_') + '.hs')
    writeFileSync(f, p.code)
    const c = await sh('ghc', ['-v0', '-O0', '-outputdir', join(tmp, 'o_' + t.id), '-o', f + '.bin', f])
    if (c.status !== 0) {
      fail(t.id, 'GHC nepřeložil řešení:\n' + c.stderr.split('\n').slice(0, 14).join('\n'))
      return
    }
    const r = await sh(f + '.bin', [], 5000)
    const { results } = parseOutput(r.stdout)
    t.tests.forEach((x, i) => {
      const got = results.find((g) => g.i === i)
      if (!got || !got.ok || got.text !== x.expect) fail(t.id, `test ${i} \`${x.expr}\`: čekám ${x.expect}, mám ${got ? got.text : 'nic (nekonečná rekurze?)'}`)
    })
    // The starter has to compile as well, otherwise the student starts with a type error that is not theirs.
    const s = buildProgram(t, t.starter, t.tests.map((x) => x.expr))
    const g = f.replace(/\.hs$/, '_s.hs')
    writeFileSync(g, s.code)
    const cs = await sh('ghc', ['-v0', '-O0', '-outputdir', join(tmp, 's_' + t.id), '-o', g + '.bin', g])
    if (cs.status !== 0) return fail(t.id, 'GHC nepřeložil starter:\n' + cs.stderr.split('\n').slice(0, 10).join('\n'))
    const q = parseOutput((await sh(g + '.bin', [], 3000)).stdout)
    if (t.tests.every((x, i) => q.results.some((y) => y.i === i && y.ok && y.text === x.expect))) fail(t.id, 'starter už projde všemi testy')
  })
}

function prolog(ts: PrologTask[]) {
  const harness = join(app, 'src/workers/harness.pl')
  return pool(ts, async (t) => {
    for (const [what, code] of [['řešení', t.solution], ['starter', t.starter]] as const) {
      const f = join(tmp, `${t.id.replace(/\W/g, '_')}_${what === 'starter' ? 's' : 'r'}.pl`)
      writeFileSync(f, ':- style_check(-discontiguous).\n' + (t.given ? t.given + '\n' : '') + code)
      const run = f.replace(/\.pl$/, '_run.pl')
      const goals = t.tests.map((x) => `run(${JSON.stringify(x.goal)}, ${Array.isArray(x.expect) && x.open ? x.expect.length : 10})`).join(', ')
      writeFileSync(run, `:- use_module('${harness}').\n:- use_module(library(http/json)).\n:- load_files(user:'${f}', []).\nrun(G, M) :- t_run(G, M, O), O =.. [K, A | R], ( K == err -> D = _{kind: err, sols: [], more: false, error: A} ; R = [Mo], D = _{kind: K, sols: A, more: Mo, error: null} ), json_write_dict(current_output, D, [width(0)]), nl.\n:- initialization((${goals}, halt)).\n`)
      const r = await sh('swipl', ['-q', run], 20000)
      const lines = r.stdout.trim().split('\n').filter((l) => l.startsWith('{'))
      if (what === 'řešení' && /Warning|ERROR/.test(r.stderr)) fail(t.id, 'swipl hlásí:\n' + r.stderr.split('\n').slice(0, 8).join('\n'))
      const verdicts = t.tests.map((x, i) => (lines[i] ? judge(x, JSON.parse(lines[i]!)) : { pass: false, got: 'nic' }))
      if (what === 'řešení')
        verdicts.forEach((v, i) => {
          const x = t.tests[i]!
          if (!v.pass) fail(t.id, `test ${i} \`${x.goal}\`: čekám ${showExpect(x)}, mám ${v.got}`)
          else if (v.warn) console.log(`! ${t.id}: test ${i} \`${x.goal}\`: ${v.warn}`)
        })
      else if (verdicts.every((v) => v.pass)) fail(t.id, 'starter už projde všemi testy')
    }
  })
}

function rules(p: Pack) {
  const ids = new Set<string>()
  for (const t of p.tasks) {
    if (ids.has(t.id)) fail(t.id, 'duplicitní id')
    ids.add(t.id)
    if (!t.prompt.trim()) fail(t.id, 'chybí zadání')
    if (t.kind !== 'quiz' && (t.hints.length < 2 || t.hints.length > 3)) fail(t.id, `nápověd má být 2 až 3, je ${t.hints.length}`)
    if (t.mock && !t.points) fail(t.id, 'úloha do písemky nemá body')
    if (t.kind === 'quiz' && (!t.options.some((o) => o.ok) || t.options.some((o) => !o.why))) fail(t.id, 'kvíz: chybí správná možnost nebo vysvětlení')
    if (t.kind === 'theory' && t.points_.some((x) => !x.keys.length)) fail(t.id, 'teorie: bod bez klíčových slov')
    const html = [t.prompt, ...t.hints, t.takeaway ?? ''].join(' ')
    if (/<(?![/a-z])/i.test(html.replace(/<(code|pre)>[\s\S]*?<\/\1>/g, (m) => (/<(?!\/?(code|pre)>)/.test(m) ? '< ' : '')))) fail(t.id, 'v HTML je neošetřené <')
  }
}

async function load(name: string): Promise<Pack> {
  const m = (await import(`../src/content/${name}.ts`)) as Record<string, Pack>
  return m.default ?? Object.values(m)[0]!
}

execFileSync('ghc', ['--version'])
readFileSync(join(app, 'src/workers/harness.pl'))
for (const name of ['haskell', 'prolog', 'teorie', 'lambda'].filter((n) => !only || n === only)) {
  let p: Pack
  try {
    p = await load(name)
  } catch (e) {
    console.log(`- ${name}: ${(e as Error).message.split('\n')[0]}`)
    continue
  }
  rules(p)
  const of = <K extends Task['kind']>(k: K) => p.tasks.filter((t): t is Extract<Task, { kind: K }> => t.kind === k)
  await Promise.all([haskell(of('haskell')), prolog(of('prolog'))])
  if (name === 'lambda') {
    const { verifyLambda } = await import('../src/engine/lambdaVerify')
    for (const t of of('lambda')) for (const m of verifyLambda(t)) fail(t.id, m)
  }
  console.log(`${name}: ${p.lessons.length} lekcí, ${p.tasks.length} úloh (${p.tasks.filter((t) => t.mock).length} jen v písemkách, ${p.tasks.filter((t) => t.core).length} klíčových)`)
}
console.log(bad ? `\n${bad} problémů` : '\nVše v pořádku')
process.exit(bad ? 1 : 0)
