// Copies the in-browser compilers (MicroHs, SWI-Prolog) from node_modules to public/runtime.
// They run in classic workers, which come from src/workers, so they are served as plain files.
import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const app = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const pkgDir = (name) => {
  for (const p of require.resolve.paths(name)) if (existsSync(join(p, name, 'package.json'))) return join(p, name)
  throw new Error(`${name} není nainstalovaný, spusť npm install`)
}
const out = join(app, 'public/runtime')
mkdirSync(join(out, 'hs/mhs'), { recursive: true })
mkdirSync(join(out, 'hs/pkgs'), { recursive: true })
mkdirSync(join(out, 'pl'), { recursive: true })
const hs = join(pkgDir('@live-codes/browser-haskell'), 'dist')
for (const f of ['browser-haskell.iife.js', 'mhs/mhs-embed.js', 'mhs/mhs-embed.wasm', 'pkgs/index.json']) cpSync(join(hs, f), join(out, 'hs', f))
const pl = join(pkgDir('swipl-wasm'), 'dist/swipl')
for (const f of ['swipl-web.js', 'swipl-web.wasm', 'swipl-web.data']) cpSync(join(pl, f), join(out, 'pl', f))
for (const f of ['hs-worker.js', 'hs-core.js', 'hs-frame.html', 'pl-worker.js', 'harness.pl']) cpSync(join(app, 'src/workers', f), join(out, f))
