/*
 * Classic worker with MicroHs, so that an endless loop can be terminated without freezing the page.
 * Browsers give workers only about half of the native stack of the main thread and MicroHs needs more to start.
 * A wasm function called through WebAssembly.promising (JSPI) runs on its own full-size stack, so `main` goes through it.
 * Without JSPI the page falls back to hs-frame.html.
 */
self.post = (m) => self.postMessage(m)
const glue = new XMLHttpRequest()
glue.open('GET', 'hs/mhs/mhs-embed.js', false)
glue.send()
const main = /_main=(?:Module\["_main"\]=)?wasmExports\["([^"]+)"\]/.exec(glue.responseText)
if (!main || typeof WebAssembly.promising !== 'function') self.post({ type: 'fail', error: 'JSPI není k dispozici' })
else {
  const patch = (r) => {
    const instance = r.instance || r
    const exports = { ...instance.exports }
    exports[main[1]] = WebAssembly.promising(instance.exports[main[1]])
    return r.instance ? { module: r.module, instance: { exports } } : { exports }
  }
  for (const k of ['instantiate', 'instantiateStreaming']) {
    const f = WebAssembly[k].bind(WebAssembly)
    WebAssembly[k] = async (...a) => patch(await f(...a))
  }
  importScripts('hs/browser-haskell.iife.js', 'hs-core.js')
  self.onmessage = (e) => self.runHaskell(e.data)
}
