import type { Pack, Task } from './types'

const c = (s: string) => `<code>${s}</code>`

const redukce: Task[] = [
  {
    id: 'lc-zavorky', lesson: 'lc-redukce', kind: 'quiz', title: 'Skryté závorky', level: 1, core: true,
    prompt: `Které zápisy znamenají totéž co ${c('a b c d')}?`,
    options: [
      { text: c('((a b) c) d'), ok: true, why: 'Aplikace se závorkuje zleva.' },
      { text: c('a (b (c d))'), ok: false, why: 'Tohle je závorkování zprava, jiný výraz.' },
      { text: c('(a b) c d'), ok: true, why: 'Závorky kolem prvních dvou jsou zbytečné, ale správně.' },
      { text: c('a (b c) d'), ok: false, why: 'Tady dostává <code>a</code> jako argument celé <code>b c</code>.' },
    ],
    hints: [],
    takeaway: `Když si nejsi jistý, jestli je v ${c('a b c')} co redukovat, dopiš si závorky zleva: ${c('(a b) c')}.`,
  },
  {
    id: 'lc-volne', lesson: 'lc-redukce', kind: 'quiz', title: 'Volné proměnné', level: 1,
    prompt: 'Ve kterých výrazech je nějaká volná proměnná?',
    options: [
      { text: c('λx. x y'), ok: true, why: '<code>y</code> nemá svoji λ, je volná.' },
      { text: c('λx y. y x'), ok: false, why: 'Obě proměnné mají svoji λ.' },
      { text: c('(λx. x) x'), ok: true, why: 'Poslední <code>x</code> je mimo dosah λ, tělo končí závorkou.' },
      { text: c('λs z. s (s z)'), ok: false, why: 'Churchova čísla volné proměnné nemají.' },
    ],
    hints: [],
  },
  {
    id: 'lc-beta1', lesson: 'lc-redukce', kind: 'lambda', mode: 'reduce', title: 'První β-redukce', level: 1, core: true,
    prompt: `Uprav výraz ${c('(λx y. y x) a b')} do normálního tvaru.`,
    start: '(λx y. y x) a b', goal: 'b a',
    steps: ['(λx y. y x) a b', '(λy. y a) b', 'b a'],
    hints: ['První argument <code>a</code> patří první proměnné za λ, tedy <code>x</code>.', 'Škrtni <code>x</code> za λ a všude v těle ho nahraď <code>a</code>: <code>(λy. y a) b</code>.'],
    takeaway: 'Argumenty se berou zleva po jednom: první argument do první proměnné.',
  },
  {
    id: 'lc-beta2', lesson: 'lc-redukce', kind: 'lambda', mode: 'reduce', title: 'Víc výskytů', level: 1, core: true,
    prompt: `Uprav ${c('(λx. x (x y)) (λa. a)')} do normálního tvaru.`,
    start: '(λx. x (x y)) (λa. a)', goal: 'y',
    steps: ['(λx. x (x y)) (λa. a)', '(λa. a) ((λa. a) y)', '(λa. a) y', 'y'],
    hints: ['<code>x</code> je v těle dvakrát, dosadit musíš na obě místa.', 'Argument je celý výraz <code>(λa. a)</code>, při dosazení ho nech v závorce.'],
  },
  {
    id: 'lc-alfa', lesson: 'lc-redukce', kind: 'lambda', mode: 'reduce', title: 'Nejdřív přejmenovat', level: 2, core: true,
    prompt: `Uprav ${c('(λx y. x y) y')} do normálního tvaru. Pozor na zachycení proměnné.`,
    start: '(λx y. x y) y', goal: 'y',
    steps: ['(λx y. x y) y', '(λx z. x z) y', 'λz. y z', 'y'],
    hints: ['Kdybys dosadil hned, volné <code>y</code> by spadlo pod <code>λy</code> a změnil by se význam.', 'α: přejmenuj vázané <code>y</code>, třeba na <code>z</code>. Pak teprve β.', 'Vyjde <code>λz. y z</code> a to jde ještě zjednodušit η-konverzí.'],
    takeaway: 'Než dosadíš, podívej se, jestli má argument volnou proměnnou, která se v těle jmenuje stejně jako nějaká λ. Když ano, přejmenuj.',
  },
  {
    id: 'lc-stin', lesson: 'lc-redukce', kind: 'lambda', mode: 'reduce', title: 'Stejné jméno uvnitř', level: 2,
    prompt: `Uprav ${c('(λx. x (λx. x)) a')} do normálního tvaru.`,
    start: '(λx. x (λx. x)) a', goal: 'a (λx. x)',
    steps: ['(λx. x (λx. x)) a', 'a (λx. x)'],
    hints: ['Vnitřní <code>λx</code> má svoje vlastní <code>x</code>. To do vnější λ nepatří.', 'Dosazuješ jen za <code>x</code>, které patří vnější λ, tedy to první.'],
  },
  {
    id: 'lc-nf-kviz', lesson: 'lc-redukce', kind: 'quiz', title: 'Je to normální tvar?', level: 2, core: true,
    prompt: 'Které výrazy už jsou v normálním tvaru?',
    options: [
      { text: c('λx y. x (y x)'), ok: true, why: 'Žádná λ nestojí hned před argumentem, není co redukovat.' },
      { text: c('x (λy. y) z'), ok: true, why: 'Závorky zleva: <code>(x (λy. y)) z</code>. Funkcí je <code>x</code>, ne λ.' },
      { text: c('λx. (λy. y) x'), ok: false, why: 'Uvnitř těla je redex <code>(λy. y) x</code>.' },
      { text: c('(λx. x x) (λx. x x)'), ok: false, why: 'Je to redex. Navíc se redukuje sám na sebe, takže normální tvar nemá.' },
    ],
    hints: [],
    takeaway: 'Hledej tvar <code>(λ…) něco</code> kdekoli ve výrazu. Když tam není, je to normální tvar.',
  },
  {
    id: 'lc-normalni', lesson: 'lc-redukce', kind: 'lambda', mode: 'reduce', order: 'normal', title: 'Normální pořadí', level: 2, core: true,
    prompt: `Vyhodnoť ${c('(λx y. y y) ((λz. z) a) b')} v <strong>normálním</strong> pořadí.`,
    start: '(λx y. y y) ((λz. z) a) b', goal: 'b b',
    steps: ['(λx y. y y) ((λz. z) a) b', '(λy. y y) b', 'b b'],
    hints: ['Normální pořadí = vždy nejlevější vnější redex. Argument <code>(λz. z) a</code> zatím neupravuj.', 'Dosadíš celý argument za <code>x</code>. To ale v těle není, takže zmizí.'],
  },
  {
    id: 'lc-aplikativni', lesson: 'lc-redukce', kind: 'lambda', mode: 'reduce', order: 'applicative', title: 'Aplikativní pořadí', level: 2,
    prompt: `Vyhodnoť ${c('(λx y. y y) ((λz. z) a) b')} v <strong>aplikativním</strong> pořadí.`,
    start: '(λx y. y y) ((λz. z) a) b', goal: 'b b',
    steps: ['(λx y. y y) ((λz. z) a) b', '(λx y. y y) a b', '(λy. y y) b', 'b b'],
    hints: ['Aplikativní pořadí = nejdřív vyhodnoť argument, pak teprve dosaď.', 'Prvním krokem je <code>(λz. z) a</code> na <code>a</code>.'],
    takeaway: 'Výsledek je stejný, jen cesta jiná. Kdyby byl argument Ω, aplikativní pořadí by se zacyklilo a normální by doběhlo.',
  },
  {
    id: 'lc-dlouha', lesson: 'lc-redukce', kind: 'lambda', mode: 'reduce', title: 'Celé vyhodnocení', level: 2, core: true,
    prompt: `Uprav ${c('(λx y z. x z (y z)) (λa b. a) c d')} do normálního tvaru.`,
    start: '(λx y z. x z (y z)) (λa b. a) c d', goal: 'd',
    steps: ['(λx y z. x z (y z)) (λa b. a) c d', '(λy z. (λa b. a) z (y z)) c d', '(λz. (λa b. a) z (c z)) d', '(λa b. a) d (c d)', '(λb. d) (c d)', 'd'],
    hints: ['Ber argumenty postupně: nejdřív <code>(λa b. a)</code> za <code>x</code>, pak <code>c</code> za <code>y</code>, pak <code>d</code> za <code>z</code>.', '<code>z</code> je v těle dvakrát.', 'Po dosazení zbyde <code>(λa b. a) d (c d)</code> a to vrátí první argument.'],
  },
]

const funkce: Task[] = [
  {
    id: 'lc-cisla', lesson: 'lc-funkce', kind: 'quiz', title: 'Churchova čísla', level: 1, core: true,
    prompt: 'Co platí o Churchových číslech?',
    options: [
      { text: `${c('λs z. s (s (s z))')} je 3`, ok: true, why: 'Číslo n použije <code>s</code> n-krát na <code>z</code>.' },
      { text: `${c('λs z. s s s z')} je 3`, ok: false, why: 'Bez závorek je to <code>((s s) s) z</code>, úplně jiný výraz.' },
      { text: `${c('λs z. z')} je 0`, ok: true, why: 'Nula použití <code>s</code>. Je to zároveň F, jen s jinými jmény.' },
      { text: `${c('3 f a')} se zjednoduší na ${c('f (f (f a))')}`, ok: true, why: 'Přesně tohle číslo dělá: n-krát zavolá funkci.' },
    ],
    hints: [],
  },
  {
    id: 'lc-succ', lesson: 'lc-funkce', kind: 'lambda', mode: 'reduce', title: 'SUCC 1', level: 1,
    prompt: `Vyhodnoť ${c('SUCC 1')} v čistém λ-kalkulu. Definici ${c('SUCC')} máš na taháku.`,
    start: 'SUCC 1', goal: 'λs z. s (s z)',
    steps: ['SUCC 1', '(λx s z. s (x s z)) 1', 'λs z. s (1 s z)', 'λs z. s ((λs z. s z) s z)', 'λs z. s (s z)'],
    hints: ['Rozepiš jen <code>SUCC</code>, číslo 1 nech zatím jako 1.', 'Po dosazení máš <code>λs z. s (1 s z)</code>. Teď rozepiš i 1.'],
    takeaway: 'Makra rozepisuj, až když je potřebuješ. Ušetří to půlku psaní.',
  },
  {
    id: 'lc-2x1-sestav', lesson: 'lc-funkce', kind: 'lambda', mode: 'build', normal: true, title: '2x + 1 z hlavy', level: 2, core: true,
    prompt: `Napiš λ-funkci v <strong>normálním tvaru</strong>, která pro Churchovo číslo x vrátí 2x + 1.`,
    checks: [{ apply: 'ANSWER 0', expect: '1' }, { apply: 'ANSWER 1', expect: '3' }, { apply: 'ANSWER 3', expect: '7' }],
    solution: 'λx s z. s (x s (x s z))',
    hints: ['Výsledek je zase číslo, takže začni <code>λx s z.</code> a v těle poskládej správný počet <code>s</code>.', '<code>x s z</code> je x použití <code>s</code>. Co když místo <code>z</code> dáš další <code>x s z</code>?', 'Dvakrát x: <code>x s (x s z)</code>. A ještě jedno <code>s</code> navrch.'],
    takeaway: 'Číslo je cyklus: <code>x s (…)</code> = x-krát přidej <code>s</code> před to, co je v závorce.',
  },
  {
    id: 'lc-2x1-odvod', lesson: 'lc-funkce', kind: 'lambda', mode: 'reduce', title: '2x + 1 s postupem', level: 2, core: true,
    prompt: `Odvoď normální tvar funkce 2x + 1: uprav ${c('λx. ADD (MUL 2 x) 1')} tak, aby nezbylo žádné makro ani redex.`,
    start: 'λx. ADD (MUL 2 x) 1', goal: 'λx s z. x s (x s (s z))',
    steps: ['λx. ADD (MUL 2 x) 1', 'λx. (λa b s z. a s (b s z)) (MUL 2 x) 1', 'λx s z. MUL 2 x s (1 s z)', 'λx s z. (λa b s z. a (b s) z) 2 x s (1 s z)', 'λx s z. 2 (x s) (1 s z)', 'λx s z. x s (x s (1 s z))', 'λx s z. x s (x s (s z))'],
    hints: ['Rozepiš jen vnější <code>ADD</code>. Proměnné si přejmenuj (třeba a, b), ať se nepletou s x.', '<code>ADD a b = λs z. a s (b s z)</code>, tedy <code>λx s z. MUL 2 x s (1 s z)</code>.', '<code>MUL 2 x s q = 2 (x s) q = x s (x s q)</code>'],
    takeaway: 'U zkoušky chtějí postup. Tohle je bezpečná cesta, i když výsledek nevidíš hned.',
  },
  {
    id: 'lc-2x1-dosad', lesson: 'lc-funkce', kind: 'lambda', mode: 'reduce', title: 'Dosazení čísla 2', level: 2,
    prompt: `Vyhodnoť ${c('(λx s z. s (x s (x s z))) 2')} v čistém λ-kalkulu.`,
    start: '(λx s z. s (x s (x s z))) 2', goal: 'λs z. s (s (s (s (s z))))',
    steps: ['(λx s z. s (x s (x s z))) 2', 'λs z. s (2 s (2 s z))', 'λs z. s (2 s (s (s z)))', 'λs z. s (s (s (s (s z))))'],
    hints: ['Číslo 2 dosaď na obě místa za x.', '<code>2 s q</code> je <code>s (s q)</code>, ať je <code>q</code> cokoli.'],
  },
  {
    id: 'lc-soucet', lesson: 'lc-funkce', kind: 'lambda', mode: 'build', normal: true, title: 'x + 3y', level: 3,
    prompt: 'Napiš v normálním tvaru funkci dvou čísel, která vrátí x + 3y.',
    checks: [{ apply: 'ANSWER 0 0', expect: '0' }, { apply: 'ANSWER 2 1', expect: '5' }, { apply: 'ANSWER 1 2', expect: '7' }],
    solution: 'λx y s z. x s (y s (y s (y s z)))',
    hints: ['Tři y za sebou a pak x: pořád jen řetěz <code>něco s (…)</code>.', 'Začni zevnitř: <code>y s z</code> je y. Obal to dalším <code>y s (…)</code>.'],
  },
  {
    id: 'lc-nand', lesson: 'lc-funkce', kind: 'lambda', mode: 'reduce', title: 'NAND s postupem', level: 2, core: true,
    prompt: `Odvoď funkci NAND v normálním tvaru: uprav ${c('λx y. NOT (AND x y)')}, dokud nezbude žádné makro ani redex.`,
    start: 'λx y. NOT (AND x y)', goal: 'λx y t f. x y (λt f. f) f t',
    steps: ['λx y. NOT (AND x y)', 'λx y. (λa t f. a f t) (AND x y)', 'λx y t f. AND x y f t', 'λx y t f. (λa b. a b F) x y f t', 'λx y t f. x y F f t', 'λx y t f. x y (λt f. f) f t'],
    hints: ['Zvenku dovnitř: nejdřív rozepiš <code>NOT</code>.', '<code>NOT a = λt f. a f t</code>, takže dostaneš <code>λx y t f. AND x y f t</code>.', '<code>AND x y = x y F</code>. Nakonec rozepiš i <code>F</code>, jinak to není čistý λ-kalkulus.'],
    takeaway: 'NOT jen prohodí dva poslední argumenty. AND je <code>x y F</code>, OR je <code>x T y</code>.',
  },
  {
    id: 'lc-nand-tf', lesson: 'lc-funkce', kind: 'lambda', mode: 'reduce', title: 'NAND T F', level: 2, core: true,
    prompt: `Vyhodnoť ${c('(λx y t f. x y F f t) T F')}. Má vyjít T.`,
    start: '(λx y t f. x y F f t) T F', goal: 'λt f. t',
    steps: ['(λx y t f. x y F f t) T F', '(λy t f. T y F f t) F', 'λt f. T F F f t', 'λt f. F f t', 'λt f. t'],
    hints: ['Dosaď oba argumenty: <code>λt f. T F F f t</code>.', '<code>T a b = a</code>, <code>F a b = b</code>. Závorky zleva: <code>(T F F) f t</code>.'],
    takeaway: 'T vybere první argument, F druhý. S tímhle vyhodnotíš každou logickou úlohu bez rozepisování.',
  },
  {
    id: 'lc-impl', lesson: 'lc-funkce', kind: 'lambda', mode: 'build', normal: true, title: 'Implikace', level: 2,
    prompt: 'Sestav v normálním tvaru implikaci x ⇒ y (stejné jako ¬x ∨ y).',
    checks: [{ apply: 'ANSWER T T', expect: 'T' }, { apply: 'ANSWER T F', expect: 'F' }, { apply: 'ANSWER F T', expect: 'T' }, { apply: 'ANSWER F F', expect: 'T' }],
    solution: 'λx y. x y (λt f. t)',
    hints: ['Zeptej se: když je x pravda, co je výsledek? A když je nepravda?', 'Bool vybírá: <code>x (výsledek pro T) (výsledek pro F)</code>.', 'Pro T je výsledek y, pro F je to T, rozepsané jako <code>λt f. t</code>.'],
    takeaway: 'Každou logickou funkci jde napsat jako <code>x (…když T…) (…když F…)</code>.',
  },
  {
    id: 'lc-xor', lesson: 'lc-funkce', kind: 'lambda', mode: 'build', normal: true, title: 'XOR', level: 3,
    prompt: 'Sestav v normálním tvaru XOR (pravda, když se x a y liší).',
    checks: [{ apply: 'ANSWER T T', expect: 'F' }, { apply: 'ANSWER T F', expect: 'T' }, { apply: 'ANSWER F T', expect: 'T' }, { apply: 'ANSWER F F', expect: 'F' }],
    solution: 'λx y. x (λt f. y f t) y',
    hints: ['Když je x pravda, výsledek je opak y. Když není, výsledek je y.', 'Opak y bez makra: <code>λt f. y f t</code>.'],
  },
]

const FACT = 'λf n. ZERO n 1 (* n (f (- n 1)))'
const SUM = 'λf n. ZERO n 0 (+ n (f (- n 1)))'
const TWO = 'λf n. ZERO n 3 (ZERO (- n 1) 4 (+ 2 (f (- n 2))))'
const FIB = 'λf n. ZERO n 0 (ZERO (- n 1) 1 (+ (f (- n 1)) (f (- n 2))))'

const rekurze: Task[] = [
  {
    id: 'lc-y-rozepis', lesson: 'lc-y', kind: 'lambda', mode: 'reduce', title: 'Co dělá Y', level: 1, core: true,
    prompt: `Rozepiš ${c('Y g')} a redukuj, dokud se ${c('g')} neobjeví na začátku.`,
    start: 'Y g', goal: 'g ((λx. g (x x)) (λx. g (x x)))',
    steps: ['Y g', '(λf. (λx. f (x x)) (λx. f (x x))) g', '(λx. g (x x)) (λx. g (x x))', 'g ((λx. g (x x)) (λx. g (x x)))'],
    hints: ['Napiš definici <code>Y</code> z taháku a dosaď <code>g</code> za <code>f</code>.', 'Pak jednou β: do levé závorky dosaď celou pravou závorku za <code>x</code>.'],
    takeaway: 'V závorce za <code>g</code> je zase <code>Y g</code>. Proto smíš psát rovnou <code>Y g = g (Y g)</code>.',
  },
  {
    id: 'lc-r-fakt', lesson: 'lc-y', kind: 'lambda', mode: 'build', symbolic: true, recursive: true, title: 'Faktoriál', level: 1, core: true,
    prompt: `Napiš R tak, aby ${c('Y R n')} počítalo faktoriál: R(0) = 1, R(n) = n · R(n − 1). Operátory piš před argumenty, třeba ${c('* n 2')}, podmínka je ${c('ZERO n')}.`,
    checks: [{ apply: 'Y ANSWER 0', expect: '1' }, { apply: 'Y ANSWER 1', expect: '1' }, { apply: 'Y ANSWER 4', expect: '24' }],
    solution: FACT,
    hints: ['Vždycky začni <code>λf n.</code>, kde <code>f</code> je „já sám“.', '<code>ZERO n (když je n nula) (jinak)</code>', 'Jinak = <code>* n (f (- n 1))</code>'],
    takeaway: 'Kostra: <code>λf n. ZERO n základ (krok s f (- n 1))</code>.',
  },
  {
    id: 'lc-r-linear', lesson: 'lc-y', kind: 'lambda', mode: 'build', symbolic: true, recursive: true, title: 'Jednoduchá rovnice', level: 1,
    prompt: 'Zapiš R pro rovnici R(0) = 2, R(n) = 3 + R(n − 1).',
    checks: [{ apply: 'Y ANSWER 0', expect: '2' }, { apply: 'Y ANSWER 1', expect: '5' }, { apply: 'Y ANSWER 3', expect: '11' }],
    solution: 'λf n. ZERO n 2 (+ 3 (f (- n 1)))',
    hints: ['Stejná kostra jako faktoriál, jen jiný základ a jiný krok.', '<code>+ 3 (f (- n 1))</code>'],
  },
  {
    id: 'lc-r-dva', lesson: 'lc-y', kind: 'lambda', mode: 'build', symbolic: true, recursive: true, title: 'Dva základní případy', level: 2, core: true,
    prompt: 'Zapiš R pro rovnici R(0) = 3, R(1) = 4, R(n) = 2 + R(n − 2).',
    checks: [{ apply: 'Y ANSWER 0', expect: '3' }, { apply: 'Y ANSWER 1', expect: '4' }, { apply: 'Y ANSWER 4', expect: '7' }, { apply: 'Y ANSWER 5', expect: '8' }],
    solution: TWO,
    hints: ['Dva základy = dvě podmínky v sobě.', 'Jestli je n jedna, zjistíš jako <code>ZERO (- n 1)</code>.', '<code>ZERO n 3 (ZERO (- n 1) 4 (…))</code>'],
    takeaway: 'Test na jedničku je <code>ZERO (- n 1)</code> a musí být až za testem na nulu.',
  },
  {
    id: 'lc-r-fib', lesson: 'lc-y', kind: 'lambda', mode: 'build', symbolic: true, recursive: true, title: 'Fibonacci', level: 2, core: true,
    prompt: 'Zapiš R pro R(0) = 0, R(1) = 1, R(n) = R(n − 1) + R(n − 2).',
    checks: [{ apply: 'Y ANSWER 0', expect: '0' }, { apply: 'Y ANSWER 1', expect: '1' }, { apply: 'Y ANSWER 5', expect: '5' }],
    solution: FIB,
    hints: ['Dva základní případy, stejně jako minule.', 'V kroku voláš <code>f</code> dvakrát: <code>+ (f (- n 1)) (f (- n 2))</code>.'],
    takeaway: 'Fibonacci je u zkoušky nejčastější rovnice. Tenhle zápis musíš dát poslepu.',
  },
  {
    id: 'lc-y-soucet', lesson: 'lc-y', kind: 'lambda', mode: 'reduce', symbolic: true, macros: { R: SUM }, title: 'Vyhodnoť Y R 2', level: 2, core: true,
    prompt: `Je dáno ${c(`R = ${SUM}`)} (součet čísel do n). Vyhodnoť ${c('Y R 2')}. Aritmetiku počítej rovnou.`,
    start: 'Y R 2', goal: '3',
    steps: ['Y R 2', 'R (Y R) 2', 'ZERO 2 0 (+ 2 (Y R (- 2 1)))', '+ 2 (Y R 1)', '+ 2 (R (Y R) 1)', '+ 2 (ZERO 1 0 (+ 1 (Y R (- 1 1))))', '+ 2 (+ 1 (Y R 0))', '+ 2 (+ 1 (R (Y R) 0))', '+ 2 (+ 1 (ZERO 0 0 (+ 0 (Y R (- 0 1)))))', '+ 2 (+ 1 0)', '3'],
    hints: ['Každé kolo má tři řádky: <code>Y R 2</code> → <code>R (Y R) 2</code> → dosazené tělo R.', 'Za <code>f</code> dosazuješ celé <code>Y R</code>, za <code>n</code> číslo.', '<code>ZERO 2</code> je F, takže vezmeš druhou větev: <code>+ 2 (Y R 1)</code>.'],
    takeaway: '<code>Y R</code> nerozepisuj, dokud nestojí vepředu. Zbytek je opisování.',
  },
  {
    id: 'lc-y-dva', lesson: 'lc-y', kind: 'lambda', mode: 'reduce', symbolic: true, macros: { R: TWO }, title: 'Vyhodnoť Y R 4', level: 2,
    prompt: `Je dáno ${c(`R = ${TWO}`)}. Vyhodnoť ${c('Y R 4')}.`,
    start: 'Y R 4', goal: '7',
    steps: ['Y R 4', 'R (Y R) 4', 'ZERO 4 3 (ZERO (- 4 1) 4 (+ 2 (Y R (- 4 2))))', 'ZERO 3 4 (+ 2 (Y R (- 4 2)))', '+ 2 (Y R 2)', '+ 2 (R (Y R) 2)', '+ 2 (ZERO 1 4 (+ 2 (Y R (- 2 2))))', '+ 2 (+ 2 (Y R 0))', '+ 2 (+ 2 (R (Y R) 0))', '+ 2 (+ 2 3)', '7'],
    hints: ['<code>Y R 4</code> → <code>R (Y R) 4</code> → tělo.', 'Obě podmínky vyjdou F, zbyde <code>+ 2 (Y R 2)</code>. A znovu.'],
  },
  {
    id: 'lc-y-zero', lesson: 'lc-y', kind: 'lambda', mode: 'reduce', symbolic: true, macros: { R: FIB }, title: 'Jen do prvního ZERO', level: 2,
    prompt: `Je dáno ${c(`R = ${FIB}`)}. Začni vyhodnocovat ${c('Y R 3')} a zastav se ve chvíli, kdy bys poprvé vyhodnotil ${c('ZERO')}.`,
    start: 'Y R 3', goal: 'ZERO 3 0 (ZERO (- 3 1) 1 (+ (Y R (- 3 1)) (Y R (- 3 2))))',
    steps: ['Y R 3', 'R (Y R) 3', '(λn. ZERO n 0 (ZERO (- n 1) 1 (+ (Y R (- n 1)) (Y R (- n 2))))) 3', 'ZERO 3 0 (ZERO (- 3 1) 1 (+ (Y R (- 3 1)) (Y R (- 3 2))))'],
    hints: ['Potřebuješ jen tři kroky: rozbalit Y, dosadit <code>Y R</code> za <code>f</code>, dosadit 3 za <code>n</code>.', 'Nic v závorkách zatím nepočítej.'],
    takeaway: 'Přečti si, kde se máš zastavit. Často stačí tři řádky a máš plný počet.',
  },
]

const chyby: Task[] = [
  {
    id: 'lc-ch-zavorka', lesson: 'lc-chyby', kind: 'lambda', mode: 'errors', title: 'SUCC s chybou', level: 1, core: true,
    prompt: 'Každý řádek má plynout z předchozího. Označ řádky, kde se stala chyba.',
    start: '(λx s z. s (x s z)) (λs z. s z)',
    lines: [
      { term: 'λs z. s ((λs z. s z) s z)' },
      { term: 'λs z. s ((λz. s z) z)' },
      { term: 'λs z. s s z', why: 'Ztracené závorky. Správně <code>λs z. s (s z)</code>, protože <code>s s z</code> znamená <code>(s s) z</code>.' },
    ],
    hints: ['Po každém dosazení zkontroluj, že argument zůstal v závorce.', 'Porovnej předposlední a poslední řádek.'],
  },
  {
    id: 'lc-ch-vyskyt', lesson: 'lc-chyby', kind: 'lambda', mode: 'errors', title: 'Neúplné dosazení', level: 2, core: true,
    prompt: 'Najdi chybné řádky.',
    start: '(λx y z. x z (y z)) (λa b. b) c d',
    lines: [
      { term: '(λy z. (λa b. b) z (y z)) c d' },
      { term: '(λz. (λa b. b) z (c z)) d' },
      { term: '(λa b. b) d (c z)', why: 'Dosazeno jen do prvního výskytu <code>z</code>. Správně <code>(λa b. b) d (c d)</code>.' },
      { term: '(λb. d) (c z)', why: 'Za <code>a</code> se dosazuje <code>d</code>, ale tělo je <code>b</code>. Správně <code>(λb. b) (c z)</code>.' },
      { term: 'd' },
    ],
    hints: ['Chyby jsou dvě.', 'U každého dosazení spočítej, kolikrát je proměnná v těle.', 'Co vrací <code>λa b. b</code>?'],
  },
  {
    id: 'lc-ch-zachyceni', lesson: 'lc-chyby', kind: 'lambda', mode: 'errors', title: 'Zachycená proměnná', level: 2, core: true,
    prompt: 'Najdi chybné řádky.',
    start: '(λx y z. y x z) (y a) b',
    lines: [
      { term: '(λy z. y (y a) z) b', why: 'Volné <code>y</code> z argumentu spadlo pod <code>λy</code>. Nejdřív měla být α-konverze: <code>(λw z. w (y a) z) b</code>.' },
      { term: '(λz. b (b a) z)' },
      { term: 'b (b a)' },
    ],
    hints: ['Podívej se, jestli má argument volnou proměnnou se stejným jménem, jako má některá λ.', 'Poslední krok je η-konverze a ta je v pořádku.'],
    takeaway: 'U každé chyby napiš i pravidlo, které porušila: zachycení volné proměnné, neúplné dosazení, špatné závorkování.',
  },
  {
    id: 'lc-ch-logika', lesson: 'lc-chyby', kind: 'lambda', mode: 'errors', title: 'Logika s chybami', level: 2,
    prompt: `Vyhodnocuje se ${c('OR F T')}. Najdi chybné řádky.`,
    start: 'OR F T',
    lines: [
      { term: '(λx y. x T y) F T' },
      { term: '(λy. F T y) T' },
      { term: 'F T T' },
      { term: '(λt f. t) T T', why: 'Špatně rozepsané F. <code>F = λt f. f</code>, tohle je T.' },
      { term: '(λf. T) T' },
      { term: 'λt f. f', why: 'Výsledek je T, tedy <code>λt f. t</code>. Tohle je F.' },
    ],
    hints: ['Zkontroluj každé rozepsané makro podle taháku.', 'Jaká je hodnota posledního řádku a jaká by měla být?'],
  },
  {
    id: 'lc-ch-rekurze', lesson: 'lc-chyby', kind: 'lambda', mode: 'errors', symbolic: true, macros: { R: FACT }, title: 'Rekurze s chybami', level: 3, core: true,
    prompt: `Je dáno ${c(`R = ${FACT}`)}. Najdi chybné řádky ve vyhodnocení ${c('Y R 2')}.`,
    start: 'Y R 2',
    lines: [
      { term: 'R (Y R) 2' },
      { term: 'ZERO 2 1 (* 2 (R (- 2 1)))', why: 'Za <code>f</code> se dosazuje celé <code>Y R</code>, ne jen <code>R</code>. Správně <code>* 2 (Y R (- 2 1))</code>.' },
      { term: '* 2 (R 1)' },
      { term: '* 2 (Y R 1)', why: '<code>R 1</code> a <code>Y R 1</code> nejsou totéž. Z předchozího řádku to neplyne.' },
      { term: '* 2 (* 1 (Y R 0))' },
      { term: '* 2 (* 1 0)', why: '<code>Y R 0</code> je základní případ a ten je 1, ne 0.' },
      { term: '0' },
    ],
    hints: ['Chyby jsou tři.', 'Co přesně se dosazuje za <code>f</code>?', 'Jaká je hodnota R pro nulu?'],
  },
]

const pisemky: Task[] = [
  {
    id: 'lc-m-a1', lesson: 'lc-funkce', kind: 'lambda', mode: 'reduce', mock: 'A', points: 5, title: '3x + 1', level: 2,
    prompt: `Odvoď normální tvar funkce 3x + 1: uprav ${c('λx. SUCC (MUL 3 x)')} do čistého λ-kalkulu bez redexů.`,
    start: 'λx. SUCC (MUL 3 x)', goal: 'λx s z. s (x s (x s (x s z)))',
    steps: ['λx. SUCC (MUL 3 x)', 'λx. (λa s z. s (a s z)) (MUL 3 x)', 'λx s z. s (MUL 3 x s z)', 'λx s z. s ((λa b s z. a (b s) z) 3 x s z)', 'λx s z. s (3 (x s) z)', 'λx s z. s (x s (x s (x s z)))'],
    hints: ['Rozepiš nejdřív <code>SUCC</code>.', '<code>3 g z = g (g (g z))</code>, tady je <code>g</code> rovno <code>x s</code>.'],
  },
  {
    id: 'lc-m-a2', lesson: 'lc-y', kind: 'lambda', mode: 'reduce', symbolic: true, mock: 'A', points: 5, title: 'Vyhodnoť rekurzi', level: 2,
    macros: { R: 'λf n. ZERO n 5 (+ n (f (- n 1)))' },
    prompt: `Rovnici R(0) = 5, R(n) = n + R(n − 1) odpovídá ${c('R = λf n. ZERO n 5 (+ n (f (- n 1)))')}. Vyhodnoť ${c('Y R 1')} až do čísla.`,
    start: 'Y R 1', goal: '6',
    steps: ['Y R 1', 'R (Y R) 1', 'ZERO 1 5 (+ 1 (Y R (- 1 1)))', '+ 1 (Y R 0)', '+ 1 (R (Y R) 0)', '+ 1 (ZERO 0 5 (+ 0 (Y R (- 0 1))))', '+ 1 5', '6'],
    hints: ['<code>Y R 1</code> → <code>R (Y R) 1</code> → tělo s dosazením.', '<code>ZERO 1</code> je F, bereš druhou větev.'],
  },
  {
    id: 'lc-m-b1', lesson: 'lc-chyby', kind: 'lambda', mode: 'errors', mock: 'B', points: 5, title: 'Najdi chyby ve vyhodnocení', level: 3,
    prompt: 'Některé řádky neplynou z předchozího. Označ je. Na papíře bys ke každému napsal i porušené pravidlo.',
    start: '(λx y z. x (y z) z) (λa b. a) (λc. c) y',
    lines: [
      { term: '(λy z. (λa b. a) (y z) z) (λc. c) y' },
      { term: '(λz. (λa b. a) (λc. c) z z) y', why: 'Ztracené závorky kolem <code>(λc. c) z</code>, argumentem má být celý výraz <code>((λc. c) z)</code>.' },
      { term: '(λa b. a) (λc. c) y y' },
      { term: '(λb. λc. c) y y' },
      { term: '(λc. y) y', why: 'Za <code>b</code> se dosazuje <code>y</code>, ale <code>b</code> v těle není. Správně <code>(λc. c) y</code>.' },
      { term: 'y' },
    ],
    hints: ['Chyby jsou dvě.', 'Hlídej závorky kolem argumentů a to, která proměnná se nahrazuje.'],
  },
  {
    id: 'lc-m-b2', lesson: 'lc-y', kind: 'lambda', mode: 'build', symbolic: true, recursive: true, mock: 'B', points: 5, title: 'Rekurzivní funkce', level: 3,
    prompt: 'Zapiš v λ-kalkulu R pro rovnici R(0) = 1, R(1) = 2, R(n) = R(n − 1) · R(n − 2). Použij <code>ZERO</code>, <code>*</code> a <code>-</code>.',
    checks: [{ apply: 'Y ANSWER 0', expect: '1' }, { apply: 'Y ANSWER 1', expect: '2' }, { apply: 'Y ANSWER 2', expect: '2' }, { apply: 'Y ANSWER 4', expect: '8' }],
    solution: 'λf n. ZERO n 1 (ZERO (- n 1) 2 (* (f (- n 1)) (f (- n 2))))',
    hints: ['Dva základní případy, dvě podmínky v sobě.', 'Stejný tvar jako Fibonacci, jen násobení a jiné základy.'],
  },
  {
    id: 'lc-m-c1', lesson: 'lc-funkce', kind: 'lambda', mode: 'reduce', mock: 'C', points: 5, title: 'Logická formule', level: 2,
    prompt: `Odvoď normální tvar funkce ¬x ∨ y: uprav ${c('λx y. OR (NOT x) y')} tak, aby nezbylo makro ani redex.`,
    start: 'λx y. OR (NOT x) y', goal: 'λx y. x y (λt f. t)',
    steps: ['λx y. OR (NOT x) y', 'λx y. (λa b. a T b) (NOT x) y', 'λx y. NOT x T y', 'λx y. (λa t f. a f t) x T y', 'λx y. x y T', 'λx y. x y (λt f. t)'],
    hints: ['Zvenku dovnitř: <code>OR a b = a T b</code>.', '<code>NOT x T y</code>: NOT prohodí T a y.'],
  },
  {
    id: 'lc-m-c2', lesson: 'lc-y', kind: 'lambda', mode: 'reduce', symbolic: true, mock: 'C', points: 5, title: 'Fibonacci pro 2', level: 3,
    macros: { R: FIB },
    prompt: `Je dáno ${c(`R = ${FIB}`)}. Vyhodnoť ${c('Y R 2')} až do čísla.`,
    start: 'Y R 2', goal: '1',
    steps: ['Y R 2', 'R (Y R) 2', 'ZERO 2 0 (ZERO (- 2 1) 1 (+ (Y R (- 2 1)) (Y R (- 2 2))))', '+ (Y R 1) (Y R 0)', '+ (R (Y R) 1) (Y R 0)', '+ 1 (Y R 0)', '+ 1 (R (Y R) 0)', '+ 1 0', '1'],
    hints: ['Po prvním kole zbyde součet dvou volání: <code>+ (Y R 1) (Y R 0)</code>.', 'Každé volání vyhodnoť zvlášť, obě jsou základní případy.'],
  },
]

export const lambda: Pack = {
  lessons: [
    {
      id: 'lc-redukce', area: 'lambda', title: 'λ: redukce a normální tvar',
      goal: 'Vyhodnotíš libovolný krátký výraz krok po kroku.',
      blocks: [
        { kind: 'p', html: 'Existují jen tři druhy výrazů: proměnná <code>x</code>, funkce <code>λx. tělo</code> a aplikace <code>f a</code>. Vyhodnotit znamená dosazovat argumenty za proměnné, dokud to jde.' },
        { kind: 'callout', type: 'pravidlo', title: 'závorky', html: 'Aplikace se závorkuje <strong>zleva</strong>: <code>a b c = (a b) c</code>. Tělo λ sahá co nejdál <strong>doprava</strong>: <code>λx. a b = λx. (a b)</code>. Zápis <code>λx y. t</code> je zkratka za <code>λx. λy. t</code>.' },
        { kind: 'table', head: ['Krok', 'Co udělá', 'Příklad'], rows: [
          ['β-redukce', 'dosadí argument za <strong>všechny</strong> výskyty proměnné', '<code>(λx. x x) a → a a</code>'],
          ['α-konverze', 'přejmenuje vázanou proměnnou, když by se jméno pletlo', '<code>λx. x → λz. z</code>'],
          ['η-konverze', 'zahodí zbytečný obal, když x není volné v f', '<code>λx. f x → f</code>'],
        ] },
        { kind: 'callout', type: 'priklad', title: 'celý postup', html: '<code>(λx y. y x) a b</code><br>→ <code>(λy. y a) b</code> &nbsp; (a za x)<br>→ <code>b a</code> &nbsp; (b za y), dál to nejde, je to normální tvar' },
        { kind: 'callout', type: 'past', title: 'zachycení proměnné', html: 'V <code>(λx y. x) y</code> nesmíš dosadit hned, vyšlo by <code>λy. y</code>. Volné <code>y</code> by se chytilo pod cizí λ. Nejdřív přejmenuj: <code>(λx z. x) y → λz. y</code>.' },
        { kind: 'p', html: '<strong>Normální pořadí</strong> bere vždy nejlevější vnější redex. <strong>Aplikativní</strong> nejdřív vyhodnotí argument. <strong>Normální tvar</strong> je výraz, ve kterém už žádný redex <code>(λx. …) a</code> není.' },
        { kind: 'p', html: 'V úlohách piš každý krok na nový řádek. Místo λ stačí napsat <code>\\</code>. Proměnné jsou malá písmena, <code>T</code>, <code>AND</code> nebo <code>Y</code> jsou makra z taháku.' },
      ],
    },
    {
      id: 'lc-funkce', area: 'lambda', title: 'λ: čísla a logika v normálním tvaru',
      goal: 'Sestavíš funkci typu 2x + 1 nebo NAND a dosadíš do ní.',
      blocks: [
        { kind: 'p', html: 'Churchovo číslo n je funkce, která n-krát použije <code>s</code> na <code>z</code>: <code>2 = λs z. s (s z)</code>. Ber ho jako cyklus: <code>x s q</code> znamená „x-krát přidej s před q“.' },
        { kind: 'callout', type: 'pravidlo', title: 'čísla', html: 'Začni <code>λx s z.</code> a poskládej správný počet s. Součet je řetěz: <code>x + y = λx y s z. x s (y s z)</code>. Dvojnásobek je dvakrát totéž: <code>x s (x s z)</code>. Plus jedna je <code>s (…)</code> navrch.' },
        { kind: 'callout', type: 'pravidlo', title: 'logika', html: '<code>T a b = a</code>, <code>F a b = b</code>. Bool tedy vybírá: <code>x (když pravda) (když nepravda)</code>. Proto <code>AND x y = x y F</code>, <code>OR x y = x T y</code> a <code>NOT x</code> jen prohodí argumenty.' },
        { kind: 'callout', type: 'priklad', title: 'odvození s postupem', html: '<code>λx. ADD (MUL 2 x) 1</code><br>→ <code>λx s z. MUL 2 x s (1 s z)</code> &nbsp; (rozepsané ADD)<br>→ <code>λx s z. 2 (x s) (1 s z)</code> &nbsp; (rozepsané MUL)<br>→ <code>λx s z. x s (x s (s z))</code>' },
        { kind: 'callout', type: 'past', title: 'normální tvar', html: 'Když zadání chce normální tvar, nesmí zbýt redex <strong>ani makro</strong>. Místo <code>F</code> napiš <code>λt f. f</code>.' },
      ],
    },
    {
      id: 'lc-y', area: 'lambda', title: 'λ: rekurze přes Y-kombinátor',
      goal: 'Přepíšeš rovnici R(n) = … do λ a vyhodnotíš ji.',
      blocks: [
        { kind: 'p', html: 'Funkce v λ-kalkulu nemá jméno, takže nemůže zavolat sama sebe. Y-kombinátor jí samu sebe předá jako první argument. Stačí si pamatovat jedinou rovnost: <code>Y R = R (Y R)</code>.' },
        { kind: 'callout', type: 'pravidlo', title: 'rovnice → R', html: '<code>R = λf n. ZERO n (základ) (krok)</code><br>V kroku piš místo R(n − 1) výraz <code>f (- n 1)</code>. Dva základy: <code>ZERO n a (ZERO (- n 1) b (krok))</code>.' },
        { kind: 'callout', type: 'priklad', title: 'R(0) = 0, R(n) = n + R(n − 1)', html: '<code>R = λf n. ZERO n 0 (+ n (f (- n 1)))</code><br><code>Y R 1</code><br>→ <code>R (Y R) 1</code><br>→ <code>ZERO 1 0 (+ 1 (Y R (- 1 1)))</code><br>→ <code>+ 1 (Y R 0)</code> &nbsp; (ZERO 1 je F, beru druhou větev)<br>→ <code>+ 1 (R (Y R) 0)</code> → <code>+ 1 0</code> → <code>1</code>' },
        { kind: 'callout', type: 'past', title: 'čas', html: 'Nerozepisuj <code>Y R</code> ani <code>R</code>, dokud nestojí na začátku a nejsou na řadě. A přečti si, kde se máš zastavit: často stačí dojít k prvnímu <code>ZERO</code>.' },
      ],
    },
    {
      id: 'lc-chyby', area: 'lambda', title: 'λ: hledání chyb ve vyhodnocení',
      goal: 'Najdeš chybný krok a řekneš, které pravidlo porušil.',
      blocks: [
        { kind: 'p', html: 'Dostaneš hotové vyhodnocení a máš najít kroky, které neplynou z předchozího řádku. Každý řádek posuzuj jen podle toho <strong>předchozího</strong>, i když už v něm chyba je.' },
        { kind: 'table', head: ['Chyba', 'Jak vypadá', 'Pravidlo'], rows: [
          ['ztracené závorky', '<code>s (s z)</code> → <code>s s z</code>', 'aplikace se závorkuje zleva'],
          ['neúplné dosazení', '<code>(λx. x x) a → a x</code>', 'β nahrazuje všechny výskyty'],
          ['zachycená proměnná', '<code>(λx y. x) y → λy. y</code>', 'nejdřív α-konverze'],
          ['cizí proměnná', '<code>(λa b. b) c → λb. c</code>', 'dosazuje se jen za tu, kterou škrtáš'],
          ['špatné makro', '<code>F</code> jako <code>λt f. t</code>', 'zkontroluj tahák'],
        ] },
      ],
    },
  ],
  tasks: [...redukce, ...funkce, ...rekurze, ...chyby, ...pisemky],
}
