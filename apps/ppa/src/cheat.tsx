// The facts from the official exam cheat sheet (allowed at the exam), as a page and as a dialog.
import { useEffect, useRef } from 'react'
import { Blocks, DocHeader, Icon, Page, type CoreBlock } from '@skripta/ui'
import { useTitle } from './pages'

const BLOCKS: CoreBlock[] = [
  { kind: 'h3', title: 'λ-kalkulus' },
  {
    kind: 'table',
    head: ['Co', 'Definice'],
    rows: [
      ['Čísla', '<code>0 = λs z. z</code>, <code>1 = λs z. s z</code>, <code>2 = λs z. s (s z)</code>, …'],
      ['Aritmetika', '<code>SUCC = λx s z. s (x s z)</code><br><code>ADD = λx y s z. x s (y s z)</code><br><code>MUL = λx y s z. x (y s) z</code><br><code>PRED = λx s z. x (λf g. g (f s)) (λg. z) (λm. m)</code>'],
      ['Test na nulu', '<code>ZERO = λn. n (λx. F) T</code>'],
      ['Logika', '<code>T = λt f. t</code>, <code>F = λt f. f</code><br><code>AND = λx y. x y F</code>, <code>OR = λx y. x T y</code>, <code>NOT = λx t f. x f t</code>'],
      ['Y-kombinátor', '<code>Y = λf. (λx. f (x x)) (λx. f (x x))</code>'],
    ],
  },
  { kind: 'h3', title: 'Haskell' },
  {
    kind: 'code',
    lang: 'haskell',
    code: 'data List a = Nil | Cons a (List a)\n    deriving Show\n\ncase lst of\n    Nil        -> 0\n    Cons hd tl -> hd + sum tl\n\nif mod a 2 == 0 then 0 else a\n\n(\\x y -> x*x > y)\n\nlet\n    var  = a + 2\n    go x = if x <= 0 then 0 else x + go (x-1)\nin\n    go var',
  },
  {
    kind: 'table',
    head: ['Funkce', 'Co udělá se seznamem 1, 2, 3'],
    rows: [
      ['<code>foldr fn z</code>', '<code>fn 1 (fn 2 (fn 3 z))</code>'],
      ['<code>foldl fn z</code>', '<code>fn (fn (fn z 1) 2) 3</code>'],
      ['<code>map fn</code>', '<code>Cons (fn 1) (Cons (fn 2) …)</code>'],
      ['<code>filter p</code>', 'nechá prvky, pro které je <code>p</code> True'],
    ],
  },
  { kind: 'p', html: 'V ghci: <code>:l soubor</code> načte, <code>:r</code> načte znovu, <code>:t výraz</code> ukáže typ, <code>:q</code> skončí.' },
  { kind: 'h3', title: 'Prolog' },
  {
    kind: 'list',
    ordered: false,
    items: [
      'Čísla: <code>X is 1+Y</code>, <code>X &gt;= Y</code>, <code>X =&lt; Y</code>, <code>X+1 =:= Z-Y</code>, <code>X // Y</code>, <code>abs(X)</code>',
      'Seznamy: <code>is_list(X)</code>, <code>[]</code>, <code>[H|T]</code>, <code>[H1,H2|T]</code>',
      '<code>,</code> a zároveň, <code>;</code> nebo, <code>!</code> řez, <code>findall</code>, <code>fail</code>, <code>=</code> unifikuje se, <code>\\=</code> neunifikuje se',
      'V swipl: <code>consult("code.pl").</code> načte soubor, <code>trace.</code> a <code>notrace.</code> krokování',
    ],
  },
]

export function CheatPage() {
  useTitle('Tahák')
  return (
    <Page>
      <DocHeader title="Tahák" />
      <p className="sk-lede">Tohle dostaneš vytištěné u zkoušky, vlastní mít nesmíš. Nauč se, kde co je.</p>
      <Blocks blocks={BLOCKS} secId="tahak" />
    </Page>
  )
}

export function CheatDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) ref.current?.showModal()
    else ref.current?.close()
  }, [open])
  return (
    <dialog ref={ref} className="pp-dialog" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="sk-doc">
        <button type="button" className="sk-ib pp-x" aria-label="Zavřít" onClick={onClose}>
          <Icon name="x" />
        </button>
        <Blocks blocks={BLOCKS} secId="tahak-d" />
      </div>
    </dialog>
  )
}
