/* Classic worker: SWI-Prolog (WebAssembly). Every run gets a fresh module that is wiped afterwards. */
importScripts('pl/swipl-web.js')
const base = self.location.href.replace(/[^/]*$/, '') + 'pl/'
let log = []
const boot = self.SWIPL({
  arguments: ['-q'],
  locateFile: (p) => base + p,
  print: (t) => log.push(t),
  printErr: (t) => log.push(t),
})
boot.then(
  () => self.postMessage({ type: 'ready' }),
  (e) => self.postMessage({ type: 'fail', error: String((e && e.message) || e) }),
)
let ready = false
async function init() {
  const pl = await boot
  if (!ready) {
    const src = await (await fetch(self.location.href.replace(/[^/]*$/, '') + 'harness.pl')).text()
    pl.FS.writeFile('/harness.pl', src)
    pl.prolog.query("use_module('/harness.pl')").once()
    ready = true
  }
  return pl
}
const str = (x) => (x == null ? '' : typeof x === 'object' && 'v' in x ? String(x.v) : String(x))
self.onmessage = async (e) => {
  const { id, code, tests } = e.data
  try {
    const pl = await init()
    pl.FS.writeFile('/user.pl', ':- style_check(-discontiguous).\n' + code)
    log = []
    pl.prolog.query('t_wipe').once()
    pl.prolog.query("load_files(user:'/user.pl', [silent(false), if(true)])").once()
    self.postMessage({ type: 'loaded', id, log: log.slice() })
    for (let i = 0; i < tests.length; i++) {
      log = []
      const r = pl.prolog
        .query('t_run(G, Max, O), O =.. [K, A | R], (R = [Mo] -> true ; Mo = false), (is_list(A) -> atomic_list_concat(A, "\\x01\\", T0), length(A, N) ; T0 = A, N = 1), atom_string(T0, T)', { G: tests[i].goal, Max: tests[i].max || 10 })
        .once()
      const kind = str(r.K)
      const text = str(r.T)
      self.postMessage({ type: 'test', id, i, kind, sols: kind === 'err' ? [] : Number(r.N) ? text.split('\u0001') : [], more: str(r.Mo) === 'true', error: kind === 'err' ? text : null, log: log.slice() })
    }
    self.postMessage({ type: 'done', id })
  } catch (err) {
    self.postMessage({ type: 'done', id, error: String((err && err.message) || err), log: log.slice() })
  }
}
