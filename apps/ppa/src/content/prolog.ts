import type { Pack } from './types'

// Code that several tasks get in `given`.
const FAMILY = `parent(jana, petr).
parent(jana, eva).
parent(petr, adam).
parent(petr, lucie).
parent(eva, tomas).
parent(adam, ema).

female(jana).
female(eva).
female(lucie).
female(ema).`

const APPEND = `my_append([], B, B).
my_append([H|T], B, [H|R]) :- my_append(T, B, R).`

const MEMBER = `my_member([X|_], X).
my_member([_|T], X) :- my_member(T, X).`

const SELECT_MIN = `my_min(X, Y, X) :- X =< Y.
my_min(X, Y, Y) :- X > Y.

selectMin([X], X).
selectMin([H|T], M) :- selectMin(T, M1), my_min(H, M1, M).`

const SPLIT = `my_length([], 0).
my_length([_|T], N) :- my_length(T, N1), N is N1 + 1.

split(L, A, B) :-
    my_length(L, N),
    H is N // 2,
    split_at(L, H, A, B).

split_at(L, 0, [], L).
split_at([H|T], N, [H|A], B) :-
    N > 0,
    N1 is N - 1,
    split_at(T, N1, A, B).`

const MERGE = `my_merge([], B, B).
my_merge([X|A], [], [X|A]).
my_merge([X|A], [Y|B], [X|R]) :- X =< Y, my_merge(A, [Y|B], R).
my_merge([X|A], [Y|B], [Y|R]) :- X > Y, my_merge([X|A], B, R).`

const BST_INSERT = `bst_insert(E, nil, bst(E, nil, nil)).
bst_insert(E, bst(V, L, R), bst(V, L1, R)) :- E < V, bst_insert(E, L, L1).
bst_insert(E, bst(V, L, R), bst(V, L, R1)) :- E > V, bst_insert(E, R, R1).`

const BST_ADD = `bst_add(E, nil, bst(E, nil, nil)).
bst_add(E, bst(E, L, R), bst(E, L, R)).
bst_add(E, bst(V, L, R), bst(V, L1, R)) :- E < V, bst_add(E, L, L1).
bst_add(E, bst(V, L, R), bst(V, L, R1)) :- E > V, bst_add(E, R, R1).`

const BST_INORDER = `bst_inorder(nil, []).
bst_inorder(bst(V, L, R), S) :-
    bst_inorder(L, LL),
    bst_inorder(R, RR),
    my_append(LL, [V|RR], S).`

// Code that comes back in the mock exams (each task is a file of its own there).
const DEAL = `deal([], [], []).
deal([X], [X], []).
deal([X, Y|T], [X|A], [Y|B]) :- deal(T, A, B).`

const MERGE_U = `mergeU([], B, B).
mergeU([X|A], [], [X|A]).
mergeU([X|A], [Y|B], [X|R]) :- X < Y, mergeU(A, [Y|B], R).
mergeU([X|A], [Y|B], [Y|R]) :- X > Y, mergeU([X|A], B, R).
mergeU([X|A], [X|B], [X|R]) :- mergeU(A, B, R).`

const SORT_U = `sortU([], []).
sortU([X], [X]).
sortU([X, Y|T], R) :-
    deal([X, Y|T], A, B),
    sortU(A, SA),
    sortU(B, SB),
    mergeU(SA, SB, R).`

const CUT_AT = `cut_at(L, 0, [], L).
cut_at([], N, [], []) :- N > 0.
cut_at([H|T], N, [H|A], B) :-
    N > 0,
    N1 is N - 1,
    cut_at(T, N1, A, B).`

const OVERLAP = `overlap(A, B, O) :-
    my_append(_, O, A),
    O \\= [],
    my_append(O, _, B),
    !.`

const INS_PAIR = `insPair([], P, [P]).
insPair([p(V1, C1)|T], p(V, C), [p(V, C), p(V1, C1)|T]) :- C >= C1.
insPair([p(V1, C1)|T], p(V, C), [p(V1, C1)|R]) :- C < C1, insPair(T, p(V, C), R).`

const BST_PUT = `bst_put(E, N, nil, bst(E, N, nil, nil)).
bst_put(E, N, bst(E, C, L, R), bst(E, C1, L, R)) :- C1 is C + N.
bst_put(E, N, bst(V, C, L, R), bst(V, C, L1, R)) :- E < V, bst_put(E, N, L, L1).
bst_put(E, N, bst(V, C, L, R), bst(V, C, L, R1)) :- E > V, bst_put(E, N, R, R1).`

const BST_PAIRS = `bst_pairs(nil, []).
bst_pairs(bst(V, C, L, R), S) :-
    bst_pairs(L, LL),
    bst_pairs(R, RR),
    my_append(LL, [p(V, C)|RR], S).`

export const prolog: Pack = {
  lessons: [
    // ------------------------------------------------------------------ 1
    {
      id: 'pl-zaklady',
      area: 'prolog',
      title: 'Prolog: základy',
      goal: 'Přečteš a napíšeš fakta, pravidla a rekurzi nad číslem a poznáš, co ti hlásí swipl.',
      blocks: [
        {
          kind: 'p',
          html: 'Program v Prologu neříká, co se má postupně dělat. Popisuje, co platí. Pak položíš dotaz a Prolog hledá, jak ho splnit.',
        },
        {
          kind: 'code',
          lang: 'prolog',
          caption: 'Soubor vlaky.pl',
          code: `train(praha, brno).                         % fakt: z Prahy jede vlak do Brna
train(praha, plzen).
train(brno, viden).

one_change(X, Y) :- train(X, Z), train(Z, Y).   % pravidlo: s jedním přestupem

reach(X, Y) :- train(X, Y).                 % dojedu přímo
reach(X, Y) :- train(X, Z), reach(Z, Y).    % nebo přes Z a dál rekurzí`,
        },
        {
          kind: 'table',
          head: ['Zápis', 'Význam'],
          rows: [
            ['<code>praha</code>', 'atom, tedy konstanta. Začíná malým písmenem.'],
            ['<code>X</code>, <code>Res</code>', 'proměnná. Začíná velkým písmenem a platí jen uvnitř jedné klauzule.'],
            ['<code>_</code>', 'hodnota, která tě nezajímá'],
            ['<code>item(rohlik, 3)</code>', 'struktura, tedy jméno s argumenty. Funguje jako záznam.'],
            ['<code>:-</code>', '„platí, pokud“'],
            ['<code>,</code>', '„a zároveň“'],
            ['<code>.</code>', 'konec každého faktu, pravidla i dotazu'],
            ['<code>%</code>', 'komentář do konce řádku'],
          ],
        },
        {
          kind: 'p',
          html: 'Fakt i pravidlo se nazývají <b>klauzule</b>. Část před <code>:-</code> je hlava, část za ním je tělo. Tělo se skládá z cílů, které musí všechny platit. Klauzule se stejným jménem a počtem argumentů tvoří dohromady jeden <b>predikát</b>. „Nebo“ zapíšeš tak, že přidáš další klauzuli. Stejně nahradíš i <code>if</code>: dvě klauzule a v těle každé její podmínka.',
        },
        {
          kind: 'p',
          html: 'Predikát nic nevrací. Výsledek je další argument, do kterého Prolog doplní hodnotu. Zadání to značí takhle: <code>+Input</code> dostaneš vyplněné, <code>-Output</code> máš spočítat, <code>?Either</code> může být obojí. Znaménka patří jen do zadání a komentářů, do kódu se nepíšou.',
        },
        { kind: 'h3', title: 'Jak Prolog hledá' },
        {
          kind: 'p',
          html: 'Klauzule zkouší shora dolů, cíle v těle zleva doprava. Když cíl selže, tedy nejde splnit, vrátí se k poslednímu místu, kde měl na výběr, a zkusí další možnost. Tomu se říká backtracking. Dotaz <code>one_change(praha, Y)</code> proběhne takhle:',
        },
        {
          kind: 'table',
          head: ['Krok', 'Cíl', 'Výsledek'],
          rows: [
            ['1', '<code>train(praha, Z)</code>', '<code>Z = brno</code>'],
            ['2', '<code>train(brno, Y)</code>', '<code>Y = viden</code>, první řešení'],
            ['3', 'návrat ke kroku 1', '<code>Z = plzen</code>'],
            ['4', '<code>train(plzen, Y)</code>', 'nic, hledání končí'],
          ],
        },
        {
          kind: 'p',
          html: 'Soubor otevřeš příkazem <code>swipl vlaky.pl</code>, dotaz píšeš za <code>?-</code>. O další řešení si řekneš středníkem, proto se víc řešení zapisuje <code>X = brno ; X = plzen</code>. Po úpravě souboru ho znovu načteš dotazem <code>make.</code>',
        },
        { kind: 'h3', title: 'Rovnítko, počítání a porovnání' },
        {
          kind: 'table',
          head: ['Zápis', 'Co dělá'],
          rows: [
            ['<code>A = B</code>', 'Unifikace. Doplní proměnné tak, aby obě strany byly stejné. Nic nepočítá.'],
            ['<code>A \\= B</code>', 'Platí, když strany unifikovat nejde, tedy „jsou různé“. Obě už musí mít hodnotu.'],
            ['<code>X is N - 1</code>', 'Spočítá pravou stranu a výsledek dá do <code>X</code>. Umí <code>+</code>, <code>-</code>, <code>*</code>, celočíselné dělení <code>//</code> a zbytek <code>mod</code>.'],
            ['<code>&lt;</code> <code>&gt;</code> <code>&gt;=</code> <code>=&lt;</code>', 'Porovnají čísla. Pozor na pořadí znaků v <code>=&lt;</code>.'],
            ['<code>=:=</code> <code>=\\=</code>', 'Obě strany spočítají a porovnají, jestli se čísla rovnají, nebo nerovnají.'],
          ],
        },
        {
          kind: 'p',
          html: 'Unifikuje se i každý dotaz s hlavou klauzule. Atom se unifikuje jen se stejným atomem. Proměnná bez hodnoty je volná a unifikuje se s čímkoli. Dvě struktury se unifikují, když mají stejné jméno, stejný počet argumentů a postupně si sednou všechny argumenty. Stejná proměnná na dvou místech hlavy znamená, že na obou musí být totéž.',
        },
        {
          kind: 'p',
          html: 'Proměnná dostane hodnotu jednou a pak se nemění. <code>N is N - 1</code> proto nikdy neuspěje. Pro zmenšené číslo si vezmi novou proměnnou <code>N1</code>.',
        },
        {
          kind: 'code',
          lang: 'prolog',
          caption: 'Vzor pro rekurzi nad číslem',
          code: `% sum_to(+N, -S): součet 1 + 2 + ... + N
sum_to(0, 0).            % základ
sum_to(N, S) :-
    N > 0,               % tahle klauzule platí jen pro kladná čísla
    N1 is N - 1,         % zmenšit
    sum_to(N1, S1),      % rekurze
    S is N + S1.         % dopočítat výsledek`,
        },
        { kind: 'h3', title: 'Co hlásí swipl' },
        {
          kind: 'table',
          head: ['Hlášení', 'Co s tím'],
          rows: [
            ['<code>false</code>', 'Není to chyba. Dotaz nemá řešení, nebo už nemá žádné další.'],
            ['<code>Syntax error: Operator expected</code>', 'Chybí tečka nebo čárka, často na konci předchozího řádku.'],
            ['<code>Unknown procedure: foo/2</code>', 'Predikát <code>foo</code> se dvěma argumenty neexistuje. Hledej překlep nebo chybějící argument.'],
            ['<code>Arguments are not sufficiently instantiated</code>', 'Počítáš s proměnnou, která ještě nemá hodnotu. Prohoď pořadí cílů.'],
            ['<code>Singleton variables: [X]</code>', 'Proměnná je v klauzuli jen jednou. Je to překlep, nebo tam patří <code>_</code>.'],
            ['<code>Stack limit exceeded</code>', 'Nekonečná rekurze. Chybí základ nebo podmínka.'],
          ],
        },
        {
          kind: 'callout',
          type: 'past',
          title: 'Chybí podmínka pro kladné číslo',
          html: 'Bez <code>N &gt; 0</code> vyjde první výsledek správně, ale po středníku se program zacyklí. Na nulu totiž pasuje i druhá klauzule a rekurze pokračuje do záporných čísel.',
        },
      ],
    },
    // ------------------------------------------------------------------ 2
    {
      id: 'pl-seznamy',
      area: 'prolog',
      title: 'Prolog: seznamy',
      goal: 'Napíšeš predikát, který projde seznam a postaví z něj číslo nebo nový seznam.',
      blocks: [
        {
          kind: 'p',
          html: 'Seznam je buď prázdný <code>[]</code>, nebo má první prvek a zbytek <code>[H|T]</code>. <code>H</code> je prvek, <code>T</code> je zase seznam. Seznam rozebíráš přímo v hlavě klauzule tím, že napíšeš jeho tvar.',
        },
        {
          kind: 'table',
          head: ['Tvar', 'Na co pasuje'],
          rows: [
            ['<code>[]</code>', 'jen prázdný seznam'],
            ['<code>[X]</code>', 'právě jeden prvek'],
            ['<code>[H|T]</code>', 'aspoň jeden prvek. Pro <code>[a, b, c]</code> je <code>H = a</code>, <code>T = [b, c]</code>. Pro <code>[a]</code> je <code>T = []</code>.'],
            ['<code>[X, Y|T]</code>', 'aspoň dva prvky'],
            ['<code>[[E, N]|T]</code>', 'první prvek je sám dvouprvkový seznam'],
          ],
        },
        { kind: 'h3', title: 'Recept: jedna klauzule pro prázdný, jedna pro neprázdný' },
        {
          kind: 'code',
          lang: 'prolog',
          caption: 'Výsledek je číslo: nejdřív rekurze, pak is',
          code: `% my_length(+L, -N)
my_length([], 0).
my_length([_|T], N) :- my_length(T, N1), N is N1 + 1.`,
        },
        {
          kind: 'code',
          lang: 'prolog',
          caption: 'Výsledek je seznam: skládá se přímo v hlavě',
          code: `% my_append(+A, +B, -R): seznam B připojený za A
my_append([], B, B).
my_append([H|T], B, [H|R]) :- my_append(T, B, R).`,
        },
        {
          kind: 'p',
          html: 'Druhá klauzule říká: výsledek začíná stejným <code>H</code> a jeho zbytek <code>R</code> dodá rekurze. Pro dotaz <code>my_append([1, 2], [3], X)</code>:',
        },
        {
          kind: 'table',
          head: ['Volání', 'Výsledek'],
          rows: [
            ['<code>my_append([1, 2], [3], X)</code>', '<code>X = [1|R1]</code>'],
            ['<code>my_append([2], [3], R1)</code>', '<code>R1 = [2|R2]</code>'],
            ['<code>my_append([], [3], R2)</code>', '<code>R2 = [3]</code>, takže <code>X = [1, 2, 3]</code>'],
          ],
        },
        { kind: 'h3', title: 'append i pozpátku' },
        {
          kind: 'p',
          html: 'Když dáš <code>my_append</code> hotový výsledek a první dva argumenty necháš volné, vypíše všechna rozdělení seznamu. <code>my_append(A, B, [1, 2])</code> dá <code>A = [], B = [1, 2]</code>, pak <code>A = [1], B = [2]</code>, pak <code>A = [1, 2], B = []</code>. Takhle se na jeden řádek píše začátek i konec seznamu.',
        },
        { kind: 'h3', title: 'Akumulátor' },
        {
          kind: 'p',
          html: 'Akumulátor je argument navíc, ve kterém si neseš rozdělaný výsledek. Na konci seznamu ho předáš do výstupu. Predikát se stejným jménem a jiným počtem argumentů je jiný predikát, takže jméno můžeš použít znovu.',
        },
        {
          kind: 'code',
          lang: 'prolog',
          caption: 'Součet s akumulátorem',
          code: `my_sum(L, S) :- my_sum(L, 0, S).          % start s nulou

my_sum([], Acc, Acc).                     % konec: akumulátor je výsledek
my_sum([H|T], Acc, S) :- Acc1 is Acc + H, my_sum(T, Acc1, S).`,
        },
        {
          kind: 'callout',
          type: 'past',
          title: 'Dvě klauzule pasují zároveň',
          html: 'Při mazání prvku <code>E</code> máš klauzuli pro <code>[E|T]</code> a klauzuli pro <code>[H|T]</code>. Ta druhá pasuje i na hledaný prvek, takže po středníku vyjde špatné řešení, ve kterém se nic nesmazalo. Do klauzule pro jiný prvek proto napiš <code>H \\= E</code>.',
        },
      ],
    },
    // ------------------------------------------------------------------ 3
    {
      id: 'pl-rez',
      area: 'prolog',
      title: 'Prolog: negace a řez',
      goal: 'Zbavíš se řešení navíc a vysvětlíš rozdíl mezi zeleným a červeným řezem.',
      blocks: [
        { kind: 'h3', title: 'Negace' },
        {
          kind: 'list',
          ordered: false,
          items: [
            '<code>A \\= B</code> uspěje, když <code>A</code> a <code>B</code> nejde unifikovat.',
            '<code>\\+ Cíl</code> uspěje, když se cíl nepodaří splnit. Třeba <code>\\+ my_member(L, X)</code> znamená, že <code>X</code> v seznamu není.',
          ],
        },
        {
          kind: 'p',
          html: 'Obojí piš až za cíle, které proměnným dají hodnotu. Volná proměnná se unifikuje s čímkoli, takže <code>X \\= 5</code> pro volné <code>X</code> hned selže.',
        },
        { kind: 'h3', title: 'Řez' },
        {
          kind: 'p',
          html: 'Řez se píše <code>!</code> a vždy uspěje. Jakmile přes něj výpočet přejde, Prolog zahodí dvě věci: <b>další klauzule téhož predikátu</b> a <b>další řešení cílů vlevo od řezu</b>. Cíle vpravo od řezu backtrackují dál normálně.',
        },
        {
          kind: 'code',
          lang: 'prolog',
          caption: 'Zelený a červený řez na maximu dvou čísel',
          code: `% zelený: druhá klauzule má vlastní podmínku
max_g(X, Y, X) :- X >= Y, !.
max_g(X, Y, Y) :- X < Y.

% červený: druhá klauzule spoléhá na řez
max_r(X, Y, X) :- X >= Y, !.
max_r(_, Y, Y).`,
        },
        {
          kind: 'table',
          head: ['', 'Zelený řez', 'Červený řez'],
          rows: [
            ['Když ho smažeš', 'řešení zůstanou stejná', 'objeví se špatná řešení'],
            ['K čemu je', 'ušetří zbytečné hledání', 'nahrazuje podmínku, mění význam programu'],
            ['Příklad bez řezu', '<code>max_g(5, 2, M)</code> dá jen 5', '<code>max_r(5, 2, M)</code> dá 5 a pak i 2'],
          ],
        },
        { kind: 'h3', title: 'Jak odstranit řešení navíc' },
        {
          kind: 'p',
          html: 'Řešení navíc vznikne, když na jeden vstup pasují dvě klauzule. Buď do druhé napiš opačnou podmínku (<code>H \\= E</code>, <code>N &gt; 0</code>), nebo dej do první řez hned za místo, kde už víš, že je to ona:',
        },
        {
          kind: 'code',
          lang: 'prolog',
          code: `del_all([], _, []).
del_all([E|T], E, R) :- !, del_all(T, E, R).      % první prvek je E, dál nehledej
del_all([H|T], E, [H|R]) :- del_all(T, E, R).     % sem se dostane jen jiný prvek`,
        },
        { kind: 'h3', title: 'findall' },
        {
          kind: 'p',
          html: '<code>findall(Co, Cíl, L)</code> posbírá všechna řešení cíle do seznamu. <code>findall(X, train(praha, X), L)</code> dá <code>L = [brno, plzen]</code>. Bez řešení vyjde <code>[]</code>. Víc cílů dej do závorky: <code>findall(X, (p(X), X &gt; 3), L)</code>.',
        },
        {
          kind: 'callout',
          type: 'past',
          title: 'Červený řez a vyplněný výstup',
          html: '<code>max_r(5, 2, 2)</code> odpoví <code>true</code>. První klauzule chce, aby se výsledek rovnal pětce, takže na dotaz nepasuje. K řezu se vůbec nedojde a uspěje druhá klauzule. Podmínky v klauzulích tenhle problém nemají, proto jsou bezpečnější.',
        },
      ],
    },
    // ------------------------------------------------------------------ 4
    {
      id: 'pl-razeni',
      area: 'prolog',
      title: 'Prolog: řazení',
      goal: 'Napíšeš insertSort, selectSort a mergeSort i s jejich pomocnými predikáty.',
      blocks: [
        {
          kind: 'p',
          html: 'Všechna tři řazení mají stejnou stavbu: jeden nebo dva pomocné predikáty a krátký hlavní predikát, který je poskládá. U zkoušky bývají pomocné predikáty samostatné úlohy a řazení je ta poslední.',
        },
        {
          kind: 'table',
          head: ['Řazení', 'Pomocné predikáty', 'Hlavní krok'],
          rows: [
            ['insertSort', '<code>insert</code>', 'seřaď zbytek, vlož do něj první prvek'],
            ['selectSort', '<code>selectMin</code>, <code>del</code>', 'najdi minimum, smaž ho, dej ho před seřazený zbytek'],
            ['mergeSort', '<code>split</code>, <code>my_merge</code>', 'rozděl, seřaď obě části, slij je'],
          ],
        },
        {
          kind: 'code',
          lang: 'prolog',
          caption: 'Vzor: insertSort',
          code: `% insert(+L, +E, -R): vloží E do vzestupně seřazeného L
insert([], E, [E]).
insert([H|T], E, [E, H|T]) :- E =< H.              % patří sem
insert([H|T], E, [H|R]) :- E > H, insert(T, E, R). % patří dál

% insertSort(+L, -R)
insertSort([], []).
insertSort([H|T], R) :- insertSort(T, S), insert(S, H, R).`,
        },
        {
          kind: 'p',
          html: 'Podmínky <code>E =&lt; H</code> a <code>E &gt; H</code> se vylučují. Díky tomu má každý vstup jediné řešení a žádný řez není potřeba. Stejně to udělej ve všech úlohách téhle lekce.',
        },
        {
          kind: 'list',
          ordered: false,
          items: [
            '<b>Rozdělení na půlky:</b> spočítej délku, vyděl ji dvěma přes <code>//</code> a tolik prvků odeber ze začátku do prvního seznamu. Zbytek je druhý seznam.',
            '<b>Slévání:</b> porovnej první prvky obou seznamů, menší dej do výsledku a pokračuj. Druhý seznam nech celý.',
            '<b>mergeSort má dva základy:</b> <code>[]</code> a <code>[X]</code>. Rekurze začíná až od dvou prvků, tedy pro tvar <code>[X, Y|T]</code>.',
          ],
        },
        {
          kind: 'callout',
          type: 'past',
          title: 'mergeSort bez základu pro jeden prvek',
          html: 'Jednoprvkový seznam se rozdělí na prázdný a zase jednoprvkový. Bez klauzule pro <code>[X]</code> se program zacyklí. Když základ napíšeš, ale poslední klauzule má v hlavě obecné <code>L</code>, zacyklí se po středníku. Potřebuješ tedy základ pro <code>[X]</code> i tvar <code>[X, Y|T]</code>.',
        },
      ],
    },
    // ------------------------------------------------------------------ 5
    {
      id: 'pl-bst',
      area: 'prolog',
      title: 'Prolog: binární vyhledávací strom',
      goal: 'Vložíš do stromu, projdeš ho, postavíš ho ze seznamu a seřadíš přes něj seznam.',
      blocks: [
        {
          kind: 'p',
          html: 'Strom je buď prázdný <code>nil</code>, nebo uzel <code>bst(V, L, R)</code> s hodnotou, levým a pravým podstromem. V levém podstromu jsou všechny hodnoty menší než <code>V</code>, v pravém všechny větší.',
        },
        {
          kind: 'code',
          lang: 'prolog',
          caption: 'Strom a jeho zápis',
          code: `%       5
%      / \\
%     3   8
%      \\
%       4
bst(5, bst(3, nil, bst(4, nil, nil)), bst(8, nil, nil))`,
        },
        {
          kind: 'p',
          html: 'Klauzule píšeš podle toho, kam hledaná hodnota <code>E</code> patří: strom je prázdný, <code>E</code> je v kořeni, <code>E &lt; V</code> jde doleva, <code>E &gt; V</code> jde doprava.',
        },
        {
          kind: 'code',
          lang: 'prolog',
          caption: 'Vzor: vložení. Když už tam hodnota je, dotaz selže',
          code: `% bst_insert(+E, +T, -R)
bst_insert(E, nil, bst(E, nil, nil)).
bst_insert(E, bst(V, L, R), bst(V, L1, R)) :- E < V, bst_insert(E, L, L1).
bst_insert(E, bst(V, L, R), bst(V, L, R1)) :- E > V, bst_insert(E, R, R1).`,
        },
        {
          kind: 'p',
          html: 'Strom nejde přepsat na místě. Ve výsledku postavíš nový uzel <code>bst(V, L1, R)</code>, kde se změnil jen jeden podstrom a zbytek jsi opsal. Pro stejnou hodnotu tu klauzule není, proto takový dotaz skončí <code>false</code>.',
        },
        {
          kind: 'list',
          ordered: false,
          items: [
            '<b>Inorder:</b> levý podstrom, kořen, pravý podstrom. Z vyhledávacího stromu tak vyjde vzestupně seřazený seznam.',
            '<b>Strom ze seznamu:</b> vkládej prvky jeden po druhém. S akumulátorem začínáš prvním prvkem a ten je v kořeni. Bez něj nejdřív postavíš strom ze zbytku seznamu a v kořeni je poslední prvek.',
            '<b>Tree sort:</b> strom ze seznamu a pak inorder.',
            '<b>Strom s počty:</b> <code>bst(V, C, L, R)</code>, kde <code>C</code> říká, kolikrát tam hodnota je. Stejná hodnota zvýší <code>C</code>.',
          ],
        },
        {
          kind: 'callout',
          type: 'past',
          title: 'Kontrola jen přímých dětí',
          html: 'Strom <code>bst(5, bst(3, nil, bst(6, nil, nil)), nil)</code> není vyhledávací, protože šestka leží vlevo od pětky. Porovnání uzlu s přímými dětmi to neodhalí. Spolehlivě to pozná inorder: výsledný seznam musí být ostře rostoucí.',
        },
      ],
    },
  ],
  tasks: [
    // ================================================================== 1
    {
      id: 'pl-prarodic',
      lesson: 'pl-zaklady',
      kind: 'prolog',
      title: 'Prarodič',
      level: 1,
      prompt:
        'Máš fakta <code>parent(Rodic, Dite)</code>. Napiš pravidlo <code>grandparent(?G, ?X)</code>: <code>G</code> je prarodič <code>X</code>. Například <code>grandparent(G, ema)</code> dá <code>G = petr</code>.',
      given: FAMILY,
      starter: '% grandparent(?G, ?X)\n',
      solution: 'grandparent(G, X) :- parent(G, P), parent(P, X).',
      tests: [
        { goal: 'grandparent(G, ema)', expect: ['G = petr'] },
        { goal: 'grandparent(jana, X)', expect: ['X = adam', 'X = lucie', 'X = tomas'] },
        { goal: 'grandparent(petr, adam)', expect: 'no' },
        { goal: 'grandparent(jana, tomas)', expect: 'yes', hidden: true },
      ],
      hints: [
        'Mezi prarodičem a vnoučetem je ještě jeden člověk. Dej mu vlastní proměnnou.',
        'V těle budou dva cíle <code>parent</code> spojené čárkou. Prostřední proměnná je v obou.',
        '<code>grandparent(G, X) :- parent(G, P), …</code>',
      ],
      takeaway: 'Dvě fakta spojíš tak, že v obou cílech použiješ stejnou proměnnou.',
    },
    {
      id: 'pl-sourozenec',
      lesson: 'pl-zaklady',
      kind: 'prolog',
      title: 'Sourozenec a sestra',
      level: 1,
      prompt:
        'Máš fakta <code>parent(Rodic, Dite)</code> a <code>female(X)</code>. Napiš <code>sibling(?X, ?Y)</code>: <code>X</code> a <code>Y</code> jsou dva různí lidé se stejným rodičem. Pak napiš <code>sister(?S, ?X)</code>: <code>S</code> je sestra <code>X</code>. Například <code>sibling(petr, X)</code> dá jen <code>X = eva</code> a <code>sister(S, adam)</code> dá <code>S = lucie</code>.',
      given: FAMILY,
      starter: '% sibling(?X, ?Y)\n\n% sister(?S, ?X)\n',
      solution: 'sibling(X, Y) :- parent(P, X), parent(P, Y), X \\= Y.\n\nsister(S, X) :- sibling(S, X), female(S).',
      tests: [
        { goal: 'sibling(petr, X)', expect: ['X = eva'] },
        { goal: 'sister(S, adam)', expect: ['S = lucie'] },
        { goal: 'sibling(adam, tomas)', expect: 'no' },
        { goal: 'sibling(tomas, X)', expect: 'no', hidden: true },
        { goal: 'sister(S, lucie)', expect: 'no', hidden: true },
      ],
      hints: [
        'Společný rodič je třetí proměnná <code>P</code>. Musí platit <code>parent(P, X)</code> i <code>parent(P, Y)</code>.',
        'Bez další podmínky by byl každý sourozencem sám sobě. Přidej <code>X \\= Y</code>, ale až na konec, kdy oba mají hodnotu.',
        '<code>sister(S, X) :- sibling(S, X), female(S).</code>',
      ],
      takeaway: '<code>\\=</code> patří až za cíle, které proměnným dají hodnotu. Na začátku těla by vždy selhalo.',
    },
    {
      id: 'pl-kviz-unifikace',
      lesson: 'pl-zaklady',
      kind: 'quiz',
      title: 'Unifikace struktur',
      level: 1,
      core: true,
      prompt: 'Jak dopadne dotaz <code>?- f(X, b, Z) = f(a, Y, Y).</code>',
      options: [
        { text: 'X = a, Y = b, Z zůstane volná', ok: false, why: 'Třetí dvojice je Z a Y. Y už má hodnotu b, takže ji dostane i Z.' },
        { text: 'X = a, Y = b, Z = b', ok: true, why: 'Argumenty se berou po dvojicích: X s a, b s Y, Z s Y. Y už má hodnotu b, takže Z je také b.' },
        { text: 'false', ok: false, why: 'Obě struktury se jmenují f a mají tři argumenty. Žádná dvojice si neodporuje, takže unifikace uspěje.' },
        { text: 'Chyba, X nemá hodnotu', ok: false, why: 'Unifikaci volné proměnné nevadí, naopak jim hodnotu dá. Hodnotu předem potřebuje jen počítání a porovnávání čísel.' },
      ],
      hints: ['Projdi argumenty zleva doprava po dvojicích a pamatuj si, co už má která proměnná za hodnotu.'],
      takeaway: 'Struktury se unifikují po argumentech zleva doprava. Hodnota, kterou proměnná dostane, platí i pro další argumenty.',
    },
    {
      id: 'pl-kviz-rovnitko',
      lesson: 'pl-zaklady',
      kind: 'quiz',
      title: 'Rovnítko a is',
      level: 1,
      prompt: 'Co vypíše dotaz <code>?- X = 2 + 3.</code>',
      options: [
        { text: 'X = 5', ok: false, why: 'Pětku by dal dotaz X is 2 + 3. Rovnítko jen unifikuje.' },
        { text: 'false', ok: false, why: 'Volná proměnná se unifikuje s čímkoli, i s výrazem.' },
        { text: 'X = 2+3', ok: true, why: 'Rovnítko nic nepočítá. X dostane celý výraz 2+3 tak, jak je zapsaný.' },
        { text: 'Chyba, vpravo má být číslo', ok: false, why: 'Výraz 2+3 je pro Prolog obyčejná struktura se jménem + a dvěma argumenty.' },
      ],
      hints: ['Který operátor v Prologu počítá a který jen ztotožňuje?'],
      takeaway: 'Počítá jen <code>is</code> a porovnání čísel. <code>=</code> pouze unifikuje, takže <code>5 = 2 + 3</code> je <code>false</code>.',
    },
    {
      id: 'pl-kviz-is',
      lesson: 'pl-zaklady',
      kind: 'quiz',
      title: 'Přepsání proměnné',
      level: 1,
      prompt: 'Jak dopadne dotaz <code>?- N = 4, N is N - 1.</code>',
      options: [
        { text: 'N = 3', ok: false, why: 'Proměnná v Prologu není přihrádka na hodnotu. Jakmile jednou hodnotu má, nejde ji přepsat.' },
        { text: 'Arguments are not sufficiently instantiated', ok: false, why: 'Tahle chyba přijde, když N vpravo hodnotu nemá. Tady ji má, je to 4.' },
        { text: 'N = 4-1', ok: false, why: 'Operátor is pravou stranu spočítá, výraz tedy nezůstane.' },
        { text: 'false', ok: true, why: 'N je 4 a už se nezmění. Pravá strana vyjde 3 a 4 se s 3 neunifikuje.' },
      ],
      hints: ['Spočítej pravou stranu a zkus výsledek unifikovat s hodnotou, kterou už <code>N</code> má.'],
      takeaway: 'Pro novou hodnotu vezmi novou proměnnou: <code>N1 is N - 1</code>.',
    },
    {
      id: 'pl-predek',
      lesson: 'pl-zaklady',
      kind: 'prolog',
      title: 'Předek',
      level: 1,
      core: true,
      prompt:
        'Máš fakta <code>parent(Rodic, Dite)</code>. Napiš <code>ancestor(?A, ?X)</code>: <code>A</code> je předek <code>X</code>, tedy rodič, prarodič nebo kdokoli dál. Nikdo není předkem sám sebe. Například <code>ancestor(jana, ema)</code> dá <code>true</code>.',
      given: FAMILY,
      starter: '% ancestor(?A, ?X)\n',
      solution: 'ancestor(A, X) :- parent(A, X).\nancestor(A, X) :- parent(A, Z), ancestor(Z, X).',
      tests: [
        { goal: 'ancestor(jana, ema)', expect: 'yes' },
        { goal: 'ancestor(A, petr)', expect: ['A = jana'] },
        { goal: 'ancestor(ema, jana)', expect: 'no' },
        { goal: 'ancestor(adam, X)', expect: ['X = ema'], hidden: true },
        { goal: 'ancestor(petr, petr)', expect: 'no', hidden: true },
      ],
      hints: [
        'Jsou dvě možnosti: buď je <code>A</code> přímo rodič, nebo je někdo mezi nimi. Každá možnost je jedna klauzule.',
        'Ve druhé klauzuli udělej jeden krok přes <code>parent</code> k prostřednímu <code>Z</code> a zbytek nech na rekurzi.',
        '<code>ancestor(A, X) :- parent(A, Z), ancestor(Z, X).</code>',
      ],
      takeaway: 'Jeden krok přes fakt dej před rekurzi. Kdyby tělo začínalo rekurzí na stejný predikát, hledání by se zacyklilo.',
    },
    {
      id: 'pl-max',
      lesson: 'pl-zaklady',
      kind: 'prolog',
      title: 'Větší ze dvou čísel',
      level: 1,
      core: true,
      prompt:
        'Napiš <code>my_max(+X, +Y, -M)</code>: <code>M</code> je větší z čísel <code>X</code> a <code>Y</code>. Pro stejná čísla vyjde to číslo jednou. Například <code>my_max(3, 8, M)</code> dá <code>M = 8</code>.',
      starter: '% my_max(+X, +Y, -M)\n',
      solution: 'my_max(X, Y, X) :- X >= Y.\nmy_max(X, Y, Y) :- X < Y.',
      tests: [
        { goal: 'my_max(3, 8, M)', expect: ['M = 8'] },
        { goal: 'my_max(8, 3, M)', expect: ['M = 8'] },
        { goal: 'my_max(4, 4, M)', expect: ['M = 4'] },
        { goal: 'my_max(9, 2, 2)', expect: 'no', hidden: true },
      ],
      hints: [
        '<code>if</code> tu nahradí dvě klauzule. Každá má v těle svou podmínku.',
        'Výsledek nemusíš přiřazovat. Stačí napsat stejnou proměnnou na místo prvního i třetího argumentu: <code>my_max(X, Y, X)</code>.',
        'Podmínky jsou <code>X &gt;= Y</code> a <code>X &lt; Y</code>. Dohromady pokryjí všechno a nikdy neplatí obě.',
      ],
      takeaway: 'Podmínky v klauzulích se mají vylučovat. S <code>&gt;=</code> i <code>=&lt;</code> by pro stejná čísla vyšly dva výsledky.',
    },
    {
      id: 'pl-faktorial',
      lesson: 'pl-zaklady',
      kind: 'prolog',
      title: 'Faktoriál',
      level: 1,
      core: true,
      prompt:
        'Napiš <code>fact(+N, -F)</code>: <code>F</code> je faktoriál nezáporného čísla <code>N</code>, faktoriál nuly je 1. Například <code>fact(5, F)</code> dá <code>F = 120</code>. Po prvním výsledku se výpočet nesmí zacyklit.',
      starter: '% fact(+N, -F)\n',
      solution: 'fact(0, 1).\nfact(N, F) :-\n    N > 0,\n    N1 is N - 1,\n    fact(N1, F1),\n    F is N * F1.',
      tests: [
        { goal: 'fact(5, F)', expect: ['F = 120'] },
        { goal: 'fact(0, F)', expect: ['F = 1'] },
        { goal: 'fact(1, F)', expect: ['F = 1'], hidden: true },
        { goal: 'fact(3, 7)', expect: 'no', hidden: true },
      ],
      hints: [
        'Základ je <code>fact(0, 1).</code> Ostatní čísla převeď na číslo o jedna menší.',
        'V těle druhé klauzule jsou čtyři cíle: podmínka na <code>N</code>, zmenšení, rekurze, dopočítání výsledku.',
        'Pořadí: <code>N &gt; 0</code>, <code>N1 is N - 1</code>, <code>fact(N1, F1)</code>, <code>F is N * F1</code>.',
      ],
      takeaway: 'Rekurze nad číslem: základ, podmínka, zmenšit, rekurze, dopočítat. <code>is</code> s výsledkem rekurze musí být až za ní.',
    },
    {
      id: 'pl-between',
      lesson: 'pl-zaklady',
      kind: 'prolog',
      title: 'Čísla v rozsahu',
      level: 2,
      prompt:
        'Napiš <code>my_between(+Lo, +Hi, -X)</code>: <code>X</code> je postupně každé celé číslo od <code>Lo</code> do <code>Hi</code> včetně, od nejmenšího. Pro <code>Lo</code> větší než <code>Hi</code> řešení není. Například <code>my_between(2, 4, X)</code> dá <code>X = 2 ; X = 3 ; X = 4</code>.',
      starter: '% my_between(+Lo, +Hi, -X)\n',
      solution: 'my_between(Lo, Hi, Lo) :- Lo =< Hi.\nmy_between(Lo, Hi, X) :-\n    Lo < Hi,\n    Lo1 is Lo + 1,\n    my_between(Lo1, Hi, X).',
      tests: [
        { goal: 'my_between(2, 4, X)', expect: ['X = 2', 'X = 3', 'X = 4'] },
        { goal: 'my_between(7, 7, X)', expect: ['X = 7'] },
        { goal: 'my_between(3, 1, X)', expect: 'no' },
        { goal: 'my_between(-1, 1, X)', expect: ['X = -1', 'X = 0', 'X = 1'], hidden: true },
      ],
      hints: [
        'Víc řešení vznikne tak, že jedna klauzule dá první číslo a druhá pokračuje dalšími.',
        'První klauzule: výsledek je přímo <code>Lo</code>. Druhá: posuň <code>Lo</code> o jedna a volej rekurzi.',
        'Druhá klauzule potřebuje podmínku <code>Lo &lt; Hi</code>, jinak hledání neskončí.',
      ],
      takeaway: 'Klauzule se tady mají překrývat, protože každá dává další řešení. Podmínka jen hlídá, aby hledání skončilo.',
    },
    {
      id: 'pl-rekurence',
      lesson: 'pl-zaklady',
      kind: 'prolog',
      title: 'Rekurence se dvěma předchozími členy',
      level: 2,
      prompt:
        'Napiš <code>rec(+N, -R)</code> pro posloupnost: člen 0 je 1, člen 1 je 3 a každý další je předchozí člen plus dvojnásobek předpředchozího. Například <code>rec(3, R)</code> dá <code>R = 11</code>, protože posloupnost začíná 1, 3, 5, 11.',
      starter: '% rec(+N, -R)\n',
      solution:
        'rec(0, 1).\nrec(1, 3).\nrec(N, R) :-\n    N > 1,\n    N1 is N - 1,\n    N2 is N - 2,\n    rec(N1, R1),\n    rec(N2, R2),\n    R is R1 + 2 * R2.',
      tests: [
        { goal: 'rec(3, R)', expect: ['R = 11'] },
        { goal: 'rec(0, R)', expect: ['R = 1'] },
        { goal: 'rec(1, R)', expect: ['R = 3'] },
        { goal: 'rec(5, R)', expect: ['R = 43'], hidden: true },
      ],
      hints: [
        'Je to stejné jako Fibonacci, jen s jinými základy a jiným vzorcem.',
        'Dva základy jsou dvě fakta. Třetí klauzule platí pro <code>N &gt; 1</code> a volá rekurzi dvakrát.',
        'Připrav si <code>N1 is N - 1</code> a <code>N2 is N - 2</code>, zavolej <code>rec</code> pro obě a nakonec <code>R is R1 + 2 * R2</code>.',
      ],
      takeaway: 'Kolik předchozích členů vzorec potřebuje, tolik musí být základů. Obecná klauzule začíná až za nimi, proto <code>N &gt; 1</code>.',
    },

    // ================================================================== 2
    {
      id: 'pl-append',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'my_append',
      level: 1,
      core: true,
      prompt:
        'Napiš <code>my_append(?A, ?B, ?R)</code>: <code>R</code> je seznam <code>A</code> následovaný seznamem <code>B</code>. Například <code>my_append([1, 2], [3], R)</code> dá <code>R = [1, 2, 3]</code>.',
      starter: '% my_append(?A, ?B, ?R)\n',
      solution: APPEND,
      tests: [
        { goal: 'my_append([1, 2], [3], R)', expect: ['R = [1, 2, 3]'] },
        { goal: 'my_append([], [], R)', expect: ['R = []'] },
        { goal: 'my_append(A, B, [1, 2])', expect: ['A = [], B = [1, 2]', 'A = [1], B = [2]', 'A = [1, 2], B = []'] },
        { goal: 'my_append([a], [b], [a, c])', expect: 'no', hidden: true },
        { goal: 'my_append([], [x], R)', expect: ['R = [x]'], hidden: true },
      ],
      hints: [
        'Rozebírej jen první seznam. Druhý se celou dobu nemění.',
        'Když je první seznam prázdný, výsledek je rovnou <code>B</code>. Jinak výsledek začíná prvkem <code>H</code> z prvního seznamu.',
        '<code>my_append([H|T], B, [H|R]) :- …</code> a rekurze dodá <code>R</code>.',
      ],
      takeaway: 'Tyhle dva řádky musíš umět nazpaměť. Potřebuješ je pro reverse, prefix, suffix, inorder i rotaci.',
    },
    {
      id: 'pl-member',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'my_member',
      level: 1,
      prompt:
        'Napiš <code>my_member(+L, ?E)</code>: <code>E</code> je prvek seznamu <code>L</code>. Pro volné <code>E</code> postupně vypíše všechny prvky. Například <code>my_member([a, b], X)</code> dá <code>X = a ; X = b</code>. V prázdném seznamu nic není.',
      starter: '% my_member(+L, ?E)\n',
      solution: MEMBER,
      tests: [
        { goal: 'my_member([a, b, c], X)', expect: ['X = a', 'X = b', 'X = c'] },
        { goal: 'my_member([1, 2, 3], 2)', expect: 'yes' },
        { goal: 'my_member([1, 2, 3], 4)', expect: 'no' },
        { goal: 'my_member([], X)', expect: 'no', hidden: true },
      ],
      hints: [
        'Prvek je buď hned první, nebo někde ve zbytku. To jsou dvě klauzule.',
        'První klauzule je fakt: stejná proměnná stojí na prvním místě seznamu i ve druhém argumentu.',
        '<code>my_member([X|_], X).</code> a pak rekurze na <code>T</code>.',
      ],
      takeaway: 'Klauzuli pro prázdný seznam nepíšeš. Když nic nepasuje, Prolog odpoví <code>false</code> sám.',
    },
    {
      id: 'pl-length-sum',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'Délka a součet',
      level: 1,
      prompt:
        'Napiš <code>my_length(+L, -N)</code>, délku seznamu, a <code>my_sum(+L, -S)</code>, součet seznamu čísel. Pro prázdný seznam vyjde v obou 0. Například <code>my_length([a, b, c], N)</code> dá <code>N = 3</code> a <code>my_sum([4, 1, -2], S)</code> dá <code>S = 3</code>.',
      starter: '% my_length(+L, -N)\n\n% my_sum(+L, -S)\n',
      solution: 'my_length([], 0).\nmy_length([_|T], N) :- my_length(T, N1), N is N1 + 1.\n\nmy_sum([], 0).\nmy_sum([H|T], S) :- my_sum(T, S1), S is S1 + H.',
      tests: [
        { goal: 'my_length([a, b, c], N)', expect: ['N = 3'] },
        { goal: 'my_sum([4, 1, -2], S)', expect: ['S = 3'] },
        { goal: 'my_length([], N)', expect: ['N = 0'] },
        { goal: 'my_sum([], S)', expect: ['S = 0'], hidden: true },
        { goal: 'my_length([[1, 2], [3]], N)', expect: ['N = 2'], hidden: true },
      ],
      hints: [
        'Oba predikáty mají stejnou stavbu. Prázdný seznam dá nulu, neprázdný se zeptá na zbytek.',
        'U délky tě hodnota prvku nezajímá, proto <code>[_|T]</code>. U součtu ji potřebuješ, proto <code>[H|T]</code>.',
        'Nejdřív <code>my_length(T, N1)</code>, až potom <code>N is N1 + 1</code>.',
      ],
      takeaway: '<code>is</code> piš až za rekurzi. Před ní <code>N1</code> ještě nemá hodnotu a swipl ohlásí chybu.',
    },
    {
      id: 'pl-seq',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'Posloupnost čísel do seznamu',
      level: 1,
      prompt:
        'Napiš <code>seq(+Lo, +Hi, -L)</code>: <code>L</code> je seznam celých čísel od <code>Lo</code> do <code>Hi</code> včetně. Pro <code>Lo</code> větší než <code>Hi</code> je prázdný. Například <code>seq(3, 6, L)</code> dá <code>L = [3, 4, 5, 6]</code>.',
      starter: '% seq(+Lo, +Hi, -L)\n',
      solution: 'seq(Lo, Hi, []) :- Lo > Hi.\nseq(Lo, Hi, [Lo|R]) :-\n    Lo =< Hi,\n    Lo1 is Lo + 1,\n    seq(Lo1, Hi, R).',
      tests: [
        { goal: 'seq(3, 6, L)', expect: ['L = [3, 4, 5, 6]'] },
        { goal: 'seq(2, 2, L)', expect: ['L = [2]'] },
        { goal: 'seq(4, 1, L)', expect: ['L = []'] },
        { goal: 'seq(-1, 1, L)', expect: ['L = [-1, 0, 1]'], hidden: true },
      ],
      hints: [
        'Rekurze jde po číslech, ne po seznamu. Základ nastane, když <code>Lo</code> přeleze <code>Hi</code>.',
        'Výsledek začíná číslem <code>Lo</code>, takže v hlavě je <code>[Lo|R]</code>. Rekurze začne od <code>Lo + 1</code>.',
        'Klauzule mají podmínky <code>Lo &gt; Hi</code> a <code>Lo =&lt; Hi</code>.',
      ],
      takeaway: 'Do argumentu nepiš <code>seq(Lo + 1, Hi, R)</code>. Prolog by nic nespočítal a předal by výraz. Nejdřív <code>Lo1 is Lo + 1</code>.',
    },
    {
      id: 'pl-last',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'Poslední prvek',
      level: 1,
      prompt:
        'Napiš <code>my_last(+L, -X)</code>: <code>X</code> je poslední prvek seznamu. Prázdný seznam poslední prvek nemá, dotaz tedy selže. Například <code>my_last([3, 1, 2], X)</code> dá <code>X = 2</code>.',
      starter: '% my_last(+L, -X)\n',
      solution: 'my_last([X], X).\nmy_last([_|T], X) :- my_last(T, X).',
      tests: [
        { goal: 'my_last([3, 1, 2], X)', expect: ['X = 2'] },
        { goal: 'my_last([a], X)', expect: ['X = a'] },
        { goal: 'my_last([], X)', expect: 'no' },
        { goal: 'my_last([1, 2, 3], 2)', expect: 'no', hidden: true },
      ],
      hints: [
        'Základ tady není prázdný seznam, ale seznam s jedním prvkem.',
        'Seznam s právě jedním prvkem má tvar <code>[X]</code>. Ve všech delších první prvek zahoď.',
        '<code>my_last([X], X).</code> a rekurze <code>my_last([_|T], X) :- my_last(T, X).</code>',
      ],
      takeaway: 'Když úloha pro prázdný seznam nemá odpověď, základ je <code>[X]</code>.',
    },
    {
      id: 'pl-double',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'Každý prvek dvakrát',
      level: 1,
      prompt:
        'Napiš <code>my_double(+L, -R)</code>: <code>R</code> obsahuje každý prvek seznamu <code>L</code> dvakrát za sebou. Například <code>my_double([a, b], R)</code> dá <code>R = [a, a, b, b]</code>. Z prázdného seznamu vyjde prázdný.',
      starter: '% my_double(+L, -R)\n',
      solution: 'my_double([], []).\nmy_double([H|T], [H, H|R]) :- my_double(T, R).',
      tests: [
        { goal: 'my_double([a, b], R)', expect: ['R = [a, a, b, b]'] },
        { goal: 'my_double([], R)', expect: ['R = []'] },
        { goal: 'my_double([7], R)', expect: ['R = [7, 7]'], hidden: true },
        { goal: 'my_double([1, 1], [1, 1])', expect: 'no', hidden: true },
      ],
      hints: [
        'Projdi seznam prvek po prvku a v hlavě rovnou skládej výsledek.',
        'Před svislítkem může být víc prvků, třeba <code>[X, Y|T]</code>. Funguje to i při stavění.',
        'Druhý argument druhé klauzule je <code>[H, H|R]</code>.',
      ],
      takeaway: 'Na začátek výsledku můžeš v hlavě přidat i víc prvků najednou.',
    },
    {
      id: 'pl-delete-first',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'Smazání prvního výskytu',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>del_first(+L, +E, -R)</code>: <code>R</code> je seznam <code>L</code> bez prvního výskytu <code>E</code>. Když tam <code>E</code> není, zůstane seznam stejný. Každý dotaz má jediné řešení. Například <code>del_first([1, 2, 3, 2], 2, R)</code> dá jen <code>R = [1, 3, 2]</code>.',
      starter: '% del_first(+L, +E, -R)\n',
      solution: 'del_first([], _, []).\ndel_first([E|T], E, T).\ndel_first([H|T], E, [H|R]) :- H \\= E, del_first(T, E, R).',
      tests: [
        { goal: 'del_first([1, 2, 3, 2], 2, R)', expect: ['R = [1, 3, 2]'] },
        { goal: 'del_first([1, 2], 5, R)', expect: ['R = [1, 2]'] },
        { goal: 'del_first([], a, R)', expect: ['R = []'] },
        { goal: 'del_first([7, 7], 7, R)', expect: ['R = [7]'], hidden: true },
        { goal: 'del_first([1, 2], 1, [1, 2])', expect: 'no', hidden: true },
      ],
      hints: [
        'Tři případy: prázdný seznam, první prvek je <code>E</code>, první prvek je jiný.',
        'Když je první prvek <code>E</code>, výsledek je rovnou zbytek seznamu a rekurze končí.',
        'Ve třetí klauzuli prvek nech ve výsledku a přidej podmínku: <code>del_first([H|T], E, [H|R]) :- H \\= E, …</code>',
      ],
      takeaway: 'Bez <code>H \\= E</code> vyjde po středníku i seznam, ve kterém se nic nesmazalo. To je nejčastější chyba v téhle úloze.',
    },
    {
      id: 'pl-delete-all',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'Smazání všech výskytů',
      level: 2,
      prompt:
        'Napiš <code>del_all(+L, +E, -R)</code>: <code>R</code> je seznam <code>L</code> bez všech výskytů <code>E</code>. Každý dotaz má jediné řešení. Například <code>del_all([x, y, x, z], x, R)</code> dá jen <code>R = [y, z]</code>.',
      starter: '% del_all(+L, +E, -R)\n',
      solution: 'del_all([], _, []).\ndel_all([E|T], E, R) :- del_all(T, E, R).\ndel_all([H|T], E, [H|R]) :- H \\= E, del_all(T, E, R).',
      tests: [
        { goal: 'del_all([x, y, x, z], x, R)', expect: ['R = [y, z]'] },
        { goal: 'del_all([4, 4], 4, R)', expect: ['R = []'] },
        { goal: 'del_all([1, 2], 3, R)', expect: ['R = [1, 2]'] },
        { goal: 'del_all([], 1, R)', expect: ['R = []'], hidden: true },
        { goal: 'del_all([1, 1, 2], 1, [1, 2])', expect: 'no', hidden: true },
      ],
      hints: [
        'Stejné tři případy jako u mazání prvního výskytu. Liší se jen ten, kde prvek najdeš.',
        'Po nalezení prvku nekončíš. Přeskočíš ho a pokračuješ rekurzí na zbytku.',
        '<code>del_all([E|T], E, R) :- del_all(T, E, R).</code>',
      ],
      takeaway: 'Rozdíl proti prvnímu výskytu je jediný: po nalezení mažeš dál i ve zbytku.',
    },
    {
      id: 'pl-reverse',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'Otočení seznamu s akumulátorem',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>my_reverse(+L, -R)</code>: <code>R</code> je seznam <code>L</code> pozpátku. Použij akumulátor. Například <code>my_reverse([1, 2, 3], R)</code> dá <code>R = [3, 2, 1]</code>.',
      starter: '% my_reverse(+L, -R)\n',
      solution: 'my_reverse(L, R) :- my_reverse(L, [], R).\n\nmy_reverse([], Acc, Acc).\nmy_reverse([H|T], Acc, R) :- my_reverse(T, [H|Acc], R).',
      tests: [
        { goal: 'my_reverse([1, 2, 3], R)', expect: ['R = [3, 2, 1]'] },
        { goal: 'my_reverse([], R)', expect: ['R = []'] },
        { goal: 'my_reverse([a], R)', expect: ['R = [a]'], hidden: true },
        { goal: 'my_reverse([[1, 2], 3], R)', expect: ['R = [3, [1, 2]]'], hidden: true },
      ],
      hints: [
        'Akumulátor začne prázdný. Prvky na něj přidávej zepředu, tím se jejich pořadí otočí.',
        'Potřebuješ predikát se třemi argumenty: vstup, akumulátor, výsledek. Na konci vstupu je výsledek roven akumulátoru.',
        '<code>my_reverse([H|T], Acc, R) :- my_reverse(T, [H|Acc], R).</code>',
      ],
      takeaway: 'Akumulátor má tři kusy: spuštění s prázdnou hodnotou, základ <code>Acc, Acc</code> a krok, který do něj přidá prvek.',
    },
    {
      id: 'pl-take-drop',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'take a drop',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>take(+L, +N, -R)</code>, prvních <code>N</code> prvků, a <code>drop(+L, +N, -R)</code>, seznam bez prvních <code>N</code> prvků. Číslo <code>N</code> není záporné. Když je seznam kratší, vezmi nebo zahoď, kolik jde. Například <code>take([a, b, c, d], 3, R)</code> dá <code>R = [a, b, c]</code> a <code>drop([a, b, c, d], 3, R)</code> dá <code>R = [d]</code>.',
      starter: '% take(+L, +N, -R)\n\n% drop(+L, +N, -R)\n',
      solution:
        'take(_, 0, []).\ntake([], N, []) :- N > 0.\ntake([H|T], N, [H|R]) :-\n    N > 0,\n    N1 is N - 1,\n    take(T, N1, R).\n\ndrop(L, 0, L).\ndrop([], N, []) :- N > 0.\ndrop([_|T], N, R) :-\n    N > 0,\n    N1 is N - 1,\n    drop(T, N1, R).',
      tests: [
        { goal: 'take([a, b, c, d], 3, R)', expect: ['R = [a, b, c]'] },
        { goal: 'drop([a, b, c, d], 3, R)', expect: ['R = [d]'] },
        { goal: 'take([1, 2], 5, R)', expect: ['R = [1, 2]'] },
        { goal: 'drop([1, 2], 5, R)', expect: ['R = []'] },
        { goal: 'take([1, 2], 0, R)', expect: ['R = []'], hidden: true },
        { goal: 'drop([1, 2], 0, R)', expect: ['R = [1, 2]'], hidden: true },
      ],
      hints: [
        'Zmenšuje se seznam i číslo zároveň. Skončíš, když dojde jedno z nich.',
        'Tři klauzule pro každý predikát: <code>N</code> je 0, seznam je prázdný, jde se dál. V poslední se <code>N</code> sníží o jedna.',
        '<code>take([H|T], N, [H|R])</code> prvek nechává ve výsledku, <code>drop([_|T], N, R)</code> ho zahazuje. Obě mají podmínku <code>N &gt; 0</code>.',
      ],
      takeaway: 'Bez <code>N &gt; 0</code> pasuje nula i na poslední klauzuli a po středníku vyjdou špatná řešení.',
    },
    {
      id: 'pl-prefix-suffix',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'Prefix a suffix',
      level: 2,
      prompt:
        'Napiš <code>prefix(?P, +L)</code>: <code>P</code> je začátek seznamu <code>L</code>, a <code>suffix(?S, +L)</code>: <code>S</code> je konec seznamu <code>L</code>. Prázdný seznam i celý seznam se počítají. Pomocné predikáty si napiš také. Například <code>prefix([a, b], [a, b, c])</code> dá <code>true</code> a <code>suffix(S, [1, 2])</code> dá <code>S = [1, 2] ; S = [2] ; S = []</code>.',
      starter: '% prefix(?P, +L)\n\n% suffix(?S, +L)\n',
      solution: `${APPEND}

prefix(P, L) :- my_append(P, _, L).

suffix(S, L) :- my_append(_, S, L).`,
      tests: [
        { goal: 'prefix([a, b], [a, b, c])', expect: 'yes' },
        { goal: 'suffix(S, [1, 2])', expect: ['S = [1, 2]', 'S = [2]', 'S = []'] },
        { goal: 'prefix(P, [1, 2])', expect: ['P = []', 'P = [1]', 'P = [1, 2]'] },
        { goal: 'prefix([b], [a, b])', expect: 'no' },
        { goal: 'suffix([a], [a, b])', expect: 'no', hidden: true },
        { goal: 'suffix([b, c], [a, b, c])', expect: 'yes', hidden: true },
      ],
      hints: [
        'Prefix je seznam, ke kterému jde něco připojit tak, aby vyšlo <code>L</code>. Který predikát umí připojovat?',
        'Napiš si <code>my_append</code> a zavolej ho s hotovým výsledkem <code>L</code>. Část, která tě nezajímá, je <code>_</code>.',
        '<code>prefix(P, L) :- my_append(P, _, L).</code> Suffix má podtržítko na prvním místě.',
      ],
      takeaway: 'Prefix i suffix jsou jeden řádek přes <code>my_append</code>. Liší se jen tím, kde stojí podtržítko.',
    },
    {
      id: 'pl-border',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'Border: prefix a suffix zároveň',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>border(?B, +L)</code>: <code>B</code> je zároveň začátkem i koncem seznamu <code>L</code>, není prázdný a není to celé <code>L</code>. Pro volné <code>B</code> vypiš všechny možnosti od nejkratší. Predikáty <code>my_append</code>, <code>prefix(?P, +L)</code> a <code>suffix(?S, +L)</code> jsou dané. Například <code>border(B, [1, 2, 1, 2, 1])</code> dá <code>B = [1] ; B = [1, 2, 1]</code>.',
      given: `${APPEND}

prefix(P, L) :- my_append(P, _, L).
suffix(S, L) :- my_append(_, S, L).`,
      starter: '% border(?B, +L)\n',
      solution: 'border(B, L) :-\n    prefix(B, L),\n    suffix(B, L),\n    B \\= [],\n    B \\= L.',
      tests: [
        { goal: 'border(B, [1, 2, 1, 2, 1])', expect: ['B = [1]', 'B = [1, 2, 1]'] },
        { goal: 'border([a], [a, b, a])', expect: 'yes' },
        { goal: 'border([], [1, 1])', expect: 'no' },
        { goal: 'border([1, 2], [1, 2])', expect: 'no' },
        { goal: 'border(B, [1, 2, 3])', expect: 'no', hidden: true },
        { goal: 'border(B, [x, x, x])', expect: ['B = [x]', 'B = [x, x]'], hidden: true },
      ],
      hints: [
        'Zadání jsou čtyři podmínky spojené slovem „a zároveň“. Každá je jeden cíl v těle.',
        '<code>prefix(B, L)</code> postupně zkouší všechny začátky, další cíle ty špatné vyřadí.',
        'Podmínky <code>B \\= []</code> a <code>B \\= L</code> dej na konec, až bude mít <code>B</code> hodnotu.',
      ],
      takeaway: 'Nejdřív cíl, který kandidáty vytvoří, potom cíle, které je vyřadí. S <code>B \\= []</code> na začátku by dotaz s volným <code>B</code> vždy selhal.',
    },
    {
      id: 'pl-interpolate',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'Vložení prvku mezi sousedy',
      level: 2,
      prompt:
        'Napiš <code>interpolate(+L, +E, -R)</code>: mezi každé dva sousední prvky seznamu <code>L</code> vloží <code>E</code>. Před první a za poslední nic nepřidává. Například <code>interpolate([a, b, c], x, R)</code> dá <code>R = [a, x, b, x, c]</code>. Prázdný a jednoprvkový seznam zůstanou stejné.',
      starter: '% interpolate(+L, +E, -R)\n',
      solution: 'interpolate([], _, []).\ninterpolate([X], _, [X]).\ninterpolate([X, Y|T], E, [X, E|R]) :- interpolate([Y|T], E, R).',
      tests: [
        { goal: 'interpolate([a, b, c], x, R)', expect: ['R = [a, x, b, x, c]'] },
        { goal: 'interpolate([], 0, R)', expect: ['R = []'] },
        { goal: 'interpolate([5], 0, R)', expect: ['R = [5]'] },
        { goal: 'interpolate([1, 2], 9, R)', expect: ['R = [1, 9, 2]'], hidden: true },
      ],
      hints: [
        'Prvek vkládáš jen tehdy, když jsou v seznamu ještě aspoň dva prvky. Jaký tvar takový seznam má?',
        'Potřebuješ tři klauzule: <code>[]</code>, <code>[X]</code> a <code>[X, Y|T]</code>.',
        'Ve třetí dej do výsledku <code>[X, E|R]</code> a rekurzi zavolej na <code>[Y|T]</code>, protože <code>Y</code> ještě není hotové.',
      ],
      takeaway: 'Tvar <code>[X, Y|T]</code> použij vždy, když úloha mluví o sousedních prvcích. Do rekurze jde <code>[Y|T]</code>, ne <code>T</code>.',
    },
    {
      id: 'pl-decode',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      title: 'Opakování a dekódování počtů',
      level: 2,
      prompt:
        'Napiš <code>my_repeat(+E, +N, -R)</code>: seznam s <code>N</code> kopiemi <code>E</code>, pro 0 prázdný. Pak napiš <code>decode(+L, -R)</code>, který dostane seznam dvojic <code>[Prvek, Pocet]</code> a rozbalí ho. Predikát <code>my_append</code> je daný. Například <code>my_repeat(a, 3, R)</code> dá <code>R = [a, a, a]</code> a <code>decode([[x, 2], [y, 1]], R)</code> dá <code>R = [x, x, y]</code>.',
      given: APPEND,
      starter: '% my_repeat(+E, +N, -R)\n\n% decode(+L, -R)\n',
      solution:
        'my_repeat(_, 0, []).\nmy_repeat(E, N, [E|R]) :-\n    N > 0,\n    N1 is N - 1,\n    my_repeat(E, N1, R).\n\ndecode([], []).\ndecode([[E, N]|T], R) :-\n    my_repeat(E, N, R1),\n    decode(T, R2),\n    my_append(R1, R2, R).',
      tests: [
        { goal: 'my_repeat(a, 3, R)', expect: ['R = [a, a, a]'] },
        { goal: 'my_repeat(a, 0, R)', expect: ['R = []'] },
        { goal: 'decode([[x, 2], [y, 1]], R)', expect: ['R = [x, x, y]'] },
        { goal: 'decode([], R)', expect: ['R = []'] },
        { goal: 'decode([[1, 1], [2, 3], [1, 2]], R)', expect: ['R = [1, 2, 2, 2, 1, 1]'], hidden: true },
      ],
      hints: [
        '<code>my_repeat</code> je rekurze nad číslem, která staví seznam. <code>decode</code> pak jde po dvojicích.',
        'První dvojici rozebereš v hlavě tvarem <code>[[E, N]|T]</code>.',
        'V <code>decode</code> rozbal první dvojici přes <code>my_repeat</code>, zbytek rekurzí a obě části spoj přes <code>my_append</code>.',
      ],
      takeaway: 'Když jeden prvek vstupu dá celý kus výsledku, nestačí <code>[H|R]</code>. Kusy spojuje <code>my_append</code>.',
    },

    // ================================================================== 3
    {
      id: 'pl-kviz-negace',
      lesson: 'pl-rez',
      kind: 'quiz',
      title: 'Nerovnost s volnou proměnnou',
      level: 1,
      prompt: 'Jak dopadne dotaz <code>?- X \\= 5, X = 3.</code>',
      options: [
        { text: 'X = 3', ok: false, why: 'To by vyšlo v opačném pořadí: nejdřív X = 3 a až potom nerovnost.' },
        { text: 'X je cokoli kromě 5', ok: false, why: 'Prolog si podmínku nepamatuje na později. Vyhodnotí ji hned a jen jednou.' },
        { text: 'false', ok: true, why: 'V okamžiku prvního cíle je X volná a s pětkou unifikovat jde. Nerovnost proto selže a na druhý cíl vůbec nedojde.' },
        { text: 'Arguments are not sufficiently instantiated', ok: false, why: 'Tuhle chybu hlásí počítání a porovnávání čísel. Unifikace ani její negace ji nehlásí, prostě selžou.' },
      ],
      hints: ['Cíle se plní zleva doprava. Jakou hodnotu má <code>X</code> ve chvíli prvního cíle?'],
      takeaway: 'Negace patří až za cíl, který proměnné dá hodnotu.',
    },
    {
      id: 'pl-kviz-rez-dotaz',
      lesson: 'pl-rez',
      kind: 'quiz',
      title: 'Řez uprostřed dotazu',
      level: 2,
      core: true,
      prompt: 'Platí fakta <code>a(1). a(2). b(3). b(4).</code> Kolik řešení a jaká dá dotaz <code>?- a(X), !, b(Y).</code>',
      options: [
        { text: 'Čtyři, všechny kombinace', ok: false, why: 'Tolik by jich bylo bez řezu.' },
        { text: 'Dvě: X = 1, Y = 3 a X = 1, Y = 4', ok: true, why: 'Řez zahodí další možnosti pro a(X), takže X zůstane 1. Cíl b(Y) je vpravo od řezu a vyzkouší se celý.' },
        { text: 'Jedno: X = 1, Y = 3', ok: false, why: 'Jediné řešení by vyšlo, kdyby řez stál až na konci za b(Y).' },
        { text: 'Dvě: X = 1, Y = 3 a X = 2, Y = 3', ok: false, why: 'Je to naopak. Řez zmrazí cíle vlevo od sebe, ne vpravo.' },
      ],
      hints: ['Rozděl si dotaz na část vlevo a vpravo od řezu. Která část se ještě smí vracet?'],
      takeaway: 'Vlevo od řezu platí první nalezené řešení, vpravo se hledají všechna.',
    },
    {
      id: 'pl-kviz-rez-klauzule',
      lesson: 'pl-rez',
      kind: 'quiz',
      title: 'Řez v klauzuli',
      level: 2,
      prompt: 'Predikát má tři klauzule: <code>p(1).</code> <code>p(2) :- !.</code> <code>p(3).</code> Co dá dotaz <code>?- p(X).</code>',
      options: [
        { text: 'X = 1, X = 2 a X = 3', ok: false, why: 'Přes řez ve druhé klauzuli výpočet přejde a tím zruší klauzuli třetí.' },
        { text: 'Jen X = 2', ok: false, why: 'Řez neruší řešení, která už vyšla. Jednička vyšla dřív.' },
        { text: 'Jen X = 1', ok: false, why: 'V první klauzuli žádný řez není, backtracking na druhou je tedy povolený.' },
        { text: 'X = 1 a X = 2', ok: true, why: 'První klauzule řez nemá, takže se po středníku pokračuje. Ve druhé se přejde přes řez a třetí klauzule se zahodí.' },
      ],
      hints: ['Klauzule se zkoušejí shora dolů. Řez začne platit až ve chvíli, kdy na něj dojde řada.'],
      takeaway: 'Řešení, která dala dřívější klauzule, řez nezruší. Působí až od chvíle, kdy přes něj výpočet přejde.',
    },
    {
      id: 'pl-kviz-druh-rezu',
      lesson: 'pl-rez',
      kind: 'quiz',
      title: 'Zelený, nebo červený',
      level: 2,
      core: true,
      prompt:
        'Absolutní hodnota je napsaná takhle: <code>my_abs(X, X) :- X &gt;= 0, !.</code> a <code>my_abs(X, Y) :- Y is -X.</code> Jaký je to řez?',
      options: [
        { text: 'Zelený, bez něj by vyšla stejná řešení', ok: false, why: 'Zelený by byl, kdyby druhá klauzule měla vlastní podmínku X menší než 0.' },
        { text: 'Červený, bez něj by my_abs(5, Y) dalo i Y = -5', ok: true, why: 'Druhá klauzule nemá podmínku na záporné X. Že se pro kladná čísla nepoužije, zajišťuje jen řez.' },
        { text: 'Zelený, protože jen zrychluje výpočet', ok: false, why: 'Bez řezu by pro kladné číslo prošla i druhá klauzule, takže řez mění výsledky, nejen rychlost.' },
        { text: 'Červený, protože stojí na konci klauzule', ok: false, why: 'O druhu nerozhoduje, kde řez stojí, ale jestli se po jeho smazání změní řešení.' },
      ],
      hints: ['V duchu řez smaž a zavolej predikát s pětkou. Změní se řešení?'],
      takeaway: 'Test na druh řezu: smaž ho. Stejná řešení znamenají zelený, jiná červený.',
    },
    {
      id: 'pl-count',
      lesson: 'pl-rez',
      kind: 'prolog',
      title: 'Počet výskytů',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>my_count(+L, +E, -C)</code>: <code>C</code> je počet výskytů <code>E</code> v seznamu <code>L</code>. Každý dotaz má jediné řešení. Vyzkoušej to s řezem místo podmínky. Například <code>my_count([a, b, a], a, C)</code> dá jen <code>C = 2</code>. V prázdném seznamu je výskytů 0.',
      starter: '% my_count(+L, +E, -C)\n',
      solution: 'my_count([], _, 0).\nmy_count([E|T], E, C) :-\n    !,\n    my_count(T, E, C1),\n    C is C1 + 1.\nmy_count([_|T], E, C) :- my_count(T, E, C).',
      tests: [
        { goal: 'my_count([a, b, a], a, C)', expect: ['C = 2'] },
        { goal: 'my_count([], a, C)', expect: ['C = 0'] },
        { goal: 'my_count([1, 2], 3, C)', expect: ['C = 0'] },
        { goal: 'my_count([5, 5, 5], 5, C)', expect: ['C = 3'], hidden: true },
        { goal: 'my_count([a, b, a], a, 1)', expect: 'no', hidden: true },
      ],
      hints: [
        'Tři případy: prázdný seznam, první prvek je <code>E</code>, první prvek je jiný.',
        'Klauzule pro shodu má v hlavě <code>[E|T], E</code>. Hned na začátek jejího těla dej řez, tím vyřadíš třetí klauzuli.',
        'Shoda: řez, rekurze do <code>C1</code>, <code>C is C1 + 1</code>. Neshoda: jen rekurze se stejným <code>C</code>.',
      ],
      takeaway: 'Bez řezu i bez <code>H \\= E</code> by vyšla i menší čísla. Tenhle řez je červený, protože nahrazuje podmínku.',
    },
    {
      id: 'pl-lookup',
      lesson: 'pl-rez',
      kind: 'prolog',
      title: 'Vyhledání první položky',
      level: 2,
      core: true,
      prompt:
        'Ceník je seznam struktur <code>item(Name, Price)</code>. Napiš <code>lookup(+Items, +Name, -Price)</code>, který najde cenu položky. Když je v ceníku stejné jméno víckrát, platí jen první. Neznámé jméno dá <code>false</code>. Například <code>lookup([item(caj, 30), item(kava, 45), item(caj, 35)], caj, P)</code> dá jen <code>P = 30</code>.',
      starter: '% lookup(+Items, +Name, -Price)\n',
      solution: 'lookup([item(N, P)|_], N, P) :- !.\nlookup([_|T], N, P) :- lookup(T, N, P).',
      tests: [
        { goal: 'lookup([item(caj, 30), item(kava, 45), item(caj, 35)], caj, P)', expect: ['P = 30'] },
        { goal: 'lookup([item(caj, 30), item(kava, 45)], kava, P)', expect: ['P = 45'] },
        { goal: 'lookup([item(caj, 30)], voda, P)', expect: 'no' },
        { goal: 'lookup([], caj, P)', expect: 'no', hidden: true },
        { goal: 'lookup([item(dort, 80), item(dort, 90)], dort, P)', expect: ['P = 80'], hidden: true },
      ],
      hints: [
        'Je to hledání v seznamu jako <code>my_member</code>, jen je prvkem struktura.',
        'Strukturu rozebereš přímo v hlavě: <code>[item(N, P)|_]</code>. Stejné <code>N</code> dej i do druhého argumentu.',
        'Aby se po nálezu dál nehledalo, tělo první klauzule je jen řez.',
      ],
      takeaway: 'Zadání „jen první výskyt“ znamená řez po nálezu. Kdyby mělo vypsat všechny, řez prostě vynecháš.',
    },
    {
      id: 'pl-uniq',
      lesson: 'pl-rez',
      kind: 'prolog',
      title: 'Odstranění duplicit',
      level: 2,
      prompt:
        'Napiš <code>uniq(+L, -R)</code>: každá hodnota zůstane v seznamu jen jednou, a to na místě svého posledního výskytu. Predikát <code>my_member(+L, ?E)</code> je daný. Například <code>uniq([1, 2, 1, 3], R)</code> dá jen <code>R = [2, 1, 3]</code>.',
      given: MEMBER,
      starter: '% uniq(+L, -R)\n',
      solution: 'uniq([], []).\nuniq([H|T], [H|R]) :- \\+ my_member(T, H), uniq(T, R).\nuniq([H|T], R) :- my_member(T, H), !, uniq(T, R).',
      tests: [
        { goal: 'uniq([1, 2, 1, 3], R)', expect: ['R = [2, 1, 3]'] },
        { goal: 'uniq([a, b], R)', expect: ['R = [a, b]'] },
        { goal: 'uniq([], R)', expect: ['R = []'] },
        { goal: 'uniq([x, x, x], R)', expect: ['R = [x]'], hidden: true },
        { goal: 'uniq([1, 1], [1, 1])', expect: 'no', hidden: true },
      ],
      hints: [
        'U každého prvku se zeptej, jestli je ještě někde ve zbytku. Když ano, vynech ho.',
        '„Není ve zbytku“ zapíšeš <code>\\+ my_member(T, H)</code>. Druhá klauzule má <code>my_member(T, H)</code> bez negace.',
        'Když je prvek ve zbytku dvakrát, uspěje <code>my_member</code> dvakrát. Dej za něj řez.',
      ],
      takeaway: '<code>\\+ cíl</code> a <code>cíl</code> jsou opačné podmínky, takže se klauzule vylučují. Řez za <code>my_member</code> je zelený, jen ruší stejná řešení.',
    },
    {
      id: 'pl-findall',
      lesson: 'pl-rez',
      kind: 'prolog',
      title: 'Kdo prošel',
      level: 2,
      prompt:
        'Máš fakta <code>score(Jmeno, Body)</code>. Napiš <code>passed(+Min, -L)</code>: <code>L</code> je seznam jmen všech, kdo mají aspoň <code>Min</code> bodů, v pořadí faktů. Když nikdo, vyjde <code>[]</code>. Například <code>passed(50, L)</code> dá <code>L = [iva, ota]</code>.',
      given: 'score(iva, 51).\nscore(karel, 20).\nscore(ota, 58).\nscore(zdena, 32).',
      starter: '% passed(+Min, -L)\n',
      solution: 'passed(Min, L) :- findall(N, (score(N, P), P >= Min), L).',
      tests: [
        { goal: 'passed(50, L)', expect: ['L = [iva, ota]'] },
        { goal: 'passed(32, L)', expect: ['L = [iva, ota, zdena]'] },
        { goal: 'passed(60, L)', expect: ['L = []'] },
        { goal: 'passed(0, L)', expect: ['L = [iva, karel, ota, zdena]'], hidden: true },
      ],
      hints: [
        'Všechna řešení do jednoho seznamu sbírá <code>findall</code>.',
        'První argument je to, co sbíráš. Druhý je cíl a skládá se ze dvou částí: fakt a porovnání bodů.',
        'Dva cíle patří do závorky: <code>findall(N, (score(N, P), P &gt;= Min), L)</code>.',
      ],
      takeaway: 'Bez závorky kolem dvou cílů by měl <code>findall</code> čtyři argumenty místo tří a dělal by něco jiného.',
    },

    // ================================================================== 4
    {
      id: 'pl-is-sorted',
      lesson: 'pl-razeni',
      kind: 'prolog',
      title: 'Je seznam seřazený?',
      level: 1,
      prompt:
        'Napiš <code>isSorted(+L)</code>, který uspěje pro vzestupně seřazený seznam čísel. Stejné sousední hodnoty nevadí. Prázdný a jednoprvkový seznam jsou seřazené. Například <code>isSorted([1, 4, 4, 9])</code> dá <code>true</code>.',
      starter: '% isSorted(+L)\n',
      solution: 'isSorted([]).\nisSorted([_]).\nisSorted([X, Y|T]) :- X =< Y, isSorted([Y|T]).',
      tests: [
        { goal: 'isSorted([1, 4, 4, 9])', expect: 'yes' },
        { goal: 'isSorted([3, 1])', expect: 'no' },
        { goal: 'isSorted([])', expect: 'yes' },
        { goal: 'isSorted([5])', expect: 'yes', hidden: true },
        { goal: 'isSorted([1, 5, 2, 6])', expect: 'no', hidden: true },
      ],
      hints: [
        'Stačí kontrolovat sousední dvojice. Který tvar seznamu dá první dva prvky?',
        'Tři klauzule: <code>[]</code>, <code>[_]</code> a <code>[X, Y|T]</code>.',
        'Po porovnání <code>X =&lt; Y</code> pokračuj na <code>[Y|T]</code>, aby se <code>Y</code> porovnalo i s dalším.',
      ],
      takeaway: 'Do rekurze musí jít <code>[Y|T]</code>. S pouhým <code>T</code> by se každá druhá dvojice přeskočila.',
    },
    {
      id: 'pl-insert',
      lesson: 'pl-razeni',
      kind: 'prolog',
      title: 'Vložení do seřazeného seznamu',
      level: 1,
      prompt:
        'Napiš <code>insert(+L, +E, -R)</code>: do vzestupně seřazeného seznamu čísel <code>L</code> vloží <code>E</code> tak, aby zůstal seřazený. Každý dotaz má jediné řešení. Například <code>insert([1, 3, 7], 5, R)</code> dá <code>R = [1, 3, 5, 7]</code>.',
      starter: '% insert(+L, +E, -R)\n',
      solution: 'insert([], E, [E]).\ninsert([H|T], E, [E, H|T]) :- E =< H.\ninsert([H|T], E, [H|R]) :- E > H, insert(T, E, R).',
      tests: [
        { goal: 'insert([1, 3, 7], 5, R)', expect: ['R = [1, 3, 5, 7]'] },
        { goal: 'insert([], 3, R)', expect: ['R = [3]'] },
        { goal: 'insert([2, 4], -1, R)', expect: ['R = [-1, 2, 4]'] },
        { goal: 'insert([1, 2], 9, R)', expect: ['R = [1, 2, 9]'], hidden: true },
        { goal: 'insert([1, 2, 2, 3], 2, R)', expect: ['R = [1, 2, 2, 2, 3]'], hidden: true },
      ],
      hints: [
        'Porovnej <code>E</code> s prvním prvkem. Buď patří před něj, nebo někam dál.',
        'Když patří před první prvek, výsledek je <code>[E, H|T]</code> a rekurze není potřeba.',
        'Jinak <code>H</code> zůstane vepředu: <code>insert([H|T], E, [H|R]) :- E &gt; H, insert(T, E, R).</code>',
      ],
      takeaway: 'Nezapomeň na prázdný seznam. Bez něj by nešlo vložit prvek větší než všechny ostatní.',
    },
    {
      id: 'pl-insert-sort',
      lesson: 'pl-razeni',
      kind: 'prolog',
      title: 'insertSort',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>insertSort(+L, -R)</code>: seřadí seznam čísel vzestupně vkládáním. Pomocný <code>insert(+L, +E, -R)</code> napiš znovu. Například <code>insertSort([4, 2, 8, 1], R)</code> dá jen <code>R = [1, 2, 4, 8]</code>.',
      starter: '% insert(+L, +E, -R)\n\n% insertSort(+L, -R)\n',
      solution:
        'insert([], E, [E]).\ninsert([H|T], E, [E, H|T]) :- E =< H.\ninsert([H|T], E, [H|R]) :- E > H, insert(T, E, R).\n\ninsertSort([], []).\ninsertSort([H|T], R) :- insertSort(T, S), insert(S, H, R).',
      tests: [
        { goal: 'insertSort([4, 2, 8, 1], R)', expect: ['R = [1, 2, 4, 8]'] },
        { goal: 'insertSort([], R)', expect: ['R = []'] },
        { goal: 'insertSort([3, 1, 3], R)', expect: ['R = [1, 3, 3]'] },
        { goal: 'insertSort([7], R)', expect: ['R = [7]'], hidden: true },
        { goal: 'insertSort([5, 4, 3, 2, 1], R)', expect: ['R = [1, 2, 3, 4, 5]'], hidden: true },
      ],
      hints: [
        'Představ si, že rekurze už zbytek seznamu seřadila. Co zbývá udělat s prvním prvkem?',
        'Prázdný seznam je seřazený. Jinak seřaď <code>T</code> do <code>S</code> a do <code>S</code> vlož <code>H</code>.',
        '<code>insertSort([H|T], R) :- insertSort(T, S), insert(S, H, R).</code>',
      ],
      takeaway: 'Nejdřív rekurze, potom vložení. Do <code>insert</code> musí přijít už seřazený seznam.',
    },
    {
      id: 'pl-select-min',
      lesson: 'pl-razeni',
      kind: 'prolog',
      title: 'Nejmenší prvek',
      level: 1,
      prompt:
        'Napiš <code>selectMin(+L, -M)</code>: <code>M</code> je nejmenší číslo v seznamu. Prázdný seznam minimum nemá, dotaz selže. Například <code>selectMin([4, 2, 8], M)</code> dá <code>M = 2</code>.',
      starter: '% selectMin(+L, -M)\n',
      solution: SELECT_MIN,
      tests: [
        { goal: 'selectMin([4, 2, 8], M)', expect: ['M = 2'] },
        { goal: 'selectMin([3, 3], M)', expect: ['M = 3'] },
        { goal: 'selectMin([], M)', expect: 'no' },
        { goal: 'selectMin([-7], M)', expect: ['M = -7'], hidden: true },
        { goal: 'selectMin([5, 6, 1], M)', expect: ['M = 1'], hidden: true },
      ],
      hints: [
        'Základ je jednoprvkový seznam <code>[X]</code>. Prázdný seznam klauzuli nemá.',
        'Najdi minimum zbytku a porovnej ho s prvním prvkem. Napiš si na to pomocný <code>my_min(X, Y, M)</code> pro dvě čísla.',
        '<code>selectMin([H|T], M) :- selectMin(T, M1), my_min(H, M1, M).</code>',
      ],
      takeaway: 'Porovnání dej do vlastního predikátu. Se dvěma klauzulemi <code>selectMin</code>, které obě volají rekurzi, by výpočet pro delší seznam trval věčnost.',
    },
    {
      id: 'pl-select-sort',
      lesson: 'pl-razeni',
      kind: 'prolog',
      title: 'selectSort',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>del(+L, +E, -R)</code>, který smaže první výskyt <code>E</code>, a s jeho pomocí <code>selectSort(+L, -R)</code>, vzestupné řazení výběrem minima. Predikát <code>selectMin(+L, -M)</code> je daný, pro prázdný seznam selže. Například <code>selectSort([5, 1, 4, 1], R)</code> dá jen <code>R = [1, 1, 4, 5]</code>.',
      given: SELECT_MIN,
      starter: '% del(+L, +E, -R)\n\n% selectSort(+L, -R)\n',
      solution:
        'del([], _, []).\ndel([E|T], E, T).\ndel([H|T], E, [H|R]) :- H \\= E, del(T, E, R).\n\nselectSort([], []).\nselectSort(L, [M|R]) :-\n    selectMin(L, M),\n    del(L, M, L1),\n    selectSort(L1, R).',
      tests: [
        { goal: 'del([5, 1, 4, 1], 1, R)', expect: ['R = [5, 4, 1]'] },
        { goal: 'selectSort([5, 1, 4, 1], R)', expect: ['R = [1, 1, 4, 5]'] },
        { goal: 'selectSort([], R)', expect: ['R = []'] },
        { goal: 'del([1, 2], 9, R)', expect: ['R = [1, 2]'], hidden: true },
        { goal: 'selectSort([9, 8, 7], R)', expect: ['R = [7, 8, 9]'], hidden: true },
      ],
      hints: [
        'Výsledek začíná minimem celého seznamu. Zbytek výsledku je seřazený seznam bez tohoto minima.',
        '<code>del</code> má tři klauzule: prázdný seznam, první prvek je <code>E</code>, první prvek je jiný.',
        'V těle <code>selectSort(L, [M|R])</code> jsou tři cíle: <code>selectMin</code>, <code>del</code> a rekurze.',
      ],
      takeaway: 'Maže se jen první výskyt. Kdyby <code>del</code> smazal všechny, opakované hodnoty by z výsledku zmizely.',
    },
    {
      id: 'pl-split',
      lesson: 'pl-razeni',
      kind: 'prolog',
      title: 'Rozdělení na dvě půlky',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>split(+L, -A, -B)</code>: rozdělí seznam na první a druhou půlku. Při liché délce je delší druhá. Pomocné predikáty si napiš také. Například <code>split([1, 2, 3, 4, 5], A, B)</code> dá <code>A = [1, 2], B = [3, 4, 5]</code>. Prázdný seznam dá dva prázdné.',
      starter: '% split(+L, -A, -B)\n',
      solution: SPLIT,
      tests: [
        { goal: 'split([1, 2, 3, 4, 5], A, B)', expect: ['A = [1, 2], B = [3, 4, 5]'] },
        { goal: 'split([a, b], A, B)', expect: ['A = [a], B = [b]'] },
        { goal: 'split([], A, B)', expect: ['A = [], B = []'] },
        { goal: 'split([7], A, B)', expect: ['A = [], B = [7]'], hidden: true },
        { goal: 'split([1, 2, 3, 4], A, B)', expect: ['A = [1, 2], B = [3, 4]'], hidden: true },
      ],
      hints: [
        'Potřebuješ délku seznamu a její polovinu. Polovinu dá <code>H is N // 2</code>.',
        'Pak odeber <code>H</code> prvků ze začátku do <code>A</code>, co zbude, je <code>B</code>. Napiš si na to <code>split_at(L, H, A, B)</code>.',
        'Základ: <code>split_at(L, 0, [], L).</code> Krok: prvek dej do <code>[H|A]</code> a sniž číslo. Podmínka je <code>N &gt; 0</code>.',
      ],
      takeaway:
        'Když zadání nechce přesné půlky, je kratší rozdávat prvky střídavě: <code>[X, Y|T]</code> dá <code>X</code> do prvního a <code>Y</code> do druhého seznamu. Pro mergeSort to stačí.',
    },
    {
      id: 'pl-merge',
      lesson: 'pl-razeni',
      kind: 'prolog',
      title: 'Slití dvou seřazených seznamů',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>my_merge(+A, +B, -R)</code>: ze dvou vzestupně seřazených seznamů čísel udělá jeden seřazený se všemi prvky. Každý dotaz má jediné řešení. Například <code>my_merge([1, 4], [2, 4, 6], R)</code> dá <code>R = [1, 2, 4, 4, 6]</code>.',
      starter: '% my_merge(+A, +B, -R)\n',
      solution: MERGE,
      tests: [
        { goal: 'my_merge([1, 4], [2, 4, 6], R)', expect: ['R = [1, 2, 4, 4, 6]'] },
        { goal: 'my_merge([], [1, 2], R)', expect: ['R = [1, 2]'] },
        { goal: 'my_merge([3], [], R)', expect: ['R = [3]'] },
        { goal: 'my_merge([], [], R)', expect: ['R = []'], hidden: true },
        { goal: 'my_merge([5, 6], [1], R)', expect: ['R = [1, 5, 6]'], hidden: true },
      ],
      hints: [
        'Dokud mají oba seznamy prvky, porovnáš jen ty první. Menší jde do výsledku.',
        'Čtyři klauzule: první seznam prázdný, druhý prázdný, <code>X =&lt; Y</code>, <code>X &gt; Y</code>.',
        'Seznam, ze kterého jsi nebral, jde do rekurze celý: <code>my_merge([X|A], [Y|B], [X|R]) :- X =&lt; Y, my_merge(A, [Y|B], R).</code>',
      ],
      takeaway: 'V rekurzi zkrať jen jeden seznam. Druhý předej celý jako <code>[Y|B]</code>, jinak jeho první prvek ztratíš.',
    },
    {
      id: 'pl-merge-sort',
      lesson: 'pl-razeni',
      kind: 'prolog',
      title: 'mergeSort',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>mergeSort(+L, -R)</code>: vzestupné řazení slučováním. Predikáty <code>split(+L, -A, -B)</code> a <code>my_merge(+A, +B, -R)</code> jsou dané. Výpočet se nesmí zacyklit ani po středníku. Například <code>mergeSort([3, -1, 2, 3], R)</code> dá jen <code>R = [-1, 2, 3, 3]</code>.',
      given: `${SPLIT}\n\n${MERGE}`,
      starter: '% mergeSort(+L, -R)\n',
      solution:
        'mergeSort([], []).\nmergeSort([X], [X]).\nmergeSort([X, Y|T], R) :-\n    split([X, Y|T], A, B),\n    mergeSort(A, SA),\n    mergeSort(B, SB),\n    my_merge(SA, SB, R).',
      tests: [
        { goal: 'mergeSort([3, -1, 2, 3], R)', expect: ['R = [-1, 2, 3, 3]'] },
        { goal: 'mergeSort([], R)', expect: ['R = []'] },
        { goal: 'mergeSort([8], R)', expect: ['R = [8]'] },
        { goal: 'mergeSort([6, 5, 4, 3, 2, 1, 0], R)', expect: ['R = [0, 1, 2, 3, 4, 5, 6]'], hidden: true },
        { goal: 'mergeSort([2, 1], [2, 1])', expect: 'no', hidden: true },
      ],
      hints: [
        'Základy jsou dva: prázdný seznam a seznam s jedním prvkem. Ty už jsou seřazené.',
        'Poslední klauzuli napiš pro tvar <code>[X, Y|T]</code>, ať se nepoužije na kratší seznamy.',
        'V těle jsou čtyři cíle: <code>split</code>, dvakrát <code>mergeSort</code> a <code>my_merge</code> na oba výsledky.',
      ],
      takeaway: 'Do <code>my_merge</code> posílej seřazené části <code>SA</code> a <code>SB</code>, ne původní <code>A</code> a <code>B</code>.',
    },
    {
      id: 'pl-second-min',
      lesson: 'pl-razeni',
      kind: 'prolog',
      title: 'Druhá nejmenší hodnota',
      level: 2,
      prompt:
        'Napiš <code>secondMin(+L, -M)</code>: <code>M</code> je druhá nejmenší různá hodnota v seznamu. Když tam nejsou aspoň dvě různé hodnoty, dotaz selže. Predikát <code>selectMin(+L, -M)</code> je daný, pro prázdný seznam selže. Například <code>secondMin([4, 9, 3, 3], M)</code> dá <code>M = 4</code>.',
      given: SELECT_MIN,
      starter: '% secondMin(+L, -M)\n',
      solution:
        'del_all([], _, []).\ndel_all([E|T], E, R) :- del_all(T, E, R).\ndel_all([H|T], E, [H|R]) :- H \\= E, del_all(T, E, R).\n\nsecondMin(L, M) :-\n    selectMin(L, M1),\n    del_all(L, M1, L1),\n    selectMin(L1, M).',
      tests: [
        { goal: 'secondMin([4, 9, 3, 3], M)', expect: ['M = 4'] },
        { goal: 'secondMin([2, 1], M)', expect: ['M = 2'] },
        { goal: 'secondMin([7, 7], M)', expect: 'no' },
        { goal: 'secondMin([], M)', expect: 'no', hidden: true },
        { goal: 'secondMin([5, 8, 5, 8, 6], M)', expect: ['M = 6'], hidden: true },
      ],
      hints: [
        'Kdyby v seznamu nejmenší hodnota vůbec nebyla, stačilo by najít minimum. Tak ji odstraň.',
        'Najdi minimum, smaž <b>všechny</b> jeho výskyty a najdi minimum znovu. Mazání si napiš.',
        'Tělo: <code>selectMin(L, M1)</code>, <code>del_all(L, M1, L1)</code>, <code>selectMin(L1, M)</code>.',
      ],
      takeaway: 'Selhání pro jednu hodnotu dostaneš zadarmo, protože <code>selectMin</code> na prázdném seznamu selže. Nic navíc nepiš.',
    },
    {
      id: 'pl-sort-scores',
      lesson: 'pl-razeni',
      kind: 'prolog',
      title: 'Výsledková listina',
      level: 3,
      prompt:
        'Seznam obsahuje struktury <code>s(Jmeno, Body)</code>. Napiš <code>sortScores(+L, -R)</code>, který ho seřadí <b>sestupně</b> podle bodů. Kdo má stejně bodů, zůstane v původním pořadí. Pomocné predikáty si napiš také. Například <code>sortScores([s(iva, 20), s(ota, 50), s(jan, 20)], R)</code> dá jen <code>R = [s(ota, 50), s(iva, 20), s(jan, 20)]</code>.',
      starter: '% sortScores(+L, -R)\n',
      solution:
        'insScore([], S, [S]).\ninsScore([s(N1, P1)|T], s(N, P), [s(N, P), s(N1, P1)|T]) :- P >= P1.\ninsScore([s(N1, P1)|T], s(N, P), [s(N1, P1)|R]) :- P < P1, insScore(T, s(N, P), R).\n\nsortScores([], []).\nsortScores([H|T], R) :- sortScores(T, S), insScore(S, H, R).',
      tests: [
        { goal: 'sortScores([s(iva, 20), s(ota, 50), s(jan, 20)], R)', expect: ['R = [s(ota, 50), s(iva, 20), s(jan, 20)]'] },
        { goal: 'sortScores([], R)', expect: ['R = []'] },
        { goal: 'sortScores([s(a, 1), s(b, 2), s(c, 3)], R)', expect: ['R = [s(c, 3), s(b, 2), s(a, 1)]'] },
        { goal: 'sortScores([s(x, 5), s(y, 5), s(z, 5)], R)', expect: ['R = [s(x, 5), s(y, 5), s(z, 5)]'], hidden: true },
      ],
      hints: [
        'Je to insertSort. Mění se jen porovnání a tvar prvků.',
        'V hlavě vkládání rozeber obě struktury: <code>[s(N1, P1)|T]</code> a <code>s(N, P)</code>. Porovnáváš <code>P</code> a <code>P1</code>.',
        'Sestupně znamená, že nový prvek patří dopředu při <code>P &gt;= P1</code> a dál při <code>P &lt; P1</code>.',
      ],
      takeaway: 'Rovnost patří k vložení dopředu. Prvky se vkládají od konce, takže dřívější prvek přijde na řadu později a dostane se před stejný.',
    },

    // ================================================================== 5
    {
      id: 'pl-bst-insert',
      lesson: 'pl-bst',
      kind: 'prolog',
      title: 'Vložení do stromu',
      level: 1,
      core: true,
      prompt:
        'Napiš <code>bst_insert(+E, +T, -R)</code>: vloží číslo <code>E</code> do vyhledávacího stromu <code>T</code>. Když už tam je, dotaz selže. Například <code>bst_insert(7, bst(4, nil, nil), R)</code> dá <code>R = bst(4, nil, bst(7, nil, nil))</code>.',
      starter: '% bst_insert(+E, +T, -R)\n',
      solution: BST_INSERT,
      tests: [
        { goal: 'bst_insert(7, bst(4, nil, nil), R)', expect: ['R = bst(4, nil, bst(7, nil, nil))'] },
        { goal: 'bst_insert(2, nil, R)', expect: ['R = bst(2, nil, nil)'] },
        { goal: 'bst_insert(4, bst(4, nil, nil), R)', expect: 'no' },
        { goal: 'bst_insert(3, bst(6, bst(2, nil, nil), bst(9, nil, nil)), R)', expect: ['R = bst(6, bst(2, nil, bst(3, nil, nil)), bst(9, nil, nil))'], hidden: true },
        { goal: 'bst_insert(2, bst(6, bst(2, nil, nil), nil), R)', expect: 'no', hidden: true },
      ],
      hints: [
        'Tři případy: prázdný strom, <code>E</code> patří doleva, <code>E</code> patří doprava.',
        'Z prázdného stromu vznikne uzel bez dětí. V ostatních případech opíšeš uzel a jeden podstrom nahradíš novým.',
        'Doleva: <code>bst_insert(E, bst(V, L, R), bst(V, L1, R)) :- E &lt; V, bst_insert(E, L, L1).</code>',
      ],
      takeaway: 'Pro stejnou hodnotu klauzuli nepiš. Žádná podmínka neplatí a dotaz selže, přesně jak chce zadání.',
    },
    {
      id: 'pl-bst-member',
      lesson: 'pl-bst',
      kind: 'prolog',
      title: 'Hledání ve stromu',
      level: 1,
      prompt:
        'Napiš <code>bst_member(+E, +T)</code>, který uspěje, když je číslo <code>E</code> ve vyhledávacím stromu <code>T</code>. Hledej jen v té větvi, kde může být. Například <code>bst_member(2, bst(5, bst(2, nil, nil), nil))</code> dá <code>true</code>. V prázdném stromu nic není.',
      starter: '% bst_member(+E, +T)\n',
      solution:
        'bst_member(E, bst(E, _, _)).\nbst_member(E, bst(V, L, _)) :- E < V, bst_member(E, L).\nbst_member(E, bst(V, _, R)) :- E > V, bst_member(E, R).',
      tests: [
        { goal: 'bst_member(2, bst(5, bst(2, nil, nil), nil))', expect: 'yes' },
        { goal: 'bst_member(7, bst(5, bst(2, nil, nil), nil))', expect: 'no' },
        { goal: 'bst_member(1, nil)', expect: 'no' },
        { goal: 'bst_member(8, bst(5, nil, bst(9, bst(8, nil, nil), nil)))', expect: 'yes', hidden: true },
        { goal: 'bst_member(5, bst(5, nil, nil))', expect: 'yes', hidden: true },
      ],
      hints: [
        'Hodnota je v kořeni, nebo vlevo, nebo vpravo. Podle porovnání s kořenem víš kde.',
        'Kořen poznáš v hlavě: stejná proměnná <code>E</code> v prvním argumentu i uvnitř <code>bst(E, _, _)</code>.',
        'Doleva s podmínkou <code>E &lt; V</code>, doprava s <code>E &gt; V</code>. Pro <code>nil</code> klauzuli nepiš.',
      ],
      takeaway: 'Části uzlu, které klauzule nepoužije, nahraď podtržítkem. Jinak swipl varuje: <code>Singleton variables</code>.',
    },
    {
      id: 'pl-bst-add',
      lesson: 'pl-bst',
      kind: 'prolog',
      title: 'Vložení, které duplicitu ignoruje',
      level: 1,
      prompt:
        'Napiš <code>bst_add(+E, +T, -R)</code>: vloží číslo <code>E</code> do vyhledávacího stromu. Když už tam je, výsledek je stejný strom. Každý dotaz má jediné řešení. Například <code>bst_add(4, bst(4, nil, nil), R)</code> dá <code>R = bst(4, nil, nil)</code>.',
      starter: '% bst_add(+E, +T, -R)\n',
      solution: BST_ADD,
      tests: [
        { goal: 'bst_add(4, bst(4, nil, nil), R)', expect: ['R = bst(4, nil, nil)'] },
        { goal: 'bst_add(1, bst(4, nil, nil), R)', expect: ['R = bst(4, bst(1, nil, nil), nil)'] },
        { goal: 'bst_add(3, nil, R)', expect: ['R = bst(3, nil, nil)'] },
        { goal: 'bst_add(8, bst(4, nil, bst(8, nil, nil)), R)', expect: ['R = bst(4, nil, bst(8, nil, nil))'], hidden: true },
        { goal: 'bst_add(6, bst(4, nil, bst(8, nil, nil)), R)', expect: ['R = bst(4, nil, bst(8, bst(6, nil, nil), nil))'], hidden: true },
      ],
      hints: [
        'Je to vložení z minulé úlohy a jedna klauzule navíc.',
        'Klauzule navíc je fakt. Kořen má hodnotu <code>E</code> a výsledek je tentýž strom.',
        '<code>bst_add(E, bst(E, L, R), bst(E, L, R)).</code>',
      ],
      takeaway: 'Přečti si v zadání, co s duplicitou: selhat, nechat strom, nebo zvýšit počet. Mění se jen tahle jedna klauzule.',
    },
    {
      id: 'pl-bst-inorder',
      lesson: 'pl-bst',
      kind: 'prolog',
      title: 'Inorder průchod',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>bst_inorder(+T, -L)</code>: <code>L</code> jsou hodnoty stromu v pořadí levý podstrom, kořen, pravý podstrom. Pomocné predikáty si napiš také. Například <code>bst_inorder(bst(6, bst(2, nil, nil), bst(9, nil, nil)), L)</code> dá <code>L = [2, 6, 9]</code>. Prázdný strom dá <code>[]</code>.',
      starter: '% bst_inorder(+T, -L)\n',
      solution: `${APPEND}\n\n${BST_INORDER}`,
      tests: [
        { goal: 'bst_inorder(bst(6, bst(2, nil, nil), bst(9, nil, nil)), L)', expect: ['L = [2, 6, 9]'] },
        { goal: 'bst_inorder(nil, L)', expect: ['L = []'] },
        { goal: 'bst_inorder(bst(3, nil, nil), L)', expect: ['L = [3]'], hidden: true },
        { goal: 'bst_inorder(bst(8, bst(5, bst(1, nil, nil), bst(7, nil, nil)), nil), L)', expect: ['L = [1, 5, 7, 8]'], hidden: true },
      ],
      hints: [
        'Zavolej rekurzi na oba podstromy. Dostaneš dva seznamy a zbývá je spojit s kořenem uprostřed.',
        'Na spojení potřebuješ <code>my_append</code>. Kořen dej na začátek pravé části: <code>[V|RR]</code>.',
        'Poslední cíl je <code>my_append(LL, [V|RR], S)</code>.',
      ],
      takeaway: 'Kořen se vejde do jednoho volání <code>my_append</code>, když ho přidáš před pravý seznam.',
    },
    {
      id: 'pl-bst-create',
      lesson: 'pl-bst',
      kind: 'prolog',
      title: 'Strom ze seznamu',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>bst_create(+L, -T)</code>: postaví strom postupným vkládáním prvků seznamu zleva, takže první prvek je v kořeni. Predikát <code>bst_insert(+E, +T, -R)</code> je daný a pro duplicitu selže. Například <code>bst_create([4, 6, 2], T)</code> dá <code>T = bst(4, bst(2, nil, nil), bst(6, nil, nil))</code>. Prázdný seznam dá <code>nil</code>.',
      given: BST_INSERT,
      starter: '% bst_create(+L, -T)\n',
      solution: 'bst_create(L, T) :- bst_create(L, nil, T).\n\nbst_create([], Acc, Acc).\nbst_create([H|T], Acc, R) :-\n    bst_insert(H, Acc, Acc1),\n    bst_create(T, Acc1, R).',
      tests: [
        { goal: 'bst_create([4, 6, 2], T)', expect: ['T = bst(4, bst(2, nil, nil), bst(6, nil, nil))'] },
        { goal: 'bst_create([], T)', expect: ['T = nil'] },
        { goal: 'bst_create([1, 2, 3], T)', expect: ['T = bst(1, nil, bst(2, nil, bst(3, nil, nil)))'] },
        { goal: 'bst_create([2, 1, 2], T)', expect: 'no', hidden: true },
        { goal: 'bst_create([5], T)', expect: ['T = bst(5, nil, nil)'], hidden: true },
      ],
      hints: [
        'Rozdělaný strom si nes v akumulátoru. Na začátku je to <code>nil</code>.',
        'Predikát se třemi argumenty: seznam, akumulátor, výsledek. Na konci seznamu je výsledek roven akumulátoru.',
        'Krok: vlož <code>H</code> do <code>Acc</code>, vyjde <code>Acc1</code>, a s ním pokračuj na <code>T</code>.',
      ],
      takeaway:
        'Zadání může chtít v kořeni poslední prvek. Pak akumulátor nepotřebuješ: nejdřív rekurzí postav strom z <code>T</code> a potom do něj vlož <code>H</code>.',
    },
    {
      id: 'pl-treesort',
      lesson: 'pl-bst',
      kind: 'prolog',
      title: 'Tree sort',
      level: 2,
      core: true,
      prompt:
        'Napiš <code>treesort(+L, -R)</code>: seřadí čísla vzestupně tak, že je vloží do stromu a projde ho. Každá hodnota bude ve výsledku jednou. Predikáty <code>my_append</code>, <code>bst_add(+E, +T, -R)</code>, který duplicitu ignoruje, a <code>bst_inorder(+T, -L)</code> jsou dané. Například <code>treesort([4, 1, 4, 3], R)</code> dá <code>R = [1, 3, 4]</code>.',
      given: `${APPEND}\n\n${BST_ADD}\n\n${BST_INORDER}`,
      starter: '% treesort(+L, -R)\n',
      solution: 'build([], nil).\nbuild([H|T], R) :- build(T, T1), bst_add(H, T1, R).\n\ntreesort(L, R) :- build(L, T), bst_inorder(T, R).',
      tests: [
        { goal: 'treesort([4, 1, 4, 3], R)', expect: ['R = [1, 3, 4]'] },
        { goal: 'treesort([], R)', expect: ['R = []'] },
        { goal: 'treesort([9, 8, 7], R)', expect: ['R = [7, 8, 9]'] },
        { goal: 'treesort([2, 2], R)', expect: ['R = [2]'], hidden: true },
        { goal: 'treesort([2, 1], [2, 1])', expect: 'no', hidden: true },
      ],
      hints: [
        'Jsou to dva kroky: postavit strom ze seznamu a projít ho inorder.',
        'Stavbu stromu si napiš jako vlastní predikát. Na pořadí vkládání tady nezáleží, protože průchod vyjde vždycky seřazený.',
        '<code>build([H|T], R) :- build(T, T1), bst_add(H, T1, R).</code> Prázdný seznam dá <code>nil</code>.',
      ],
      takeaway: 'Poslední úloha u zkoušky jen skládá ty předchozí. Hlavní predikát má jeden řádek.',
    },
    {
      id: 'pl-bst-count-insert',
      lesson: 'pl-bst',
      kind: 'prolog',
      title: 'Vložení do stromu s počty',
      level: 2,
      core: true,
      prompt:
        'Strom s počty je <code>nil</code> nebo <code>bst(V, C, L, R)</code>, kde <code>C</code> je počet výskytů hodnoty <code>V</code>. Napiš <code>bstc_insert(+E, +T, -R)</code>: nové číslo přidá s počtem 1, u existujícího zvýší počet o 1. Například <code>bstc_insert(5, bst(5, 2, nil, nil), R)</code> dá <code>R = bst(5, 3, nil, nil)</code>.',
      starter: '% bstc_insert(+E, +T, -R)\n',
      solution:
        'bstc_insert(E, nil, bst(E, 1, nil, nil)).\nbstc_insert(E, bst(E, C, L, R), bst(E, C1, L, R)) :- C1 is C + 1.\nbstc_insert(E, bst(V, C, L, R), bst(V, C, L1, R)) :- E < V, bstc_insert(E, L, L1).\nbstc_insert(E, bst(V, C, L, R), bst(V, C, L, R1)) :- E > V, bstc_insert(E, R, R1).',
      tests: [
        { goal: 'bstc_insert(5, bst(5, 2, nil, nil), R)', expect: ['R = bst(5, 3, nil, nil)'] },
        { goal: 'bstc_insert(8, nil, R)', expect: ['R = bst(8, 1, nil, nil)'] },
        { goal: 'bstc_insert(3, bst(5, 2, nil, nil), R)', expect: ['R = bst(5, 2, bst(3, 1, nil, nil), nil)'] },
        { goal: 'bstc_insert(9, bst(5, 1, nil, bst(9, 4, nil, nil)), R)', expect: ['R = bst(5, 1, nil, bst(9, 5, nil, nil))'], hidden: true },
        { goal: 'bstc_insert(5, bst(5, 1, nil, nil), bst(5, 1, nil, nil))', expect: 'no', hidden: true },
      ],
      hints: [
        'Stavba je stejná jako u obyčejného vkládání, uzel má jen o jeden argument víc.',
        'Čtyři klauzule: <code>nil</code>, shoda v kořeni, doleva, doprava.',
        'Při shodě: <code>bst(E, C, L, R)</code> se změní na <code>bst(E, C1, L, R)</code>, kde <code>C1 is C + 1</code>.',
      ],
      takeaway: 'Do výsledku nepiš přímo <code>bst(E, C + 1, L, R)</code>. Zůstal by tam nespočítaný výraz <code>2+1</code>.',
    },
    {
      id: 'pl-bst-count-values',
      lesson: 'pl-bst',
      kind: 'prolog',
      title: 'Hodnoty ze stromu s počty',
      level: 3,
      prompt:
        'Strom s počty je <code>nil</code> nebo <code>bst(V, C, L, R)</code>. Napiš <code>bstc_values(+T, -L)</code>: vzestupný seznam všech hodnot, každá je v něm tolikrát, kolik je její počet. Predikát <code>my_append</code> je daný, ostatní si napiš. Například <code>bstc_values(bst(5, 2, bst(1, 1, nil, nil), nil), L)</code> dá <code>L = [1, 5, 5]</code>.',
      given: APPEND,
      starter: '% bstc_values(+T, -L)\n',
      solution:
        'my_repeat(_, 0, []).\nmy_repeat(E, N, [E|R]) :- N > 0, N1 is N - 1, my_repeat(E, N1, R).\n\nbstc_values(nil, []).\nbstc_values(bst(V, C, L, R), S) :-\n    bstc_values(L, LL),\n    bstc_values(R, RR),\n    my_repeat(V, C, Vs),\n    my_append(Vs, RR, S1),\n    my_append(LL, S1, S).',
      tests: [
        { goal: 'bstc_values(bst(5, 2, bst(1, 1, nil, nil), nil), L)', expect: ['L = [1, 5, 5]'] },
        { goal: 'bstc_values(nil, L)', expect: ['L = []'] },
        { goal: 'bstc_values(bst(3, 1, nil, bst(8, 3, nil, nil)), L)', expect: ['L = [3, 8, 8, 8]'] },
        {
          goal: 'bstc_values(bst(4, 2, bst(2, 2, nil, nil), bst(6, 1, nil, nil)), L)',
          expect: ['L = [2, 2, 4, 4, 6]'],
          hidden: true,
        },
      ],
      hints: [
        'Je to inorder, ale místo jednoho kořene dáváš doprostřed několik jeho kopií.',
        'Seznam kopií udělá <code>my_repeat(V, C, Vs)</code>, který už znáš. Napiš ho znovu.',
        'Spojuješ tři seznamy, takže dvakrát <code>my_append</code>: nejdřív kopie s pravou částí, pak levou část s výsledkem.',
      ],
      takeaway: 'Tři seznamy spojíš dvěma voláními <code>my_append</code> a pomocnou proměnnou mezi nimi.',
    },
    {
      id: 'pl-bst-check',
      lesson: 'pl-bst',
      kind: 'prolog',
      title: 'Je to vyhledávací strom?',
      level: 2,
      prompt:
        'Napiš <code>is_bst(+T)</code>, který uspěje, když je strom <code>bst(V, L, R)</code> s čísly opravdu vyhledávací. Žádná hodnota v něm nesmí být dvakrát. Prázdný strom je v pořádku. Predikáty <code>my_append</code> a <code>bst_inorder(+T, -L)</code> jsou dané. Například <code>is_bst(bst(5, bst(7, nil, nil), nil))</code> dá <code>false</code>.',
      given: `${APPEND}\n\n${BST_INORDER}`,
      starter: '% is_bst(+T)\n',
      solution: 'increasing([]).\nincreasing([_]).\nincreasing([X, Y|T]) :- X < Y, increasing([Y|T]).\n\nis_bst(T) :- bst_inorder(T, L), increasing(L).',
      tests: [
        { goal: 'is_bst(bst(5, bst(7, nil, nil), nil))', expect: 'no' },
        { goal: 'is_bst(bst(5, bst(2, nil, bst(4, nil, nil)), bst(8, nil, nil)))', expect: 'yes' },
        { goal: 'is_bst(nil)', expect: 'yes' },
        { goal: 'is_bst(bst(5, bst(3, nil, bst(6, nil, nil)), nil))', expect: 'no', hidden: true },
        { goal: 'is_bst(bst(5, nil, bst(5, nil, nil)))', expect: 'no', hidden: true },
      ],
      hints: [
        'Porovnat uzel jen s jeho dětmi nestačí. Co platí o inorder průchodu vyhledávacího stromu?',
        'Převeď strom na seznam a zkontroluj seznam. Napiš si predikát, který porovnává sousední prvky.',
        'Kvůli duplicitám musí být porovnání ostré: <code>X &lt; Y</code>.',
      ],
      takeaway: 'Vlastnost celého stromu často ověříš snáz na seznamu z inorder průchodu.',
    },

    // ================================================================== mock A
    {
      id: 'pl-a-deal',
      lesson: 'pl-razeni',
      kind: 'prolog',
      mock: 'A',
      points: 4,
      title: 'Rozdání prvků na střídačku',
      level: 2,
      prompt:
        'Napiš <code>deal(+L, -A, -B)</code>: prvky seznamu rozdává střídavě. První, třetí, pátý a tak dál jdou do <code>A</code>, druhý, čtvrtý a další do <code>B</code>. Pořadí zůstává. Například <code>deal([a, b, c, d, e], A, B)</code> dá <code>A = [a, c, e], B = [b, d]</code>. Prázdný seznam dá dva prázdné.',
      starter: '% deal(+L, -A, -B)\n',
      solution: DEAL,
      tests: [
        { goal: 'deal([a, b, c, d, e], A, B)', expect: ['A = [a, c, e], B = [b, d]'] },
        { goal: 'deal([], A, B)', expect: ['A = [], B = []'] },
        { goal: 'deal([1, 2], A, B)', expect: ['A = [1], B = [2]'] },
        { goal: 'deal([x], A, B)', expect: ['A = [x], B = []'], hidden: true },
        { goal: 'deal([1, 2, 3, 4], A, B)', expect: ['A = [1, 3], B = [2, 4]'], hidden: true },
      ],
      hints: [
        'Zpracuj vždy dva prvky najednou.',
        'Tři klauzule: <code>[]</code>, <code>[X]</code> a <code>[X, Y|T]</code>. Délku počítat nemusíš.',
        'Třetí klauzule skládá oba výsledky v hlavě: <code>deal([X, Y|T], [X|A], [Y|B]) :- …</code>',
      ],
      takeaway: 'Na rozdělení seznamu nemusíš znát délku. Klauzule pro jeden prvek řeší lichý počet.',
    },
    {
      id: 'pl-a-merge-u',
      lesson: 'pl-razeni',
      kind: 'prolog',
      mock: 'A',
      points: 7,
      title: 'Slití bez duplicit',
      level: 2,
      prompt:
        'Napiš <code>mergeU(+A, +B, -R)</code>. Vstupem jsou dva seznamy čísel, každý je ostře rostoucí, tedy bez duplicit. <code>R</code> je ostře rostoucí seznam všech hodnot, společné hodnoty jsou v něm jednou. Každý dotaz má jediné řešení. Například <code>mergeU([1, 4, 7], [2, 4, 9], R)</code> dá <code>R = [1, 2, 4, 7, 9]</code>.',
      starter: '% mergeU(+A, +B, -R)\n',
      solution: MERGE_U,
      tests: [
        { goal: 'mergeU([1, 4, 7], [2, 4, 9], R)', expect: ['R = [1, 2, 4, 7, 9]'] },
        { goal: 'mergeU([], [3, 5], R)', expect: ['R = [3, 5]'] },
        { goal: 'mergeU([3, 5], [], R)', expect: ['R = [3, 5]'] },
        { goal: 'mergeU([1, 2], [1, 2], R)', expect: ['R = [1, 2]'], hidden: true },
        { goal: 'mergeU([], [], R)', expect: ['R = []'], hidden: true },
        { goal: 'mergeU([8], [1, 2, 3], R)', expect: ['R = [1, 2, 3, 8]'], hidden: true },
      ],
      hints: [
        'Je to obyčejné slévání dvou seznamů, jen porovnání má tři výsledky místo dvou.',
        'Klauzule: první prázdný, druhý prázdný, <code>X &lt; Y</code>, <code>X &gt; Y</code>, stejné první prvky.',
        'Při shodě dej prvek do výsledku jednou a zkrať oba seznamy: <code>mergeU([X|A], [X|B], [X|R]) :- mergeU(A, B, R).</code>',
      ],
      takeaway: 'Když rovnost řešíš zvlášť, ostatní podmínky musí být ostré. Zapomenuté <code>=&lt;</code> dá druhé řešení s duplicitou.',
    },
    {
      id: 'pl-a-sort-u',
      lesson: 'pl-razeni',
      kind: 'prolog',
      mock: 'A',
      points: 6,
      title: 'Merge sort bez duplicit',
      level: 2,
      prompt:
        'Napiš <code>sortU(+L, -R)</code>: seřadí seznam čísel vzestupně a každou hodnotu nechá jen jednou. Použij algoritmus merge sort a predikáty <code>deal</code> a <code>mergeU</code> z předchozích úloh. Zkopíruj si je sem. Výpočet se nesmí zacyklit ani po středníku. Například <code>sortU([5, 2, 5, 1, 2], R)</code> dá jen <code>R = [1, 2, 5]</code>.',
      starter: '% sem zkopíruj deal a mergeU\n\n% sortU(+L, -R)\n',
      solution: `${DEAL}\n\n${MERGE_U}\n\n${SORT_U}`,
      tests: [
        { goal: 'sortU([5, 2, 5, 1, 2], R)', expect: ['R = [1, 2, 5]'] },
        { goal: 'sortU([], R)', expect: ['R = []'] },
        { goal: 'sortU([4], R)', expect: ['R = [4]'] },
        { goal: 'sortU([3, 3, 3], R)', expect: ['R = [3]'], hidden: true },
        { goal: 'sortU([6, 5, 4, 3, 2, 1], R)', expect: ['R = [1, 2, 3, 4, 5, 6]'], hidden: true },
      ],
      hints: [
        'Kostra je stejná jako u mergeSort. Duplicity zmizí samy při slévání.',
        'Dva základy <code>[]</code> a <code>[X]</code>, rekurze pro <code>[X, Y|T]</code>.',
        'Tělo: <code>deal([X, Y|T], A, B)</code>, dvakrát <code>sortU</code>, nakonec <code>mergeU(SA, SB, R)</code>.',
      ],
      takeaway: 'Výstup rekurze je ostře rostoucí, a to je přesně to, co <code>mergeU</code> na vstupu potřebuje.',
    },
    {
      id: 'pl-a-kth',
      lesson: 'pl-razeni',
      kind: 'prolog',
      mock: 'A',
      points: 5,
      title: 'K-tá nejmenší hodnota',
      level: 2,
      prompt:
        'Napiš <code>kth(+L, +K, -X)</code>: <code>X</code> je <code>K</code>-tá nejmenší různá hodnota v seznamu, počítáno od jedné. Když tolik různých hodnot není, dotaz selže. Predikáty z předchozích úloh si sem zkopíruj, ostatní napiš. Například <code>kth([8, 3, 8, 5], 2, X)</code> dá jen <code>X = 5</code>.',
      starter: '% sem zkopíruj, co potřebuješ z předchozích úloh\n\n% kth(+L, +K, -X)\n',
      solution: `${DEAL}

${MERGE_U}

${SORT_U}

my_nth([X|_], 1, X).
my_nth([_|T], K, X) :- K > 1, K1 is K - 1, my_nth(T, K1, X).

kth(L, K, X) :- sortU(L, S), my_nth(S, K, X).`,
      tests: [
        { goal: 'kth([8, 3, 8, 5], 2, X)', expect: ['X = 5'] },
        { goal: 'kth([8, 3, 8, 5], 1, X)', expect: ['X = 3'] },
        { goal: 'kth([8, 3, 8, 5], 4, X)', expect: 'no' },
        { goal: 'kth([], 1, X)', expect: 'no', hidden: true },
        { goal: 'kth([2, 2, 1, 1, 9], 3, X)', expect: ['X = 9'], hidden: true },
      ],
      hints: [
        'V seřazeném seznamu bez duplicit je hledaná hodnota prostě <code>K</code>-tý prvek.',
        'Napiš si <code>my_nth(L, K, X)</code>: pro 1 vrátí první prvek, jinak zmenší seznam i číslo.',
        'Druhá klauzule <code>my_nth</code> potřebuje <code>K &gt; 1</code>. Hlavní predikát je <code>sortU</code> a za ním <code>my_nth</code>.',
      ],
      takeaway: 'Selhání pro velké <code>K</code> nemusíš řešit. <code>my_nth</code> na prázdném seznamu nemá klauzuli, takže selže samo.',
    },

    // ================================================================== mock B
    {
      id: 'pl-b-cut-at',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      mock: 'B',
      points: 4,
      title: 'Rozříznutí na pozici',
      level: 2,
      prompt:
        'Napiš <code>cut_at(+L, +N, -A, -B)</code>: <code>A</code> je prvních <code>N</code> prvků seznamu a <code>B</code> je zbytek. Číslo <code>N</code> není záporné. Když je seznam kratší, je <code>A</code> celý seznam a <code>B</code> je prázdný. Každý dotaz má jediné řešení. Například <code>cut_at([a, b, c, d], 1, A, B)</code> dá <code>A = [a], B = [b, c, d]</code>.',
      starter: '% cut_at(+L, +N, -A, -B)\n',
      solution: CUT_AT,
      tests: [
        { goal: 'cut_at([a, b, c, d], 1, A, B)', expect: ['A = [a], B = [b, c, d]'] },
        { goal: 'cut_at([1, 2, 3], 0, A, B)', expect: ['A = [], B = [1, 2, 3]'] },
        { goal: 'cut_at([1, 2], 5, A, B)', expect: ['A = [1, 2], B = []'] },
        { goal: 'cut_at([1, 2, 3], 3, A, B)', expect: ['A = [1, 2, 3], B = []'], hidden: true },
        { goal: 'cut_at([], 2, A, B)', expect: ['A = [], B = []'], hidden: true },
      ],
      hints: [
        'Je to <code>take</code> a <code>drop</code> v jednom predikátu.',
        'Tři klauzule: <code>N</code> je 0, seznam došel dřív, jde se dál s <code>N</code> o jedna menším.',
        'Krok: <code>cut_at([H|T], N, [H|A], B)</code> s podmínkou <code>N &gt; 0</code>. Druhý výstup jen předáváš.',
      ],
      takeaway: 'Dva výstupy v jednom průchodu jsou jen dva argumenty. První skládáš v hlavě, druhý posíláš beze změny.',
    },
    {
      id: 'pl-b-rotate-right',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      mock: 'B',
      points: 6,
      title: 'Rotace doprava',
      level: 3,
      prompt:
        'Napiš <code>rotateRight(+L, +N, -R)</code>: posune seznam o <code>N</code> míst doprava, prvky z konce se vracejí na začátek. Číslo <code>N</code> není záporné a může být větší než délka seznamu. Prázdný seznam zůstane prázdný. Predikát <code>cut_at</code> z předchozí úlohy si sem zkopíruj, ostatní napiš. Zbytek po dělení počítá <code>M is A mod B</code>. Například <code>rotateRight([1, 2, 3, 4, 5], 2, R)</code> dá <code>R = [4, 5, 1, 2, 3]</code>.',
      starter: '% sem zkopíruj cut_at\n\n% rotateRight(+L, +N, -R)\n',
      solution: `${CUT_AT}

my_length([], 0).
my_length([_|T], N) :- my_length(T, N1), N is N1 + 1.

${APPEND}

rotateRight([], _, []).
rotateRight([H|T], N, R) :-
    my_length([H|T], Len),
    M is N mod Len,
    K is Len - M,
    cut_at([H|T], K, A, B),
    my_append(B, A, R).`,
      tests: [
        { goal: 'rotateRight([1, 2, 3, 4, 5], 2, R)', expect: ['R = [4, 5, 1, 2, 3]'] },
        { goal: 'rotateRight([a, b, c], 4, R)', expect: ['R = [c, a, b]'] },
        { goal: 'rotateRight([], 3, R)', expect: ['R = []'] },
        { goal: 'rotateRight([a, b, c], 0, R)', expect: ['R = [a, b, c]'], hidden: true },
        { goal: 'rotateRight([a, b, c], 6, R)', expect: ['R = [a, b, c]'], hidden: true },
      ],
      hints: [
        'Posun o celou délku nic nezmění. Proto nejdřív <code>M is N mod Len</code>.',
        'Posledních <code>M</code> prvků jde dopředu. Seznam tedy rozřízni na pozici <code>Len - M</code> a části prohoď.',
        'Prázdný seznam vyřeš zvlášť, jinak bys dělil nulou. Druhou klauzuli piš pro <code>[H|T]</code>, ať se klauzule nepřekrývají.',
      ],
      takeaway: 'Rotace je vždy délka, zbytek po dělení, rozříznutí a spojení v opačném pořadí. Směr mění jen místo řezu.',
    },
    {
      id: 'pl-b-overlap',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      mock: 'B',
      points: 6,
      title: 'Nejdelší překryv dvou seznamů',
      level: 3,
      prompt:
        'Napiš <code>overlap(+A, +B, -O)</code>: <code>O</code> je nejdelší neprázdný seznam, který je koncem <code>A</code> a zároveň začátkem <code>B</code>. Vyjde jen ten nejdelší. Když žádný není, dotaz selže. Pomocné predikáty si napiš také. Například <code>overlap([1, 2, 3, 4], [3, 4, 5], O)</code> dá jen <code>O = [3, 4]</code>.',
      starter: '% overlap(+A, +B, -O)\n',
      solution: `${APPEND}\n\n${OVERLAP}`,
      tests: [
        { goal: 'overlap([1, 2, 3, 4], [3, 4, 5], O)', expect: ['O = [3, 4]'] },
        { goal: 'overlap([1, 2], [3], O)', expect: 'no' },
        { goal: 'overlap([a, a], [a, a, b], O)', expect: ['O = [a, a]'] },
        { goal: 'overlap([], [1], O)', expect: 'no', hidden: true },
        { goal: 'overlap([5, 1, 2, 1], [1, 2, 1, 2], O)', expect: ['O = [1, 2, 1]'], hidden: true },
      ],
      hints: [
        'Je to suffix prvního a prefix druhého seznamu zároveň. Oboje umíš jedním voláním <code>my_append</code>.',
        '<code>my_append(_, O, A)</code> vypisuje konce seznamu <code>A</code> od nejdelšího. První, který projde ostatními podmínkami, je hledaný.',
        'Pak <code>O \\= []</code>, <code>my_append(O, _, B)</code> a na konec řez, aby nevyšly kratší.',
      ],
      takeaway: 'Když generátor dává možnosti od nejlepší, najdeš nejlepší tak, že za podmínky dáš řez.',
    },
    {
      id: 'pl-b-glue',
      lesson: 'pl-seznamy',
      kind: 'prolog',
      mock: 'B',
      points: 6,
      title: 'Slepení přes překryv',
      level: 3,
      prompt:
        'Napiš <code>glue(+A, +B, -R)</code>: spojí seznamy <code>A</code> a <code>B</code> za sebe, ale jejich nejdelší překryv napíše jen jednou. Když se nepřekrývají, prostě je spojí. Každý dotaz má jediné řešení. Predikát <code>overlap</code> z předchozí úlohy si sem zkopíruj i s pomocnými. Například <code>glue([1, 2, 3], [2, 3, 4], R)</code> dá jen <code>R = [1, 2, 3, 4]</code>.',
      starter: '% sem zkopíruj overlap a jeho pomocné predikáty\n\n% glue(+A, +B, -R)\n',
      solution: `${APPEND}

${OVERLAP}

glue(A, B, R) :-
    overlap(A, B, O),
    my_append(O, Rest, B),
    my_append(A, Rest, R).
glue(A, B, R) :-
    \\+ overlap(A, B, _),
    my_append(A, B, R).`,
      tests: [
        { goal: 'glue([1, 2, 3], [2, 3, 4], R)', expect: ['R = [1, 2, 3, 4]'] },
        { goal: 'glue([a], [b, c], R)', expect: ['R = [a, b, c]'] },
        { goal: 'glue([], [1], R)', expect: ['R = [1]'] },
        { goal: 'glue([1, 1], [1, 1], R)', expect: ['R = [1, 1]'], hidden: true },
        { goal: 'glue([1, 2], [2], R)', expect: ['R = [1, 2]'], hidden: true },
      ],
      hints: [
        'Dvě klauzule: překryv existuje a překryv neexistuje.',
        'S překryvem <code>O</code> potřebuješ zbytek seznamu <code>B</code> za ním. Ten dá <code>my_append(O, Rest, B)</code>.',
        'Druhá klauzule začíná <code>\\+ overlap(A, B, _)</code>, jinak by po středníku vyšlo i obyčejné spojení.',
      ],
      takeaway: 'Odříznutí známého začátku je <code>my_append(Zacatek, Zbytek, Cely)</code>. Opačný případ hlídá <code>\\+</code>.',
    },

    // ================================================================== mock C
    {
      id: 'pl-c-ins-pair',
      lesson: 'pl-bst',
      kind: 'prolog',
      mock: 'C',
      points: 4,
      title: 'Vložení dvojice do žebříčku',
      level: 2,
      prompt:
        'Žebříček je seznam struktur <code>p(V, C)</code> seřazený sestupně podle počtu <code>C</code>. Napiš <code>insPair(+L, +P, -R)</code>, který do něj vloží další dvojici na správné místo. Při stejném počtu patří nová dvojice před ty, které už tam jsou. Každý dotaz má jediné řešení. Například <code>insPair([p(7, 5), p(1, 2)], p(4, 3), R)</code> dá <code>R = [p(7, 5), p(4, 3), p(1, 2)]</code>.',
      starter: '% insPair(+L, +P, -R)\n',
      solution: INS_PAIR,
      tests: [
        { goal: 'insPair([p(7, 5), p(1, 2)], p(4, 3), R)', expect: ['R = [p(7, 5), p(4, 3), p(1, 2)]'] },
        { goal: 'insPair([], p(4, 3), R)', expect: ['R = [p(4, 3)]'] },
        { goal: 'insPair([p(7, 5)], p(9, 5), R)', expect: ['R = [p(9, 5), p(7, 5)]'] },
        { goal: 'insPair([p(7, 5), p(1, 2)], p(3, 1), R)', expect: ['R = [p(7, 5), p(1, 2), p(3, 1)]'], hidden: true },
        { goal: 'insPair([p(7, 5)], p(2, 8), R)', expect: ['R = [p(2, 8), p(7, 5)]'], hidden: true },
      ],
      hints: [
        'Je to vkládání do seřazeného seznamu, jen v opačném pořadí a se strukturami.',
        'Obě dvojice rozeber v hlavě: <code>[p(V1, C1)|T]</code> a <code>p(V, C)</code>. Porovnávej počty.',
        'Dopředu při <code>C &gt;= C1</code>, dál při <code>C &lt; C1</code>.',
      ],
      takeaway: 'Věta o stejných hodnotách v zadání rozhoduje, u které podmínky bude rovnítko.',
    },
    {
      id: 'pl-c-bst-put',
      lesson: 'pl-bst',
      kind: 'prolog',
      mock: 'C',
      points: 6,
      title: 'Přidání více kusů do stromu s počty',
      level: 2,
      prompt:
        'Vyhledávací strom s počty je <code>nil</code> nebo <code>bst(V, C, L, R)</code>, kde <code>C</code> je počet výskytů čísla <code>V</code>. Napiš <code>bst_put(+E, +N, +T, -R)</code>: přidá do stromu <code>N</code> výskytů čísla <code>E</code>. Číslo <code>N</code> je kladné. Každý dotaz má jediné řešení. Například <code>bst_put(6, 3, bst(6, 1, nil, nil), R)</code> dá <code>R = bst(6, 4, nil, nil)</code>.',
      starter: '% bst_put(+E, +N, +T, -R)\n',
      solution: BST_PUT,
      tests: [
        { goal: 'bst_put(6, 3, bst(6, 1, nil, nil), R)', expect: ['R = bst(6, 4, nil, nil)'] },
        { goal: 'bst_put(2, 5, nil, R)', expect: ['R = bst(2, 5, nil, nil)'] },
        { goal: 'bst_put(9, 2, bst(6, 1, nil, nil), R)', expect: ['R = bst(6, 1, nil, bst(9, 2, nil, nil))'] },
        { goal: 'bst_put(3, 1, bst(6, 1, bst(3, 7, nil, nil), nil), R)', expect: ['R = bst(6, 1, bst(3, 8, nil, nil), nil)'], hidden: true },
        { goal: 'bst_put(4, 2, bst(6, 1, bst(3, 7, nil, nil), nil), R)', expect: ['R = bst(6, 1, bst(3, 7, nil, bst(4, 2, nil, nil)), nil)'], hidden: true },
      ],
      hints: [
        'Čtyři klauzule: prázdný strom, hodnota v kořeni, doleva, doprava.',
        'V prázdném stromu vznikne uzel rovnou s počtem <code>N</code>. Při shodě se počty sečtou.',
        'Shoda: <code>bst(E, C, L, R)</code> se změní na <code>bst(E, C1, L, R)</code>, kde <code>C1 is C + N</code>. V rekurzi předávej <code>N</code> beze změny.',
      ],
      takeaway: 'Argument navíc, který se nemění, jen předáváš do rekurze. Stavba podle čtyř případů zůstává.',
    },
    {
      id: 'pl-c-bst-pairs',
      lesson: 'pl-bst',
      kind: 'prolog',
      mock: 'C',
      points: 5,
      title: 'Dvojice ze stromu',
      level: 2,
      prompt:
        'Napiš <code>bst_pairs(+T, -L)</code>: ze stromu <code>bst(V, C, L, R)</code> udělá seznam dvojic <code>p(V, C)</code> vzestupně podle hodnoty. Prázdný strom dá prázdný seznam. Pomocné predikáty si napiš také. Například <code>bst_pairs(bst(6, 4, bst(3, 1, nil, nil), nil), L)</code> dá <code>L = [p(3, 1), p(6, 4)]</code>.',
      starter: '% bst_pairs(+T, -L)\n',
      solution: `${APPEND}\n\n${BST_PAIRS}`,
      tests: [
        { goal: 'bst_pairs(bst(6, 4, bst(3, 1, nil, nil), nil), L)', expect: ['L = [p(3, 1), p(6, 4)]'] },
        { goal: 'bst_pairs(nil, L)', expect: ['L = []'] },
        { goal: 'bst_pairs(bst(2, 9, nil, nil), L)', expect: ['L = [p(2, 9)]'], hidden: true },
        {
          goal: 'bst_pairs(bst(5, 1, bst(1, 2, nil, bst(4, 3, nil, nil)), bst(8, 4, nil, nil)), L)',
          expect: ['L = [p(1, 2), p(4, 3), p(5, 1), p(8, 4)]'],
          hidden: true,
        },
      ],
      hints: [
        'Je to inorder průchod. Místo hodnoty dáváš do seznamu strukturu.',
        'Rekurze na oba podstromy dá <code>LL</code> a <code>RR</code>. Mezi ně patří <code>p(V, C)</code>.',
        'Poslední cíl je <code>my_append(LL, [p(V, C)|RR], S)</code>.',
      ],
      takeaway: 'Průchod stromem je pořád stejný. Mění se jen to, co z uzlu dáš do výsledku.',
    },
    {
      id: 'pl-c-ranking',
      lesson: 'pl-bst',
      kind: 'prolog',
      mock: 'C',
      points: 7,
      title: 'Žebříček četností',
      level: 3,
      prompt:
        'Napiš <code>ranking(+L, -R)</code>: spočítá, kolikrát je každé číslo v seznamu, a vrátí dvojice <code>p(V, C)</code> od nejčastějšího. Při stejném počtu jde dřív menší číslo. Počítej přes strom a výsledek seřaď vkládáním. Predikáty <code>insPair</code>, <code>bst_put</code> a <code>bst_pairs</code> z předchozích úloh si sem zkopíruj, ostatní napiš. Například <code>ranking([5, 2, 5, 9, 2, 5], R)</code> dá jen <code>R = [p(5, 3), p(2, 2), p(9, 1)]</code>.',
      starter: '% sem zkopíruj, co potřebuješ z předchozích úloh\n\n% ranking(+L, -R)\n',
      solution: `${APPEND}

${INS_PAIR}

${BST_PUT}

${BST_PAIRS}

build([], nil).
build([H|T], R) :- build(T, T1), bst_put(H, 1, T1, R).

sortPairs([], []).
sortPairs([H|T], R) :- sortPairs(T, S), insPair(S, H, R).

ranking(L, R) :- build(L, T), bst_pairs(T, P), sortPairs(P, R).`,
      tests: [
        { goal: 'ranking([5, 2, 5, 9, 2, 5], R)', expect: ['R = [p(5, 3), p(2, 2), p(9, 1)]'] },
        { goal: 'ranking([], R)', expect: ['R = []'] },
        { goal: 'ranking([7, 3, 5], R)', expect: ['R = [p(3, 1), p(5, 1), p(7, 1)]'] },
        { goal: 'ranking([4, 4], R)', expect: ['R = [p(4, 2)]'], hidden: true },
        { goal: 'ranking([8, 1, 8, 1, 3], R)', expect: ['R = [p(1, 2), p(8, 2), p(3, 1)]'], hidden: true },
      ],
      hints: [
        'Tři kroky: strom ze seznamu, dvojice ze stromu, seřazení dvojic. Na první a třetí si napiš malý predikát.',
        'Strom stavíš vkládáním každého prvku přes <code>bst_put</code> s počtem 1. Řazení je insertSort s <code>insPair</code>.',
        '<code>sortPairs([H|T], R) :- sortPairs(T, S), insPair(S, H, R).</code> Hlavní predikát pak volá <code>build</code>, <code>bst_pairs</code> a <code>sortPairs</code>.',
      ],
      takeaway: 'Velkou úlohu rozděl na kroky a pro každý napiš jeden predikát. Hlavní predikát je jen spojí za sebe.',
    },
  ],
}
