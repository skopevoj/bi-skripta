import { useEffect, useRef, type MutableRefObject } from 'react'
import { EditorState, RangeSetBuilder, StateEffect, StateField } from '@codemirror/state'
import { Decoration, EditorView, drawSelection, keymap, lineNumbers, type DecorationSet } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { HighlightStyle, StreamLanguage, bracketMatching, indentOnInput, indentUnit, syntaxHighlighting, type StreamParser } from '@codemirror/language'
import { haskell } from '@codemirror/legacy-modes/mode/haskell'
import { tags as t } from '@lezer/highlight'

const style = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.operatorKeyword, t.definitionKeyword, t.meta], color: 'var(--hl-kw)' },
  { tag: [t.typeName, t.className, t.namespace, t.definition(t.variableName)], color: 'var(--hl-ty)' },
  { tag: [t.number, t.bool, t.atom], color: 'var(--hl-num)' },
  { tag: [t.string, t.character], color: 'var(--hl-str)' },
  { tag: [t.comment, t.lineComment, t.blockComment], color: 'var(--hl-com)', fontStyle: 'italic' },
])

const prolog: StreamParser<object> = {
  startState: () => ({}),
  token(s) {
    if (s.eatSpace()) return null
    if (s.match(/^%.*/)) return 'comment'
    if (s.match(/^"(?:[^"\\]|\\.)*"?/) || s.match(/^'(?:[^'\\]|\\.)*'?/)) return 'string'
    if (s.match(/^(:-|\?-|\\\+|!)/) || s.match(/^is\b/)) return 'keyword'
    if (s.match(/^[A-Z_]\w*/)) return 'typeName'
    if (s.match(/^\d+/)) return 'number'
    if (s.match(/^[a-z]\w*/)) return null
    s.next()
    return null
  },
  languageData: { commentTokens: { line: '%' }, closeBrackets: { brackets: ['(', '['] } },
}

const setErr = StateEffect.define<number[]>()
const errField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    for (const e of tr.effects)
      if (e.is(setErr)) {
        const b = new RangeSetBuilder<Decoration>()
        for (const ln of [...new Set(e.value)].sort((a, c) => a - c)) {
          if (ln < 1 || ln > tr.state.doc.lines) continue
          const l = tr.state.doc.line(ln)
          b.add(l.from, l.from, Decoration.line({ class: 'cm-errline' }))
        }
        return b.finish()
      }
    return tr.docChanged ? Decoration.none : deco
  },
  provide: (f) => EditorView.decorations.from(f),
})

export type EditorHandle = { get: () => string; set: (code: string) => void; mark: (lines: number[]) => void; focus: () => void }

export function CodeEditor({ initial, lang, onRun, onChange, handle }: { initial: string; lang: 'haskell' | 'prolog'; onRun: () => void; onChange?: (code: string) => void; handle: MutableRefObject<EditorHandle | null> }) {
  const host = useRef<HTMLDivElement>(null)
  const run = useRef(onRun)
  run.current = onRun
  const change = useRef(onChange)
  change.current = onChange

  useEffect(() => {
    const view = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: initial,
        extensions: [
          lineNumbers(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          indentUnit.of('    '),
          EditorState.tabSize.of(4),
          StreamLanguage.define(lang === 'haskell' ? haskell : prolog),
          syntaxHighlighting(style),
          errField,
          EditorView.updateListener.of((u) => u.docChanged && change.current?.(u.state.doc.toString())),
          keymap.of([{ key: 'Mod-Enter', preventDefault: true, run: () => (run.current(), true) }, indentWithTab, ...defaultKeymap, ...historyKeymap]),
          EditorView.contentAttributes.of({ 'aria-label': lang === 'haskell' ? 'Kód v Haskellu' : 'Kód v Prologu', spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' }),
        ],
      }),
    })
    handle.current = {
      get: () => view.state.doc.toString(),
      set: (code) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code }, selection: { anchor: 0 } }),
      mark: (lines) => view.dispatch({ effects: setErr.of(lines) }),
      focus: () => view.focus(),
    }
    return () => {
      handle.current = null
      view.destroy()
    }
    // The editor owns its text; a different task remounts it through `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <div className="pp-ed" ref={host} />
}
