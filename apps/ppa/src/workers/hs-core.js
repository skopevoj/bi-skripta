/* MicroHs driver shared by the worker and by the iframe fallback. Expects `post(message)` in the global scope. */
const { createHaskell, MicroHs } = self.BrowserHaskell
let line = ''
let live = false
const append = MicroHs.prototype.appendOut
MicroHs.prototype.appendOut = function (x) {
  const before = this.out.length
  append.call(this, x)
  if (!live) return
  // Line by line, so results of finished tests survive an endless loop in a later one.
  line += this.out.slice(before)
  const i = line.lastIndexOf('\n')
  if (i >= 0) {
    self.post({ type: 'out', text: line.slice(0, i + 1) })
    line = ''
  }
}
const boot = createHaskell({ baseUrl: self.location.href.replace(/[^/]*$/, '') + 'hs/', timeout: 120000 })
boot.then(
  () => self.post({ type: 'ready' }),
  (e) => self.post({ type: 'fail', error: String((e && e.message) || e) }),
)
self.addEventListener('unhandledrejection', (e) => self.post({ type: 'fail', error: String((e.reason && e.reason.message) || e.reason) }))
self.runHaskell = async ({ id, code }) => {
  const hs = await boot
  line = ''
  live = true
  let m
  try {
    const r = await hs.run({ code })
    m = { error: r.error, output: r.output, ms: r.durationMs }
  } catch (err) {
    m = { error: String((err && err.message) || err), output: '', ms: 0 }
  }
  live = false
  self.post({ type: 'done', id, ...m })
}
