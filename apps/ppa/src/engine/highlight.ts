// Tiny highlighters for read-only code (classes .k .t .n .s .c from @skripta/ui).
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const HS = /(--[^\n]*|\{-[\s\S]*?-\})|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\]|\\.)')|\b(case|of|if|then|else|let|in|where|data|deriving|module|import|hiding|type|class|instance|undefined)\b|\b([A-Z][A-Za-z0-9_']*)|\b(\d+)\b/g
const PL = /(%[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\]|\\.)*')|(:-|\?-|\bis\b|\\\+|!|-->)|\b([A-Z_][A-Za-z0-9_]*)|\b(\d+)\b/g
const LC = /(\bpozn\b)|(")|(λ)|\b([A-Z][A-Z0-9_]*)\b|\b(\d+)\b/g
const CLS = ['', 'c', 's', 'k', 't', 'n']

export function highlight(src: string, lang?: string): string {
  const re = lang === 'prolog' ? PL : lang === 'lambda' ? LC : lang === 'haskell' || !lang ? HS : null
  if (!re) return esc(src)
  let o = ''
  let last = 0
  for (const m of src.matchAll(re)) {
    const i = m.slice(1).findIndex((x) => x !== undefined) + 1
    o += esc(src.slice(last, m.index)) + `<span class="${CLS[i]}">${esc(m[0])}</span>`
    last = m.index! + m[0].length
  }
  return o + esc(src.slice(last))
}
