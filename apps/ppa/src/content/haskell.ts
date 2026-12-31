// Haskell part of the BI-PPA drill: five lessons, their tasks and three mock exams.
import type { HaskellTask, Lesson, Pack } from './types'

/** Haskell source; raw, so `\x -> …` needs no double backslash. */
const hs = String.raw

// ---------------------------------------------------------------------------
// Code that some tasks get ready-made (`given`)

const G_LENGTH = hs`length :: List a -> Int
length lst = case lst of
    Nil      -> 0
    Cons h t -> 1 + length t`

const G_TAKE_DROP = hs`take :: Int -> List a -> List a
take n lst = case lst of
    Nil      -> Nil
    Cons h t -> if n <= 0 then Nil else Cons h (take (n - 1) t)

drop :: Int -> List a -> List a
drop n lst = case lst of
    Nil      -> Nil
    Cons h t -> if n <= 0 then lst else drop (n - 1) t`

const G_APPEND = hs`append :: List a -> List a -> List a
append a b = case a of
    Nil      -> b
    Cons h t -> Cons h (append t b)`

const G_REVERSE = hs`reverse :: List a -> List a
reverse lst = case lst of
    Nil      -> Nil
    Cons h t -> append (reverse t) (Cons h Nil)`

const G_PREFIX = hs`prefix :: Eq a => List a -> List a -> Bool
prefix p lst = case (p, lst) of
    (Nil, _)                 -> True
    (_, Nil)                 -> False
    (Cons h1 t1, Cons h2 t2) -> h1 == h2 && prefix t1 t2`

const G_SUFFIX = hs`suffix :: Eq a => List a -> List a -> Bool
suffix s lst = prefix (reverse s) (reverse lst)`

const G_COUNT = hs`count :: Eq a => a -> List a -> Int
count x lst = foldr (\h acc -> if h == x then acc + 1 else acc) 0 lst`

const G_REMOVE_ALL = hs`removeAll :: Eq a => a -> List a -> List a
removeAll x lst = foldr (\h acc -> if h == x then acc else Cons h acc) Nil lst`

const G_SELECT_MIN = hs`selectMin :: Ord a => List a -> a
selectMin lst = case lst of
    Cons h Nil -> h
    Cons h t   ->
        let
            m = selectMin t
        in
            if h < m then h else m`

const G_SPLIT = hs`split :: List a -> (List a, List a)
split lst =
    let
        half = div (length lst) 2
    in
        (take half lst, drop half lst)`

const G_MERGE = hs`merge :: Ord a => List a -> List a -> List a
merge a b = case (a, b) of
    (Nil, _)                 -> b
    (_, Nil)                 -> a
    (Cons h1 t1, Cons h2 t2) ->
        if h1 <= h2
            then Cons h1 (merge t1 b)
            else Cons h2 (merge a t2)`

const G_TREE = hs`data Tree a = Empty | Node a (Tree a) (Tree a)
    deriving (Show)`

const G_BST_INSERT = hs`bstInsert :: Ord a => a -> Tree a -> Tree a
bstInsert x tree = case tree of
    Empty      -> Node x Empty Empty
    Node v l r ->
        if x == v
            then tree
            else if x < v
                then Node v (bstInsert x l) r
                else Node v l (bstInsert x r)`

const G_BST_TO_LIST = hs`bstToList :: Tree a -> List a
bstToList tree = case tree of
    Empty      -> Nil
    Node v l r -> append (bstToList l) (Cons v (bstToList r))`

const given = (...parts: string[]) => parts.join('\n\n')

// ---------------------------------------------------------------------------
// Lessons

const lessons: Lesson[] = [
  {
    id: 'hs-seznamy',
    area: 'haskell',
    title: 'Haskell od nuly: funkce, seznam, rekurze',
    goal: 'Napíšeš funkci, která projde seznam prvek po prvku, a poznáš, co po tobě chce chybová hláška.',
    blocks: [
      { kind: 'h3', title: 'Funkce' },
      {
        kind: 'p',
        html: 'Program v Haskellu je sada funkcí. Nejsou tu cykly, přepisování proměnných ani <code>return</code>. Funkce má řádek s typem a řádek s výrazem, jehož hodnota je výsledek.',
      },
      {
        kind: 'code',
        lang: 'haskell',
        caption: 'Definice a volání',
        code: hs`plus :: Int -> Int -> Int    -- bere dva Inty, poslední typ je výsledek
plus x y = x + y

-- plus 2 3             je 5     argumenty jen s mezerou, bez čárek
-- plus 2 (plus 3 4)    je 9     argument, který je sám výpočet, patří do závorek
-- plus 2 (-1)          je 1     záporné číslo taky
-- plus 2 3 * 10        je 50    volání funkce má přednost před operátorem`,
      },
      {
        kind: 'list',
        ordered: false,
        items: [
          'Typy: <code>Int</code> je číslo, <code>Bool</code> je <code>True</code> nebo <code>False</code>, <code>Char</code> je znak <code>\'x\'</code>, <code>String</code> je text <code>"xyz"</code>. Malé písmeno v typu (<code>a</code>) znamená libovolný typ, <code>List Int</code> je seznam čísel.',
          '<code>Eq a =&gt;</code> na začátku typu říká, že hodnoty typu <code>a</code> jdou porovnat přes <code>==</code>. <code>Ord a =&gt;</code> přidává <code>&lt;</code> a <code>&lt;=</code>.',
          'Porovnání: <code>==</code>, <code>/=</code> (nerovná se), <code>&lt;</code>, <code>&lt;=</code>. Logika: <code>&amp;&amp;</code>, <code>||</code>, <code>not</code>. Dělení celých čísel: <code>div 7 2</code> je 3, zbytek <code>mod 7 2</code> je 1.',
          'V editoru čeká místo řešení slovo <code>undefined</code>. To přepíšeš. Komentář začíná <code>--</code>.',
        ],
      },
      { kind: 'h3', title: 'if a let' },
      {
        kind: 'code',
        lang: 'haskell',
        code: hs`absolute :: Int -> Int
absolute x = if x < 0 then (-x) else x    -- else je povinné

frame :: Int -> Int -> Int
frame a b =
    let
        width  = a + 2    -- pomocné hodnoty, všechny stejně odsazené
        height = b + 2
    in
        width * height    -- výsledek`,
      },
      { kind: 'h3', title: 'Seznam a kostra, ze které píšeš všechno' },
      {
        kind: 'p',
        html: 'Seznam je buď prázdný (<code>Nil</code>), nebo první prvek a zbytek (<code>Cons h t</code>). Čísla 1, 2, 3 jsou <code>Cons 1 (Cons 2 (Cons 3 Nil))</code>, zkráceně pro zkoušení <code>fromList [1,2,3]</code>. Konstrukce <code>case</code> vybere řádek podle toho, který tvar přišel, a pojmenuje jeho části.',
      },
      {
        kind: 'code',
        lang: 'haskell',
        caption: 'Součet prvků',
        code: hs`data List a = Nil | Cons a (List a)    -- je v šabloně, nepíšeš
    deriving (Show)                    -- jen aby šel seznam vypsat

sum :: List Int -> Int
sum lst = case lst of
    Nil      -> 0            -- výsledek pro prázdný seznam
    Cons h t -> h + sum t    -- h je první prvek, t je zbytek seznamu`,
      },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Opiš kostru s oběma řádky <code>Nil</code> a <code>Cons h t</code>.',
          'U <code>Nil</code> napiš, co vyjde pro prázdný seznam.',
          'U <code>Cons h t</code> zavolej tutéž funkci na <code>t</code> a ber to tak, že už vrací správný výsledek. Zbývá k němu přidat <code>h</code>.',
        ],
      },
      {
        kind: 'p',
        html: 'V testech potkáš i <code>fromList "ab"</code>, to je seznam znaků <code>\'a\'</code> a <code>\'b\'</code>, a <code>(Nil :: List Int)</code>, to je prázdný seznam s dopsaným typem.',
      },
      {
        kind: 'table',
        head: ['Co má vyjít', 'Řádek pro Cons h t'],
        rows: [
          ['číslo', '<code>h + f t</code>'],
          ['nový seznam', '<code>Cons (h * 2) (f t)</code>'],
          ['seznam bez prvku h', '<code>f t</code>'],
          ['ano nebo ne', '<code>if h == x then True else f t</code>'],
        ],
      },
      { kind: 'h3', title: 'Dva seznamy najednou' },
      {
        kind: 'code',
        lang: 'haskell',
        caption: 'Podtržítko znamená „cokoli“, řádky se zkouší shora',
        code: hs`equal :: Eq a => List a -> List a -> Bool
equal a b = case (a, b) of
    (Nil, Nil)               -> True
    (Cons h1 t1, Cons h2 t2) -> h1 == h2 && equal t1 t2
    _                        -> False`,
      },
      { kind: 'h3', title: 'Co říká chybová hláška' },
      {
        kind: 'p',
        html: 'U zkoušky překládá GHC: soubor otevřeš přes <code>ghci soubor.hs</code>, po úpravě napíšeš <code>:r</code>. Tady v prohlížeči běží jiný překladač s kratšími hláškami. Řeš vždy první chybu, ostatní z ní často plynou.',
      },
      {
        kind: 'table',
        head: ['GHC', 'V prohlížeči', 'Kde hledat'],
        rows: [
          ['<code>Variable not in scope</code>', '<code>undefined value</code>', 'Překlep v názvu, nebo funkci nemáš napsanou.'],
          ['<code>Couldn\'t match expected type</code>', '<code>Cannot satisfy constraint … ~ …</code>', 'Nesedí typ. Skoro vždy chybí závorky kolem argumentu, nebo každá větev vrací něco jiného.'],
          ['<code>No instance for Num (List Int)</code>', '<code>Cannot satisfy constraint: Num (List Int)</code>', 'Číslo na místě seznamu, třeba <code>Nil -&gt; 0</code> místo <code>Nil -&gt; Nil</code>.'],
          ['<code>No instance for Eq a</code>', '<code>Cannot satisfy constraint: Eq a</code>', 'V typu chybí <code>Eq a =&gt;</code>.'],
          ['<code>parse error</code>', 'jen řádek a sloupec', 'Odsazení, chybějící <code>else</code>, <code>=</code> místo <code>==</code>. Skutečná chyba bývá o řádek výš.'],
          ['<code>Non-exhaustive patterns</code>', 'stejně', 'Za běhu přišel tvar, pro který v <code>case</code> není řádek.'],
        ],
      },
      {
        kind: 'callout',
        type: 'past',
        title: 'Závorky a odsazení',
        html: 'Rekurzivní volání uvnitř <code>Cons</code> musí být v závorkách: <code>Cons h (f t)</code>, ne <code>Cons h f t</code>. Řádky <code>Nil</code> a <code>Cons</code> musí začínat ve stejném sloupci a používej mezery, ne tabulátor. Když si nejsi jistý typem funkce, řádek s <code>::</code> vynech, překladač si typ odvodí.',
      },
    ],
  },
  {
    id: 'hs-fold',
    area: 'haskell',
    title: 'map, filter, foldr, foldl a akumulátor',
    goal: 'Přepíšeš rekurzi na jedno volání foldr nebo foldl a napíšeš verzi s akumulátorem.',
    blocks: [
      { kind: 'h3', title: 'Funkce bez jména' },
      {
        kind: 'p',
        html: 'Zápis <code>\\x -&gt; x * 10</code> je funkce, která pro <code>x</code> vrátí <code>x * 10</code>. Když ji předáváš jako argument, dej ji celou do závorek. Funkce v argumentu má v typu závorky taky, třeba <code>(a -&gt; b)</code>, a voláš ji normálně: <code>f h</code>.',
      },
      {
        kind: 'code',
        lang: 'haskell',
        caption: 'map změní každý prvek, filter nechá jen prvky, pro které vyjde True',
        code: hs`map    (\x -> x * 10) (fromList [1,2,3])    -- prvky 10, 20, 30
filter (\x -> x > 1)  (fromList [1,2,3])    -- prvky 2, 3`,
      },
      { kind: 'h3', title: 'Z rekurze na foldr' },
      {
        kind: 'code',
        lang: 'haskell',
        caption: 'Totéž dvakrát',
        code: hs`sum lst = case lst of
    Nil      -> 0
    Cons h t -> h + sum t

sum lst = foldr (\h acc -> h + acc) 0 lst`,
      },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Druhý argument (start) je to, co stojí u <code>Nil</code>.',
          'První argument je funkce ze řádku <code>Cons</code>. Místo rekurzivního volání <code>sum t</code> v ní píšeš <code>acc</code>.',
          'Třetí argument je seznam. Vlastní rekurzi už nepíšeš.',
        ],
      },
      {
        kind: 'table',
        head: ['', 'foldr', 'foldl'],
        rows: [
          ['funkce bere', '<code>\\h acc -&gt; …</code>', '<code>\\acc h -&gt; …</code>'],
          ['pro 1, 2, 3 počítá', '<code>f 1 (f 2 (f 3 z))</code>', '<code>f (f (f z 1) 2) 3</code>'],
          ['hodí se na', 'počty, nový seznam ve stejném pořadí', 'reverse, postupné vkládání zleva'],
        ],
      },
      {
        kind: 'p',
        html: 'Operátor v závorkách je taky funkce: <code>(+)</code> je totéž co <code>\\x y -&gt; x + y</code>. Součet jde tedy zapsat <code>foldr (+) 0 lst</code>.',
      },
      { kind: 'h3', title: 'Akumulátor a koncová rekurze' },
      {
        kind: 'p',
        html: 'Akumulátor je argument navíc, ve kterém si neseš rozpracovaný výsledek. Rekurzivní volání je pak poslední věc, kterou funkce udělá. Tomu se říká koncová rekurze a překladač ji umí provést jako cyklus, takže neroste zásobník.',
      },
      {
        kind: 'code',
        lang: 'haskell',
        code: hs`sum :: List Int -> Int
sum lst = sumAcc lst 0                  -- jen nastaví začátek

sumAcc :: List Int -> Int -> Int
sumAcc lst acc = case lst of
    Nil      -> acc                     -- hotovo, výsledek je v acc
    Cons h t -> sumAcc t (acc + h)      -- po návratu už se nic nepočítá`,
      },
      { kind: 'h3', title: 'Dvojice' },
      {
        kind: 'p',
        html: 'Dvojice se píše <code>(\'a\', 3)</code> a má typ <code>(Char, Int)</code>. Seznam dvojic je třeba <code>List (a, Int)</code>. V lambdě i v <code>case</code> ji rozebereš rovnou na části: <code>\\(x, n) -&gt; n + 1</code>.',
      },
      {
        kind: 'callout',
        type: 'past',
        title: 'Pořadí argumentů',
        html: '<code>foldr</code> dává funkci nejdřív prvek, <code>foldl</code> nejdřív akumulátor. U čísel prohození projde překladem a jen vyjde špatný výsledek. Pomůcka: v <code>foldl</code> je akumulátor vlevo.',
      },
    ],
  },
  {
    id: 'hs-maybe',
    area: 'haskell',
    title: 'Maybe: výsledek, který nemusí existovat',
    goal: 'Vrátíš Nothing tam, kde výsledek není, a umíš hodnotu z Just vytáhnout a zase zabalit.',
    blocks: [
      {
        kind: 'p',
        html: 'Co má vrátit první prvek prázdného seznamu? Pro takové případy je vestavěný typ <code>Maybe a</code>. Hodnota je buď <code>Nothing</code> (nic), nebo <code>Just x</code> (zabalené <code>x</code>).',
      },
      {
        kind: 'code',
        lang: 'haskell',
        caption: 'Vrátit Maybe a rozebrat Maybe',
        code: hs`data Maybe a = Nothing | Just a      -- vestavěné, nepíšeš

second :: List a -> Maybe a
second lst = case lst of
    Cons _ (Cons b _) -> Just b       -- aspoň dva prvky
    _                 -> Nothing      -- všechno ostatní

addOne :: Maybe Int -> Maybe Int
addOne mx = case mx of
    Nothing -> Nothing
    Just x  -> Just (x + 1)           -- x je vybalené číslo`,
      },
      {
        kind: 'p',
        html: 'Vzory jde do sebe vnořovat: <code>Cons h Nil</code> je seznam s jediným prvkem, <code>Cons (k, v) t</code> je seznam, který začíná dvojicí.',
      },
      { kind: 'h3', title: 'Když rekurze sama vrací Maybe' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Pro prázdný seznam vrať <code>Nothing</code>.',
          'Rekurzivní volání dej do dalšího <code>case</code> a rozliš, jestli ve zbytku něco bylo. Jeho řádky odsaď víc než řádky vnějšího <code>case</code>.',
          'Hotový výsledek vždy zabal do <code>Just</code>.',
        ],
      },
      {
        kind: 'code',
        lang: 'haskell',
        caption: 'Poslední sudé číslo v seznamu',
        code: hs`lastEven :: List Int -> Maybe Int
lastEven lst = case lst of
    Nil      -> Nothing
    Cons h t -> case lastEven t of
        Just x  -> Just x             -- ve zbytku se našlo
        Nothing -> if mod h 2 == 0 then Just h else Nothing`,
      },
      {
        kind: 'callout',
        type: 'past',
        title: 'Maybe Int není Int',
        html: 'S výsledkem typu <code>Maybe Int</code> nejde počítat ani ho porovnat s číslem. Výraz <code>h &lt; safeMin t</code> skončí chybou typu. Nejdřív <code>case</code>, teprve v řádku <code>Just m</code> máš číslo <code>m</code>.',
      },
    ],
  },
  {
    id: 'hs-razeni',
    area: 'haskell',
    title: 'Řazení: insert, select a merge sort',
    goal: 'Napíšeš zpaměti tři řadicí algoritmy i s pomocnými funkcemi.',
    blocks: [
      {
        kind: 'p',
        html: 'Každé řazení má pomocné funkce a krátkou hlavní funkci. U zkoušky bývají pomocné funkce zadané jako samostatné úlohy a poslední úloha je spojí.',
      },
      {
        kind: 'table',
        head: ['Řazení', 'Pomocné funkce', 'Hlavní funkce'],
        rows: [
          ['insert sort', '<code>insert</code>: vloží prvek do seřazeného seznamu', 'seřaď zbytek a vlož do něj první prvek'],
          ['select sort', '<code>selectMin</code>: najde minimum<br><code>del</code>: smaže první výskyt', 'minimum dej dopředu, smaž ho a seřaď zbytek'],
          ['merge sort', '<code>split</code>: rozdělí na dvě části<br><code>merge</code>: slije dva seřazené seznamy', 'rozděl, seřaď obě části, slij'],
        ],
      },
      { kind: 'h3', title: 'Funkce, která vrací dva seznamy' },
      {
        kind: 'p',
        html: 'Výsledkem je dvojice. Na její části se dostaneš přes <code>let</code>, kde vlevo od <code>=</code> stojí dvojice jmen.',
      },
      {
        kind: 'code',
        lang: 'haskell',
        caption: 'Sudá a lichá čísla zvlášť',
        code: hs`evensOdds :: List Int -> (List Int, List Int)
evensOdds lst = case lst of
    Nil      -> (Nil, Nil)
    Cons h t ->
        let
            (e, o) = evensOdds t       -- výsledek pro zbytek
        in
            if mod h 2 == 0
                then (Cons h e, o)
                else (e, Cons h o)`,
      },
      { kind: 'h3', title: 'Seznam podle počtu prvků' },
      {
        kind: 'list',
        ordered: false,
        items: [
          '<code>Nil</code> je prázdný, <code>Cons h Nil</code> má přesně jeden prvek.',
          '<code>Cons a (Cons b t)</code> má aspoň dva. Zbytek od druhého prvku je <code>Cons b t</code>.',
          '<code>_</code> na posledním řádku pokryje všechno, co ještě nesedlo.',
          'Když chceš vrátit celý seznam beze změny, napiš jeho jméno, třeba <code>lst</code>.',
        ],
      },
      {
        kind: 'callout',
        type: 'past',
        title: 'Merge sort, který neskončí',
        html: 'V <code>mergeSort</code> musí být zvlášť řádek pro jednoprvkový seznam. Jeho rozdělením vznikne prázdný a zase jednoprvkový seznam, takže by se funkce volala donekonečna.',
      },
    ],
  },
  {
    id: 'hs-bst',
    area: 'haskell',
    title: 'Binární vyhledávací strom',
    goal: 'Vložíš prvek do stromu, vypíšeš strom seřazeně a složíš z toho tree sort.',
    blocks: [
      {
        kind: 'p',
        html: 'Strom je buď prázdný (<code>Empty</code>), nebo uzel s hodnotou, levým a pravým podstromem (<code>Node v l r</code>). Ve vyhledávacím stromu (BST) jsou vlevo jen menší hodnoty a vpravo jen větší.',
      },
      {
        kind: 'code',
        lang: 'haskell',
        caption: 'Typ, ukázka stromu a kostra funkce',
        code: hs`data Tree a = Empty | Node a (Tree a) (Tree a)

--     5
--    / \
--   3   8
example :: Tree Int
example = Node 5 (Node 3 Empty Empty) (Node 8 Empty Empty)

treeSum :: Tree Int -> Int
treeSum tree = case tree of
    Empty      -> 0
    Node v l r -> v + treeSum l + treeSum r`,
      },
      {
        kind: 'p',
        html: 'Oproti seznamu jsou tu dvě rekurzivní volání. Když ve vyhledávacím stromu něco hledáš nebo vkládáš, stačí jedno, protože porovnáním poznáš stranu. Vzory jdou zase vnořovat, <code>Node v Empty Empty</code> je uzel bez potomků.',
      },
      {
        kind: 'code',
        lang: 'haskell',
        caption: 'Kostra pro hledání a vkládání prvku x',
        code: hs`    Node v l r ->
        if x == v
            then ...          -- prvek je tady
            else if x < v
                then ...      -- pokračuj do l
                else ...      -- pokračuj do r`,
      },
      {
        kind: 'list',
        ordered: true,
        items: [
          '<strong>Vložení:</strong> v prázdném místě vytvoř <code>Node x Empty Empty</code>. Jinak postav uzel znovu a vyměň v něm jen jeden podstrom.',
          '<strong>Výpis seřazeně (inorder):</strong> levý podstrom, hodnota, pravý podstrom, spojené přes <code>append</code>.',
          '<strong>Strom ze seznamu:</strong> <code>foldl</code> začne prázdným stromem a postupně vkládá prvky.',
          '<strong>Tree sort:</strong> strom ze seznamu a výpis seřazeně. Opakované hodnoty se tím ztratí.',
        ],
      },
      {
        kind: 'callout',
        type: 'past',
        title: 'Ztracený zbytek stromu',
        html: 'Hodnoty se nepřepisují, funkce vrací celý nový strom. Při vkládání doleva proto nestačí vrátit <code>bstInsert x l</code>, to je jen podstrom. Správně je <code>Node v (bstInsert x l) r</code>.',
      },
    ],
  },
]

// ---------------------------------------------------------------------------
// Lesson 1: lists and recursion

const seznamy: HaskellTask[] = [
  {
    id: 'hs-bigger',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'bigger: větší ze dvou čísel',
    level: 1,
    prompt: 'Napiš <code>bigger x y</code>, která vrátí větší ze dvou čísel. Když jsou stejná, vrátí kterékoli z nich.<br>Příklad: <code>bigger 3 8</code> vrátí <code>8</code>.',
    starter: hs`bigger :: Int -> Int -> Int
bigger x y = undefined`,
    solution: hs`bigger :: Int -> Int -> Int
bigger x y = if x > y then x else y`,
    tests: [
      { expr: 'bigger 3 8', expect: '8' },
      { expr: 'bigger 8 3', expect: '8' },
      { expr: 'bigger (-2) (-5)', expect: '-2' },
      { expr: 'bigger 4 4', expect: '4', hidden: true },
    ],
    hints: [
      'Potřebuješ jen <code>if</code>, <code>then</code> a <code>else</code>. Celé <code>if</code> je výraz, jeho hodnota je výsledek funkce.',
      'Porovnej <code>x &gt; y</code>. Za <code>then</code> i za <code>else</code> stojí jedno z čísel.',
      '<code>bigger x y = if x &gt; y then x else …</code>',
    ],
    takeaway: '<code>if</code> má v Haskellu vždy <code>else</code> a obě větve vracejí stejný typ. Žádný <code>return</code> se nepíše.',
  },
  {
    id: 'hs-length',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'length: počet prvků',
    level: 1,
    core: true,
    prompt: 'Napiš <code>length lst</code>, která vrátí počet prvků seznamu. Prázdný seznam má délku 0.<br>Příklad: <code>length (fromList [5,6,7])</code> vrátí <code>3</code>.',
    starter: hs`length :: List a -> Int
length lst = undefined`,
    solution: hs`length :: List a -> Int
length lst = case lst of
    Nil      -> 0
    Cons h t -> 1 + length t`,
    tests: [
      { expr: 'length (fromList [5,6,7])', expect: '3' },
      { expr: 'length (Nil :: List Int)', expect: '0' },
      { expr: 'length (fromList [9])', expect: '1' },
      { expr: 'length (fromList "haskell")', expect: '7', hidden: true },
    ],
    hints: [
      'Vezmi kostru se dvěma řádky, <code>Nil</code> a <code>Cons h t</code>. Na hodnotě <code>h</code> tentokrát nezáleží.',
      'Prázdný seznam má délku 0. Neprázdný je o jeden prvek delší než jeho zbytek <code>t</code>.',
      '<code>Cons h t -&gt; 1 + …</code>, místo tří teček zavolej <code>length</code> na zbytek.',
    ],
    takeaway: 'Rekurzivní volání dostane <code>t</code>, ne celé <code>lst</code>. S <code>lst</code> by se funkce volala donekonečna.',
  },
  {
    id: 'hs-sum-positive',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'sumPositive: součet kladných čísel',
    level: 1,
    prompt: 'Napiš <code>sumPositive lst</code>, která sečte jen kladná čísla v seznamu. Záporná čísla přeskočí. Pro prázdný seznam vrátí 0.<br>Příklad: <code>sumPositive (fromList [4,-1,2])</code> vrátí <code>6</code>.',
    starter: hs`sumPositive :: List Int -> Int
sumPositive lst = undefined`,
    solution: hs`sumPositive :: List Int -> Int
sumPositive lst = case lst of
    Nil      -> 0
    Cons h t -> if h > 0 then h + sumPositive t else sumPositive t`,
    tests: [
      { expr: 'sumPositive (fromList [4,-1,2])', expect: '6' },
      { expr: 'sumPositive Nil', expect: '0' },
      { expr: 'sumPositive (fromList [-3,-4])', expect: '0' },
      { expr: 'sumPositive (fromList [0,10,-10,1])', expect: '11', hidden: true },
    ],
    hints: [
      'Je to součet z lekce, jen se u každého prvku rozhodneš, jestli ho přičteš.',
      'Do řádku <code>Cons h t</code> dej <code>if h &gt; 0</code>. V obou větvích pokračuješ se zbytkem <code>t</code>.',
      '<code>Cons h t -&gt; if h &gt; 0 then h + sumPositive t else …</code>',
    ],
    takeaway: 'Přeskočit prvek znamená vrátit jen výsledek pro <code>t</code>.',
  },
  {
    id: 'hs-double',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'double: zdvojnásob každý prvek',
    level: 1,
    prompt: 'Napiš <code>double lst</code>, která vrátí nový seznam, kde je každé číslo dvakrát větší. Prázdný seznam zůstane prázdný.<br>Příklad: <code>double (fromList [1,5])</code> vrátí <code>Cons 2 (Cons 10 Nil)</code>.',
    starter: hs`double :: List Int -> List Int
double lst = undefined`,
    solution: hs`double :: List Int -> List Int
double lst = case lst of
    Nil      -> Nil
    Cons h t -> Cons (2 * h) (double t)`,
    tests: [
      { expr: 'double (fromList [1,5])', expect: 'Cons 2 (Cons 10 Nil)' },
      { expr: 'double Nil', expect: 'Nil' },
      { expr: 'double (fromList [0,3,4])', expect: 'Cons 0 (Cons 6 (Cons 8 Nil))' },
      { expr: 'double (fromList [-7])', expect: 'Cons (-14) Nil', hidden: true },
    ],
    hints: [
      'Výsledek je seznam, takže ho v řádku <code>Cons</code> musíš zase postavit pomocí <code>Cons</code>.',
      'Pro prázdný seznam vrať <code>Nil</code>, ne 0. Jinak je na začátku <code>2 * h</code> a za ním zdvojený zbytek.',
      '<code>Cons h t -&gt; Cons (2 * h) (…)</code>, do druhé závorky patří rekurzivní volání.',
    ],
    takeaway: 'Funkce, která vrací seznam, má u <code>Nil</code> skoro vždy <code>Nil</code> a u <code>Cons</code> staví <code>Cons (něco) (rekurze)</code>.',
  },
  {
    id: 'hs-elem',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'elem: je prvek v seznamu',
    level: 1,
    prompt: 'Napiš <code>elem x lst</code>, která vrátí <code>True</code>, když je <code>x</code> v seznamu, jinak <code>False</code>. Má fungovat pro libovolný typ, který jde porovnat.<br>Příklad: <code>elem 2 (fromList [1,2,3])</code> vrátí <code>True</code>.',
    starter: hs`elem :: Eq a => a -> List a -> Bool
elem x lst = undefined`,
    solution: hs`elem :: Eq a => a -> List a -> Bool
elem x lst = case lst of
    Nil      -> False
    Cons h t -> if h == x then True else elem x t`,
    tests: [
      { expr: 'elem 2 (fromList [1,2,3])', expect: 'True' },
      { expr: 'elem 7 (fromList [1,2,3])', expect: 'False' },
      { expr: "elem 'a' Nil", expect: 'False' },
      { expr: "elem 'c' (fromList \"abc\")", expect: 'True', hidden: true },
    ],
    hints: [
      'Rozebíráš <code>lst</code>. Hodnota <code>x</code> se během celého hledání nemění.',
      'V prázdném seznamu prvek není. Když se <code>h</code> rovná <code>x</code>, máš hotovo, jinak hledej v <code>t</code>.',
      '<code>Cons h t -&gt; if h == x then True else elem x t</code>',
    ],
    takeaway: 'Rekurzivní volání potřebuje všechny argumenty: <code>elem x t</code>, ne <code>elem t</code>. Funkce, která porovnává přes <code>==</code>, potřebuje v typu <code>Eq a =&gt;</code>.',
  },
  {
    id: 'hs-append',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'append: spoj dva seznamy',
    level: 1,
    core: true,
    prompt: 'Napiš <code>append a b</code>, která vrátí prvky seznamu <code>a</code> a za nimi prvky seznamu <code>b</code>. Kterýkoli z nich může být prázdný.<br>Příklad: <code>append (fromList [1,2]) (fromList [3])</code> vrátí <code>Cons 1 (Cons 2 (Cons 3 Nil))</code>.',
    starter: hs`append :: List a -> List a -> List a
append a b = undefined`,
    solution: hs`append :: List a -> List a -> List a
append a b = case a of
    Nil      -> b
    Cons h t -> Cons h (append t b)`,
    tests: [
      { expr: 'append (fromList [1,2]) (fromList [3])', expect: 'Cons 1 (Cons 2 (Cons 3 Nil))' },
      { expr: 'append Nil (fromList [1])', expect: 'Cons 1 Nil' },
      { expr: 'append (Nil :: List Int) Nil', expect: 'Nil' },
      { expr: 'append (fromList "ab") Nil', expect: "Cons 'a' (Cons 'b' Nil)", hidden: true },
      { expr: 'append (fromList [4]) (fromList [5,6])', expect: 'Cons 4 (Cons 5 (Cons 6 Nil))', hidden: true },
    ],
    hints: [
      'Rozebírej jen první seznam. Druhý zůstává celou dobu stejný.',
      'Když je <code>a</code> prázdný, výsledek je rovnou <code>b</code>. Jinak nech <code>h</code> vepředu a zbytek spoj rekurzivně.',
      '<code>Cons h t -&gt; Cons h (append t b)</code>',
    ],
    takeaway: '<code>append</code> se nauč nazpaměť. U zkoušky ho nemáš hotový a potřebuješ ho na <code>reverse</code> i na výpis stromu.',
  },
  {
    id: 'hs-remove',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'remove: smaž první výskyt',
    level: 2,
    core: true,
    prompt: 'Napiš <code>remove x lst</code>, která smaže první výskyt <code>x</code>. Další výskyty nechá. Když tam <code>x</code> není, vrátí seznam beze změny.<br>Příklad: <code>remove 2 (fromList [1,2,3,2])</code> vrátí <code>Cons 1 (Cons 3 (Cons 2 Nil))</code>.',
    starter: hs`remove :: Eq a => a -> List a -> List a
remove x lst = undefined`,
    solution: hs`remove :: Eq a => a -> List a -> List a
remove x lst = case lst of
    Nil      -> Nil
    Cons h t -> if h == x then t else Cons h (remove x t)`,
    tests: [
      { expr: 'remove 2 (fromList [1,2,3,2])', expect: 'Cons 1 (Cons 3 (Cons 2 Nil))' },
      { expr: 'remove 9 (fromList [1,2])', expect: 'Cons 1 (Cons 2 Nil)' },
      { expr: 'remove 1 Nil', expect: 'Nil' },
      { expr: 'remove 5 (fromList [5,5])', expect: 'Cons 5 Nil', hidden: true },
      { expr: "remove 'c' (fromList \"abc\")", expect: "Cons 'a' (Cons 'b' Nil)", hidden: true },
    ],
    hints: [
      'Jakmile prvek najdeš, končíš. Zbytek seznamu už neprocházíš.',
      'Při shodě je výsledek přímo <code>t</code>. Jinak <code>h</code> ponech a maž ve zbytku.',
      '<code>if h == x then t else Cons h (remove x t)</code>',
    ],
    takeaway: 'Rozdíl mezi „první“ a „všechny“ je jediné místo: po shodě vrátíš <code>t</code>, nebo <code>remove x t</code>. Pod názvem <code>del</code> tuhle funkci potkáš v select sortu.',
  },
  {
    id: 'hs-remove-all',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'removeAll: smaž všechny výskyty',
    level: 2,
    prompt: 'Napiš <code>removeAll x lst</code>, která ze seznamu smaže všechny prvky rovné <code>x</code>. Pořadí ostatních zůstane.<br>Příklad: <code>removeAll 2 (fromList [2,1,2,3])</code> vrátí <code>Cons 1 (Cons 3 Nil)</code>.',
    starter: hs`removeAll :: Eq a => a -> List a -> List a
removeAll x lst = undefined`,
    solution: hs`removeAll :: Eq a => a -> List a -> List a
removeAll x lst = case lst of
    Nil      -> Nil
    Cons h t -> if h == x then removeAll x t else Cons h (removeAll x t)`,
    tests: [
      { expr: 'removeAll 2 (fromList [2,1,2,3])', expect: 'Cons 1 (Cons 3 Nil)' },
      { expr: 'removeAll 0 (fromList [4,5])', expect: 'Cons 4 (Cons 5 Nil)' },
      { expr: 'removeAll 1 Nil', expect: 'Nil' },
      { expr: 'removeAll 7 (fromList [7,7,7])', expect: 'Nil', hidden: true },
    ],
    hints: [
      'Je to skoro stejné jako <code>remove</code>, jen po shodě nesmíš skončit.',
      'V obou větvích pokračuješ do <code>t</code>. Liší se jen tím, jestli <code>h</code> zůstane.',
      '<code>if h == x then removeAll x t else Cons h (removeAll x t)</code>',
    ],
    takeaway: 'Vynechat prvek znamená vrátit jen rekurzi bez <code>Cons</code>.',
  },
  {
    id: 'hs-reverse',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'reverse: otoč seznam pomocí append',
    level: 2,
    core: true,
    prompt: 'Napiš <code>reverse lst</code>, která otočí pořadí prvků. Potřebuješ k tomu <code>append</code>, napiš ho znovu.<br>Příklad: <code>reverse (fromList [1,2,3])</code> vrátí <code>Cons 3 (Cons 2 (Cons 1 Nil))</code>.',
    starter: hs`append :: List a -> List a -> List a
append a b = undefined

reverse :: List a -> List a
reverse lst = undefined`,
    solution: hs`append :: List a -> List a -> List a
append a b = case a of
    Nil      -> b
    Cons h t -> Cons h (append t b)

reverse :: List a -> List a
reverse lst = case lst of
    Nil      -> Nil
    Cons h t -> append (reverse t) (Cons h Nil)`,
    tests: [
      { expr: 'reverse (fromList [1,2,3])', expect: 'Cons 3 (Cons 2 (Cons 1 Nil))' },
      { expr: 'append (fromList [1]) (fromList [2])', expect: 'Cons 1 (Cons 2 Nil)' },
      { expr: 'reverse (Nil :: List Int)', expect: 'Nil' },
      { expr: 'reverse (fromList [8])', expect: 'Cons 8 Nil', hidden: true },
      { expr: 'reverse (fromList "ab")', expect: "Cons 'b' (Cons 'a' Nil)", hidden: true },
    ],
    hints: [
      'První prvek má skončit na konci. Zbytek otočí rekurze.',
      'Spoj otočený zbytek a jednoprvkový seznam s <code>h</code>. Funkce <code>append</code> chce dva seznamy, samotné <code>h</code> jí dát nejde.',
      '<code>Cons h t -&gt; append (reverse t) (Cons h Nil)</code>',
    ],
    takeaway: 'Z jednoho prvku uděláš seznam zápisem <code>Cons h Nil</code>. Na konec seznamu ho přidáš přes <code>append</code>.',
  },
  {
    id: 'hs-take-drop',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'take a drop: prvních n prvků a zbytek',
    level: 2,
    prompt: 'Napiš dvě funkce. <code>take n lst</code> vrátí prvních <code>n</code> prvků, <code>drop n lst</code> vrátí seznam bez prvních <code>n</code> prvků. Když je seznam kratší, <code>take</code> vrátí, co je, a <code>drop</code> vrátí <code>Nil</code>. Pro <code>n</code> rovné 0 <code>take</code> nevezme nic a <code>drop</code> nechá vše.<br>Příklad: <code>take 2 (fromList [7,8,9])</code> vrátí <code>Cons 7 (Cons 8 Nil)</code> a <code>drop 2 (fromList [7,8,9])</code> vrátí <code>Cons 9 Nil</code>.',
    starter: hs`take :: Int -> List a -> List a
take n lst = undefined

drop :: Int -> List a -> List a
drop n lst = undefined`,
    solution: G_TAKE_DROP,
    tests: [
      { expr: 'take 2 (fromList [7,8,9])', expect: 'Cons 7 (Cons 8 Nil)' },
      { expr: 'drop 2 (fromList [7,8,9])', expect: 'Cons 9 Nil' },
      { expr: 'take 0 (fromList [1,2])', expect: 'Nil' },
      { expr: 'drop 0 (fromList [1,2])', expect: 'Cons 1 (Cons 2 Nil)' },
      { expr: 'take 5 (fromList [1,2])', expect: 'Cons 1 (Cons 2 Nil)', hidden: true },
      { expr: 'drop 5 (fromList [1,2])', expect: 'Nil', hidden: true },
    ],
    hints: [
      'Rekurze zkracuje dvě věci najednou: seznam na <code>t</code> a počet na <code>n - 1</code>.',
      'Rozebírej seznam a v řádku <code>Cons h t</code> se zeptej <code>if n &lt;= 0</code>. V tu chvíli vrací <code>take</code> prázdný seznam a <code>drop</code> celé <code>lst</code>.',
      'U <code>take</code>: <code>if n &lt;= 0 then Nil else Cons h (take (n - 1) t)</code>. U <code>drop</code> ve větvi <code>else</code> prvek <code>h</code> zahodíš.',
    ],
    takeaway: 'Argument <code>(n - 1)</code> musí být v závorkách. Bez nich překladač čte <code>take n</code> minus <code>1 t</code> a hlásí nesmyslný typ.',
  },
  {
    id: 'hs-range',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'range: čísla od do',
    level: 2,
    prompt: 'Napiš <code>range lo hi</code>, která vrátí seznam celých čísel od <code>lo</code> do <code>hi</code> včetně obou krajů. Když je <code>lo</code> větší než <code>hi</code>, vrátí <code>Nil</code>.<br>Příklad: <code>range 3 5</code> vrátí <code>Cons 3 (Cons 4 (Cons 5 Nil))</code>.',
    starter: hs`range :: Int -> Int -> List Int
range lo hi = undefined`,
    solution: hs`range :: Int -> Int -> List Int
range lo hi = if lo > hi then Nil else Cons lo (range (lo + 1) hi)`,
    tests: [
      { expr: 'range 3 5', expect: 'Cons 3 (Cons 4 (Cons 5 Nil))' },
      { expr: 'range 4 4', expect: 'Cons 4 Nil' },
      { expr: 'range 5 3', expect: 'Nil' },
      { expr: 'range (-1) 1', expect: 'Cons (-1) (Cons 0 (Cons 1 Nil))', hidden: true },
    ],
    hints: [
      'Na vstupu není seznam, takže nemáš co rozebírat přes <code>case</code>. Rozhodni se podle čísel.',
      'Konec je, když <code>lo &gt; hi</code>. Jinak dej <code>lo</code> na začátek a zbytek je rozsah od <code>lo + 1</code>.',
      '<code>if lo &gt; hi then Nil else Cons lo (range (lo + 1) hi)</code>',
    ],
    takeaway: 'Rekurze nemusí jít po seznamu. Potřebuje podmínku konce a volání, které se k ní blíží.',
  },
  {
    id: 'hs-prefix',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'prefix: začíná seznam tímhle?',
    level: 2,
    core: true,
    prompt: 'Napiš <code>prefix p lst</code>, která zjistí, jestli seznam <code>lst</code> začíná prvky seznamu <code>p</code>. Prázdný seznam je začátkem každého seznamu a každý seznam je začátkem sebe sama.<br>Příklad: <code>prefix (fromList [1,2]) (fromList [1,2,3])</code> vrátí <code>True</code>.',
    starter: hs`prefix :: Eq a => List a -> List a -> Bool
prefix p lst = undefined`,
    solution: G_PREFIX,
    tests: [
      { expr: 'prefix (fromList [1,2]) (fromList [1,2,3])', expect: 'True' },
      { expr: 'prefix (fromList [2]) (fromList [1,2,3])', expect: 'False' },
      { expr: 'prefix Nil (fromList [1])', expect: 'True' },
      { expr: 'prefix (fromList [1,2]) (fromList [1])', expect: 'False' },
      { expr: 'prefix (fromList "ab") (fromList "ab")', expect: 'True', hidden: true },
      { expr: 'prefix (Nil :: List Int) Nil', expect: 'True', hidden: true },
    ],
    hints: [
      'Procházíš oba seznamy zároveň, takže rozebírej dvojici: <code>case (p, lst) of</code>.',
      'Tři řádky: došel <code>p</code>, došel <code>lst</code>, oba mají první prvek. Na pořadí prvních dvou záleží.',
      '<code>(Nil, _) -&gt; True</code>, pak <code>(_, Nil) -&gt; False</code>, nakonec <code>(Cons h1 t1, Cons h2 t2) -&gt; h1 == h2 &amp;&amp; prefix t1 t2</code>',
    ],
    takeaway: 'Od porovnání dvou seznamů se to liší jen řádkem <code>(Nil, _) -&gt; True</code>. Stejný tvar se třemi řádky má i <code>merge</code>.',
  },
  {
    id: 'hs-suffix',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'suffix: končí seznam tímhle?',
    level: 2,
    given: given(G_APPEND, G_REVERSE, G_PREFIX),
    prompt: 'Napiš <code>suffix s lst</code>, která zjistí, jestli seznam <code>lst</code> končí prvky seznamu <code>s</code>. Prázdný seznam je koncem každého seznamu. Funkce <code>append</code>, <code>reverse</code> a <code>prefix</code> máš hotové.<br>Příklad: <code>suffix (fromList [2,3]) (fromList [1,2,3])</code> vrátí <code>True</code>.',
    starter: hs`suffix :: Eq a => List a -> List a -> Bool
suffix s lst = undefined`,
    solution: G_SUFFIX,
    tests: [
      { expr: 'suffix (fromList [2,3]) (fromList [1,2,3])', expect: 'True' },
      { expr: 'suffix (fromList [1,2]) (fromList [1,2,3])', expect: 'False' },
      { expr: 'suffix Nil (fromList [1])', expect: 'True' },
      { expr: 'suffix (fromList [0,1]) (fromList [1])', expect: 'False', hidden: true },
      { expr: 'suffix (fromList "na") (fromList "banana")', expect: 'True', hidden: true },
    ],
    hints: [
      'Konec seznamu je začátek otočeného seznamu.',
      'Stačí jeden řádek bez <code>case</code>. Otoč oba seznamy a zeptej se na <code>prefix</code>.',
      '<code>suffix s lst = prefix (reverse s) (…)</code>',
    ],
    takeaway: 'Než začneš psát rekurzi, podívej se, jestli úloha nejde složit z funkcí, které už máš.',
  },
  {
    id: 'hs-border',
    lesson: 'hs-seznamy',
    kind: 'haskell',
    title: 'border: začátek i konec zároveň',
    level: 3,
    given: given(G_APPEND, G_REVERSE, G_PREFIX, G_SUFFIX, G_LENGTH),
    prompt: 'Napiš <code>border b lst</code>, která vrátí <code>True</code>, když je <code>b</code> zároveň začátkem i koncem seznamu <code>lst</code>, není prázdný a je kratší než <code>lst</code>. Funkce <code>prefix</code>, <code>suffix</code> a <code>length</code> máš hotové.<br>Příklad: <code>border (fromList [1,2]) (fromList [1,2,5,1,2])</code> vrátí <code>True</code>.',
    starter: hs`border :: Eq a => List a -> List a -> Bool
border b lst = undefined`,
    solution: hs`border :: Eq a => List a -> List a -> Bool
border b lst =
    prefix b lst && suffix b lst && length b > 0 && length b < length lst`,
    tests: [
      { expr: 'border (fromList [1,2]) (fromList [1,2,5,1,2])', expect: 'True' },
      { expr: 'border (fromList [1]) (fromList [1,2])', expect: 'False' },
      { expr: 'border Nil (fromList [1,2])', expect: 'False' },
      { expr: 'border (fromList [3,4]) (fromList [3,4])', expect: 'False' },
      { expr: 'border (fromList "aba") (fromList "ababa")', expect: 'True', hidden: true },
      { expr: 'border (Nil :: List Int) Nil', expect: 'False', hidden: true },
    ],
    hints: [
      'Zadání je seznam čtyř podmínek, které mají platit současně.',
      'Podmínky spoj přes <code>&amp;&amp;</code>. Že je <code>b</code> neprázdný a kratší, poznáš přes <code>length</code>.',
      '<code>prefix b lst &amp;&amp; suffix b lst &amp;&amp; length b &gt; 0 &amp;&amp; …</code>',
    ],
    takeaway: 'Vedlejší podmínky ze zadání si odškrtávej jednu po druhé. Prázdný a stejně dlouhý seznam by jinak prošly. Rovnost seznamů přes <code>==</code> tu nejde, protože náš <code>List</code> ji nemá definovanou.',
  },
]

// ---------------------------------------------------------------------------
// Lesson 2: higher-order functions, folds, accumulator

const fold: HaskellTask[] = [
  {
    id: 'hs-map-filter',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'map a filter vlastnoručně',
    level: 1,
    core: true,
    omit: ['map', 'filter'],
    prompt: 'Napiš <code>map f lst</code>, která na každý prvek použije funkci <code>f</code>, a <code>filter p lst</code>, která nechá jen prvky, pro které <code>p</code> vrátí <code>True</code>. V šabloně teď nejsou.<br>Příklad: <code>map (\\x -&gt; x + 1) (fromList [1,2])</code> vrátí <code>Cons 2 (Cons 3 Nil)</code> a <code>filter (\\x -&gt; x &gt; 1) (fromList [1,2])</code> vrátí <code>Cons 2 Nil</code>.',
    starter: hs`map :: (a -> b) -> List a -> List b
map f lst = undefined

filter :: (a -> Bool) -> List a -> List a
filter p lst = undefined`,
    solution: hs`map :: (a -> b) -> List a -> List b
map f lst = case lst of
    Nil      -> Nil
    Cons h t -> Cons (f h) (map f t)

filter :: (a -> Bool) -> List a -> List a
filter p lst = case lst of
    Nil      -> Nil
    Cons h t -> if p h then Cons h (filter p t) else filter p t`,
    tests: [
      { expr: 'map (\\x -> x + 1) (fromList [1,2])', expect: 'Cons 2 (Cons 3 Nil)' },
      { expr: 'filter (\\x -> x > 1) (fromList [1,2])', expect: 'Cons 2 Nil' },
      { expr: 'map (\\x -> x > 0) (fromList [3,-3])', expect: 'Cons True (Cons False Nil)' },
      { expr: 'filter (\\x -> x > 5) (fromList [1,2])', expect: 'Nil' },
      { expr: 'map (\\x -> x * 2) (Nil :: List Int)', expect: 'Nil', hidden: true },
      { expr: "filter (\\c -> c /= 'a') (fromList \"banan\")", expect: "Cons 'b' (Cons 'n' (Cons 'n' Nil))", hidden: true },
    ],
    hints: [
      'Obě funkce mají stejnou kostru jako <code>double</code> a <code>removeAll</code>. Místo pevného výpočtu zavoláš funkci z argumentu.',
      'V <code>map</code> je na začátku <code>f h</code>. Ve <code>filter</code> rozhoduje <code>if p h</code>, protože <code>p h</code> už je <code>True</code> nebo <code>False</code>.',
      '<code>Cons h t -&gt; Cons (f h) (map f t)</code> a <code>Cons h t -&gt; if p h then Cons h (filter p t) else …</code>',
    ],
    takeaway: 'Funkci z argumentu posílej i do rekurze: <code>map f t</code>. Psát <code>if p h == True</code> je zbytečné, stačí <code>if p h</code>.',
  },
  {
    id: 'hs-even-squares',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'evenSquares: map a filter dohromady',
    level: 1,
    prompt: 'Napiš <code>evenSquares lst</code>, která ze seznamu vybere sudá čísla a vrátí jejich druhé mocniny. Použij <code>map</code> a <code>filter</code>, bez vlastní rekurze.<br>Příklad: <code>evenSquares (fromList [1,2,3,4])</code> vrátí <code>Cons 4 (Cons 16 Nil)</code>.',
    starter: hs`evenSquares :: List Int -> List Int
evenSquares lst = undefined`,
    solution: hs`evenSquares :: List Int -> List Int
evenSquares lst = map (\x -> x * x) (filter (\x -> mod x 2 == 0) lst)`,
    tests: [
      { expr: 'evenSquares (fromList [1,2,3,4])', expect: 'Cons 4 (Cons 16 Nil)' },
      { expr: 'evenSquares (fromList [1,3])', expect: 'Nil' },
      { expr: 'evenSquares Nil', expect: 'Nil' },
      { expr: 'evenSquares (fromList [-6,0,5])', expect: 'Cons 36 (Cons 0 Nil)', hidden: true },
    ],
    hints: [
      'Nejdřív vyber, potom počítej. Výsledek <code>filter</code> je vstup pro <code>map</code>.',
      'Sudé číslo poznáš podle <code>mod x 2 == 0</code>. Celé volání <code>filter</code> patří do závorek.',
      '<code>map (\\x -&gt; x * x) (filter (\\x -&gt; …) lst)</code>',
    ],
    takeaway: 'Složené volání se čte zevnitř ven. Každá lambda i každé vnitřní volání má svoje závorky.',
  },
  {
    id: 'hs-foldr',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'foldr a součet pomocí foldr',
    level: 2,
    core: true,
    omit: ['foldr'],
    prompt: 'Napiš <code>foldr f z lst</code>, která složí seznam zprava. Funkce <code>f</code> dostane prvek a výsledek pro zbytek seznamu, pro prázdný seznam je výsledek <code>z</code>. Potom napiš <code>sum lst</code> jako jediné volání <code>foldr</code>.<br>Příklad: <code>foldr (\\h acc -&gt; h - acc) 0 (fromList [10,4,1])</code> počítá 10 - (4 - (1 - 0)) a vrátí <code>7</code>.',
    starter: hs`foldr :: (a -> b -> b) -> b -> List a -> b
foldr f z lst = undefined

sum :: List Int -> Int
sum lst = undefined`,
    solution: hs`foldr :: (a -> b -> b) -> b -> List a -> b
foldr f z lst = case lst of
    Nil      -> z
    Cons h t -> f h (foldr f z t)

sum :: List Int -> Int
sum lst = foldr (\h acc -> h + acc) 0 lst`,
    tests: [
      { expr: 'foldr (\\h acc -> h - acc) 0 (fromList [10,4,1])', expect: '7' },
      { expr: 'sum (fromList [1,2,3])', expect: '6' },
      { expr: 'foldr (\\h acc -> h + acc) 5 Nil', expect: '5' },
      { expr: 'sum Nil', expect: '0' },
      { expr: 'foldr (\\h acc -> Cons (h + 1) acc) Nil (fromList [1,2])', expect: 'Cons 2 (Cons 3 Nil)', hidden: true },
    ],
    hints: [
      'Vzpomeň si na kostru <code>sum</code>. Místo 0 teď vracíš <code>z</code> a místo sčítání voláš <code>f</code>.',
      'V řádku <code>Cons h t</code> má <code>f</code> dva argumenty: <code>h</code> a výsledek <code>foldr</code> pro <code>t</code>.',
      '<code>Cons h t -&gt; f h (foldr f z t)</code> a <code>sum lst = foldr (\\h acc -&gt; …) 0 lst</code>',
    ],
    takeaway: 'Dva řádky, které musíš umět zpaměti: <code>Nil -&gt; z</code> a <code>Cons h t -&gt; f h (foldr f z t)</code>.',
  },
  {
    id: 'hs-foldl',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'foldl a číslo z číslic',
    level: 2,
    omit: ['foldl'],
    prompt: 'Napiš <code>foldl f z lst</code>, která složí seznam zleva. Funkce <code>f</code> dostane nejdřív akumulátor, potom prvek. Pro prázdný seznam je výsledek <code>z</code>. Potom pomocí <code>foldl</code> napiš <code>toNumber lst</code>, která ze seznamu číslic složí číslo. Prázdný seznam dá 0.<br>Příklad: <code>toNumber (fromList [4,0,7])</code> vrátí <code>407</code>.',
    starter: hs`foldl :: (b -> a -> b) -> b -> List a -> b
foldl f z lst = undefined

toNumber :: List Int -> Int
toNumber lst = undefined`,
    solution: hs`foldl :: (b -> a -> b) -> b -> List a -> b
foldl f z lst = case lst of
    Nil      -> z
    Cons h t -> foldl f (f z h) t

toNumber :: List Int -> Int
toNumber lst = foldl (\acc h -> acc * 10 + h) 0 lst`,
    tests: [
      { expr: 'toNumber (fromList [4,0,7])', expect: '407' },
      { expr: 'foldl (\\acc h -> acc - h) 10 (fromList [1,2])', expect: '7' },
      { expr: 'foldl (\\acc h -> acc - h) 3 Nil', expect: '3' },
      { expr: 'toNumber Nil', expect: '0' },
      { expr: 'toNumber (fromList [0,5])', expect: '5', hidden: true },
      { expr: 'foldl (\\acc h -> Cons h acc) Nil (fromList [1,2])', expect: 'Cons 2 (Cons 1 Nil)', hidden: true },
    ],
    hints: [
      'V <code>foldl</code> se nejdřív spočítá nový akumulátor z <code>z</code> a prvního prvku a s ním se pokračuje do zbytku.',
      'V řádku <code>Cons</code> voláš rovnou <code>foldl</code> na <code>t</code>, jen místo <code>z</code> předáš <code>f z h</code>. V <code>toNumber</code> každá nová číslice posune předchozí číslo o řád.',
      '<code>Cons h t -&gt; foldl f (f z h) t</code> a lambda <code>\\acc h -&gt; acc * 10 + h</code>',
    ],
    takeaway: '<code>foldl</code> je koncová rekurze, volání <code>foldl</code> je v řádku <code>Cons</code> úplně vnější. U <code>foldr</code> je vnější <code>f</code>.',
  },
  {
    id: 'hs-count',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'count: počet výskytů přes foldr',
    level: 2,
    core: true,
    prompt: 'Napiš <code>count x lst</code>, která spočítá, kolikrát je <code>x</code> v seznamu. Má to být jediné volání <code>foldr</code>, bez vlastní rekurze. Prvky mohou být libovolného typu, který jde porovnat.<br>Příklad: <code>count 1 (fromList [1,2,1])</code> vrátí <code>2</code>.',
    starter: hs`count :: Eq a => a -> List a -> Int
count x lst = undefined`,
    solution: G_COUNT,
    tests: [
      { expr: 'count 1 (fromList [1,2,1])', expect: '2' },
      { expr: 'count 5 (fromList [1,2,1])', expect: '0' },
      { expr: "count 'a' Nil", expect: '0' },
      { expr: "count 'a' (fromList \"banana\")", expect: '3', hidden: true },
    ],
    hints: [
      'Začni od hodnoty pro prázdný seznam, to je start pro <code>foldr</code>.',
      'Lambda dostane prvek <code>h</code> a počet <code>acc</code> ze zbytku. Podle shody vrátí <code>acc + 1</code>, nebo samotné <code>acc</code>.',
      '<code>foldr (\\h acc -&gt; if h == x then acc + 1 else …) 0 lst</code>',
    ],
    takeaway: 'Lambda vidí i <code>x</code> z argumentů funkce, nemusíš jí ho předávat. Obě větve <code>if</code> vracejí nový akumulátor.',
  },
  {
    id: 'hs-remove-all-fold',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'removeAll jako jeden foldr',
    level: 2,
    core: true,
    prompt: 'Napiš <code>removeAll x lst</code>, která smaže všechny výskyty <code>x</code>. Tentokrát jako jediné volání <code>foldr</code>. Pořadí ostatních prvků se nezmění.<br>Příklad: <code>removeAll 1 (fromList [1,2,1,3])</code> vrátí <code>Cons 2 (Cons 3 Nil)</code>.',
    starter: hs`removeAll :: Eq a => a -> List a -> List a
removeAll x lst = undefined`,
    solution: G_REMOVE_ALL,
    tests: [
      { expr: 'removeAll 1 (fromList [1,2,1,3])', expect: 'Cons 2 (Cons 3 Nil)' },
      { expr: 'removeAll 4 (fromList [1,2])', expect: 'Cons 1 (Cons 2 Nil)' },
      { expr: 'removeAll 4 Nil', expect: 'Nil' },
      { expr: "removeAll 'a' (fromList \"aa\")", expect: 'Nil', hidden: true },
    ],
    hints: [
      'Výsledek je seznam, takže start je prázdný seznam.',
      'V <code>acc</code> je už hotový zbytek bez <code>x</code>. Buď ho vrátíš beze změny, nebo před něj přidáš <code>h</code>.',
      '<code>foldr (\\h acc -&gt; if h == x then acc else Cons h acc) Nil lst</code>',
    ],
    takeaway: 'Stavba seznamu ve <code>foldr</code>: start <code>Nil</code> a <code>Cons h acc</code>. S <code>foldl</code> by vyšel seznam pozpátku.',
  },
  {
    id: 'hs-every',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'every: platí podmínka pro všechny?',
    level: 2,
    prompt: 'Napiš <code>every p lst</code>, která vrátí <code>True</code>, když <code>p</code> platí pro všechny prvky. Použij <code>foldr</code>. Pro prázdný seznam vrátí <code>True</code>.<br>Příklad: <code>every (\\x -&gt; x &gt; 0) (fromList [1,-2])</code> vrátí <code>False</code>.',
    starter: hs`every :: (a -> Bool) -> List a -> Bool
every p lst = undefined`,
    solution: hs`every :: (a -> Bool) -> List a -> Bool
every p lst = foldr (\h acc -> p h && acc) True lst`,
    tests: [
      { expr: 'every (\\x -> x > 0) (fromList [1,-2])', expect: 'False' },
      { expr: 'every (\\x -> x > 0) (fromList [1,2])', expect: 'True' },
      { expr: 'every (\\x -> x > 0) (Nil :: List Int)', expect: 'True' },
      { expr: 'every (\\x -> mod x 2 == 0) (fromList [3,2,4])', expect: 'False', hidden: true },
    ],
    hints: [
      'Akumulátor je tentokrát <code>Bool</code>: platí podmínka pro celý zbytek seznamu?',
      'Start je to, co má vyjít pro prázdný seznam. V lambdě musí platit podmínka pro <code>h</code> a zároveň pro zbytek.',
      '<code>foldr (\\h acc -&gt; p h &amp;&amp; acc) … lst</code>',
    ],
    takeaway: 'Pro „všechny“ je start <code>True</code> a spojka <code>&amp;&amp;</code>. Pro „aspoň jeden“ je start <code>False</code> a spojka <code>||</code>.',
  },
  {
    id: 'hs-append-fold',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'append jako jeden foldr',
    level: 2,
    prompt: 'Napiš <code>append a b</code>, která spojí dva seznamy za sebe, jako jediné volání <code>foldr</code>.<br>Příklad: <code>append (fromList [1,2]) (fromList [3])</code> vrátí <code>Cons 1 (Cons 2 (Cons 3 Nil))</code>.',
    starter: hs`append :: List a -> List a -> List a
append a b = undefined`,
    solution: hs`append :: List a -> List a -> List a
append a b = foldr (\h acc -> Cons h acc) b a`,
    tests: [
      { expr: 'append (fromList [1,2]) (fromList [3])', expect: 'Cons 1 (Cons 2 (Cons 3 Nil))' },
      { expr: 'append Nil (fromList [1])', expect: 'Cons 1 Nil' },
      { expr: 'append (fromList [1]) Nil', expect: 'Cons 1 Nil' },
      { expr: 'append (fromList "ab") (fromList "cd")', expect: "Cons 'a' (Cons 'b' (Cons 'c' (Cons 'd' Nil)))", hidden: true },
    ],
    hints: [
      'Podívej se na rekurzivní verzi: co vrací řádek <code>Nil</code>? To je start.',
      'Procházíš seznam <code>a</code> a jeho prvky postupně lepíš před <code>b</code>.',
      '<code>foldr (\\h acc -&gt; Cons h acc) …</code>, dál patří start a procházený seznam.',
    ],
    takeaway: 'Start nemusí být <code>Nil</code>. Protože <code>\\h acc -&gt; Cons h acc</code> dělá totéž co <code>Cons</code>, jde psát i <code>foldr Cons b a</code>.',
  },
  {
    id: 'hs-reverse-fold',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'reverse jako jeden foldl',
    level: 2,
    prompt: 'Napiš <code>reverse lst</code>, která otočí seznam, jako jediné volání <code>foldl</code>. Funkci <code>append</code> nepotřebuješ.<br>Příklad: <code>reverse (fromList [1,2,3])</code> vrátí <code>Cons 3 (Cons 2 (Cons 1 Nil))</code>.',
    starter: hs`reverse :: List a -> List a
reverse lst = undefined`,
    solution: hs`reverse :: List a -> List a
reverse lst = foldl (\acc h -> Cons h acc) Nil lst`,
    tests: [
      { expr: 'reverse (fromList [1,2,3])', expect: 'Cons 3 (Cons 2 (Cons 1 Nil))' },
      { expr: 'reverse (Nil :: List Int)', expect: 'Nil' },
      { expr: 'reverse (fromList [5])', expect: 'Cons 5 Nil' },
      { expr: 'reverse (fromList "abc")', expect: "Cons 'c' (Cons 'b' (Cons 'a' Nil))", hidden: true },
    ],
    hints: [
      'Ber prvky zleva a každý polož na začátek toho, co už máš. První prvek tak skončí vzadu.',
      'Start je prázdný seznam. Pozor, u <code>foldl</code> je v lambdě první akumulátor.',
      '<code>foldl (\\acc h -&gt; Cons h acc) Nil lst</code>',
    ],
    takeaway: 'Stejná stavba <code>Cons h acc</code> ve <code>foldr</code> seznam zkopíruje a ve <code>foldl</code> ho otočí.',
  },
  {
    id: 'hs-fact-acc',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'fact: faktoriál s akumulátorem',
    level: 2,
    core: true,
    prompt: 'Napiš faktoriál pomocí koncové rekurze. <code>factAcc n acc</code> vrátí <code>acc</code> vynásobené čísly od 1 do <code>n</code>. <code>fact n</code> ji jen zavolá se správným začátkem. Faktoriál nuly je 1.<br>Příklad: <code>fact 4</code> vrátí <code>24</code>.',
    starter: hs`fact :: Int -> Int
fact n = undefined

factAcc :: Int -> Int -> Int
factAcc n acc = undefined`,
    solution: hs`fact :: Int -> Int
fact n = factAcc n 1

factAcc :: Int -> Int -> Int
factAcc n acc = if n == 0 then acc else factAcc (n - 1) (acc * n)`,
    tests: [
      { expr: 'fact 4', expect: '24' },
      { expr: 'fact 0', expect: '1' },
      { expr: 'factAcc 3 10', expect: '60' },
      { expr: 'fact 1', expect: '1', hidden: true },
      { expr: 'fact 10', expect: '3628800', hidden: true },
    ],
    hints: [
      'Násobení proběhne ještě před rekurzivním voláním, uvnitř argumentu.',
      'Konec je pro <code>n == 0</code>, výsledek už leží v <code>acc</code>. Akumulátor začíná jedničkou, protože se násobí.',
      '<code>if n == 0 then acc else factAcc (n - 1) (acc * n)</code>',
    ],
    takeaway: 'Koncová rekurze: za rekurzivním voláním už nic nezbývá. Výraz <code>n * fact (n - 1)</code> koncový není, protože se po návratu ještě násobí.',
  },
  {
    id: 'hs-reverse-acc',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'reverse s akumulátorem',
    level: 2,
    prompt: 'Napiš <code>reverse lst</code> koncovou rekurzí, bez foldů a bez <code>append</code>. Pomocná <code>reverseAcc lst acc</code> přesune prvky z <code>lst</code> jeden po druhém na začátek <code>acc</code>.<br>Příklad: <code>reverseAcc (fromList [1,2]) (fromList [9])</code> vrátí <code>Cons 2 (Cons 1 (Cons 9 Nil))</code>.',
    starter: hs`reverse :: List a -> List a
reverse lst = undefined

reverseAcc :: List a -> List a -> List a
reverseAcc lst acc = undefined`,
    solution: hs`reverse :: List a -> List a
reverse lst = reverseAcc lst Nil

reverseAcc :: List a -> List a -> List a
reverseAcc lst acc = case lst of
    Nil      -> acc
    Cons h t -> reverseAcc t (Cons h acc)`,
    tests: [
      { expr: 'reverse (fromList [1,2,3])', expect: 'Cons 3 (Cons 2 (Cons 1 Nil))' },
      { expr: 'reverseAcc (fromList [1,2]) (fromList [9])', expect: 'Cons 2 (Cons 1 (Cons 9 Nil))' },
      { expr: 'reverse (Nil :: List Int)', expect: 'Nil' },
      { expr: 'reverse (fromList "xy")', expect: "Cons 'y' (Cons 'x' Nil)", hidden: true },
    ],
    hints: [
      'Představ si dva balíčky karet. Z prvního bereš shora a pokládáš na druhý.',
      'Když první seznam dojde, výsledek je <code>acc</code>. Jinak pokračuj s <code>t</code> a do akumulátoru přidej <code>h</code>.',
      '<code>Cons h t -&gt; reverseAcc t (Cons h acc)</code>, na začátku je akumulátor <code>Nil</code>.',
    ],
    takeaway: 'Tohle je rozepsaný <code>foldl</code>. Verze s akumulátorem projde seznam jednou, verze s <code>append</code> ho prochází pořád znovu.',
  },
  {
    id: 'hs-counter',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'counter: kolikrát je v seznamu co',
    level: 3,
    given: given(G_COUNT, G_REMOVE_ALL),
    prompt: 'Napiš <code>counter lst</code>, která vrátí seznam dvojic (prvek, počet výskytů). Každý prvek je ve výsledku jednou, v pořadí prvních výskytů. Funkce <code>count</code> a <code>removeAll</code> máš hotové. Pro prázdný seznam vrátí <code>Nil</code>.<br>Příklad: <code>counter (fromList [7,8,7])</code> vrátí <code>Cons (7,2) (Cons (8,1) Nil)</code>.',
    starter: hs`counter :: Eq a => List a -> List (a, Int)
counter lst = undefined`,
    solution: hs`counter :: Eq a => List a -> List (a, Int)
counter lst = case lst of
    Nil      -> Nil
    Cons h t -> Cons (h, count h lst) (counter (removeAll h t))`,
    tests: [
      { expr: 'counter (fromList [7,8,7])', expect: 'Cons (7,2) (Cons (8,1) Nil)' },
      { expr: 'counter (Nil :: List Int)', expect: 'Nil' },
      { expr: 'counter (fromList [3])', expect: 'Cons (3,1) Nil' },
      { expr: 'counter (fromList "abcab")', expect: "Cons ('a',2) (Cons ('b',2) (Cons ('c',1) Nil))", hidden: true },
      { expr: 'counter (fromList [1,1,1])', expect: 'Cons (1,3) Nil', hidden: true },
    ],
    hints: [
      'Tady se vyplatí obyčejná rekurze. Vyřeš první prvek celý a potom se ho zbav.',
      'První dvojice je <code>h</code> a jeho počet v celém <code>lst</code>. Dál pokračuj zbytkem, ze kterého jsi <code>h</code> smazal.',
      '<code>Cons h t -&gt; Cons (h, count h lst) (counter (…))</code>, do závorky patří <code>removeAll h t</code>.',
    ],
    takeaway: 'Rekurze nemusí jít na <code>t</code>, stačí, že dostane kratší seznam. Úlohy <code>count</code>, <code>removeAll</code> a <code>counter</code> bývají u zkoušky hned za sebou.',
  },
]

// ---------------------------------------------------------------------------
// Lesson 3: Maybe

const maybe: HaskellTask[] = [
  {
    id: 'hs-safe-head',
    lesson: 'hs-maybe',
    kind: 'haskell',
    title: 'safeHead: první prvek',
    level: 1,
    prompt: 'Napiš <code>safeHead lst</code>, která vrátí první prvek zabalený v <code>Just</code>. Pro prázdný seznam vrátí <code>Nothing</code>.<br>Příklad: <code>safeHead (fromList [4,5])</code> vrátí <code>Just 4</code>.',
    starter: hs`safeHead :: List a -> Maybe a
safeHead lst = undefined`,
    solution: hs`safeHead :: List a -> Maybe a
safeHead lst = case lst of
    Nil      -> Nothing
    Cons h t -> Just h`,
    tests: [
      { expr: 'safeHead (fromList [4,5])', expect: 'Just 4' },
      { expr: 'safeHead (Nil :: List Int)', expect: 'Nothing' },
      { expr: 'safeHead (fromList [-1])', expect: 'Just (-1)' },
      { expr: 'safeHead (fromList "xyz")', expect: "Just 'x'", hidden: true },
    ],
    hints: [
      'Rekurze není potřeba, stačí rozlišit prázdný a neprázdný seznam.',
      'Prázdný seznam první prvek nemá, výsledek je <code>Nothing</code>. V druhém řádku nezapomeň <code>h</code> zabalit.',
      '<code>Cons h t -&gt; Just h</code>',
    ],
    takeaway: 'Samotné <code>h</code> má typ <code>a</code>, ne <code>Maybe a</code>. Bez <code>Just</code> dostaneš chybu typu.',
  },
  {
    id: 'hs-safe-last',
    lesson: 'hs-maybe',
    kind: 'haskell',
    title: 'safeLast: poslední prvek',
    level: 1,
    prompt: 'Napiš <code>safeLast lst</code>, která vrátí poslední prvek zabalený v <code>Just</code>. Pro prázdný seznam vrátí <code>Nothing</code>.<br>Příklad: <code>safeLast (fromList [4,5,6])</code> vrátí <code>Just 6</code>.',
    starter: hs`safeLast :: List a -> Maybe a
safeLast lst = undefined`,
    solution: hs`safeLast :: List a -> Maybe a
safeLast lst = case lst of
    Nil        -> Nothing
    Cons h Nil -> Just h
    Cons h t   -> safeLast t`,
    tests: [
      { expr: 'safeLast (fromList [4,5,6])', expect: 'Just 6' },
      { expr: 'safeLast (Nil :: List Int)', expect: 'Nothing' },
      { expr: 'safeLast (fromList [1])', expect: 'Just 1' },
      { expr: 'safeLast (fromList "ab")', expect: "Just 'b'", hidden: true },
    ],
    hints: [
      'Potřebuješ tři řádky, protože jednoprvkový seznam je zvláštní případ.',
      'Vzor pro přesně jeden prvek je <code>Cons h Nil</code>. Musí být nad obecným <code>Cons h t</code>.',
      '<code>Cons h Nil -&gt; Just h</code> a pod tím <code>Cons h t -&gt; safeLast t</code>. Tady už <code>Just</code> nepíšeš.',
    ],
    takeaway: 'Rekurzivní volání už vrací <code>Maybe</code>, takže kolem něj další <code>Just</code> nepatří.',
  },
  {
    id: 'hs-safe-min',
    lesson: 'hs-maybe',
    kind: 'haskell',
    title: 'safeMin: minimum přes Maybe',
    level: 2,
    core: true,
    prompt: 'Napiš <code>safeMin lst</code>, která vrátí nejmenší prvek v <code>Just</code>. Pro prázdný seznam vrátí <code>Nothing</code>.<br>Příklad: <code>safeMin (fromList [5,2,9])</code> vrátí <code>Just 2</code>.',
    starter: hs`safeMin :: Ord a => List a -> Maybe a
safeMin lst = undefined`,
    solution: hs`safeMin :: Ord a => List a -> Maybe a
safeMin lst = case lst of
    Nil      -> Nothing
    Cons h t -> case safeMin t of
        Nothing -> Just h
        Just m  -> if h < m then Just h else Just m`,
    tests: [
      { expr: 'safeMin (fromList [5,2,9])', expect: 'Just 2' },
      { expr: 'safeMin (Nil :: List Int)', expect: 'Nothing' },
      { expr: 'safeMin (fromList [7])', expect: 'Just 7' },
      { expr: 'safeMin (fromList [3,3,-1])', expect: 'Just (-1)', hidden: true },
      { expr: 'safeMin (fromList [1,2,3])', expect: 'Just 1', hidden: true },
    ],
    hints: [
      'Zeptej se rekurzí na minimum zbytku a porovnej ho s <code>h</code>. Minimum zbytku ale nemusí existovat.',
      'V řádku <code>Cons h t</code> udělej další <code>case safeMin t of</code>. Pro <code>Nothing</code> je minimem samotné <code>h</code>.',
      '<code>Just m -&gt; if h &lt; m then Just h else Just m</code>',
    ],
    takeaway: 'Vnořený <code>case</code> na výsledek rekurze je nejčastější tvar úloh s <code>Maybe</code>. Pod názvem <code>selectMin</code> z něj uděláš select sort.',
  },
  {
    id: 'hs-lift',
    lesson: 'hs-maybe',
    kind: 'haskell',
    title: 'lift: funkce na zabalenou hodnotu',
    level: 1,
    core: true,
    prompt: 'Napiš <code>lift f mx</code>, která použije <code>f</code> na hodnotu uvnitř <code>Just</code> a výsledek zase zabalí. Pro <code>Nothing</code> vrátí <code>Nothing</code>.<br>Příklad: <code>lift (\\x -&gt; x * 2) (Just 5)</code> vrátí <code>Just 10</code>.',
    starter: hs`lift :: (a -> b) -> Maybe a -> Maybe b
lift f mx = undefined`,
    solution: hs`lift :: (a -> b) -> Maybe a -> Maybe b
lift f mx = case mx of
    Nothing -> Nothing
    Just x  -> Just (f x)`,
    tests: [
      { expr: 'lift (\\x -> x * 2) (Just 5)', expect: 'Just 10' },
      { expr: 'lift (\\x -> x * 2) Nothing', expect: 'Nothing' },
      { expr: 'lift (\\x -> x > 3) (Just 1)', expect: 'Just False' },
      { expr: "lift (\\x -> Cons x Nil) (Just 'q')", expect: "Just (Cons 'q' Nil)", hidden: true },
    ],
    hints: [
      'Rozebírej <code>mx</code>. Má jen dva tvary, <code>Nothing</code> a <code>Just x</code>.',
      'V řádku <code>Just x</code> už máš vybalené <code>x</code>. Zavolej na něj <code>f</code> a výsledek zabal.',
      '<code>Just x -&gt; Just (f x)</code>, závorky jsou nutné.',
    ],
    takeaway: '<code>Just f x</code> bez závorek je chyba typu, protože <code>Just</code> bere jediný argument.',
  },
  {
    id: 'hs-lift-binary',
    lesson: 'hs-maybe',
    kind: 'haskell',
    title: 'liftBinary: funkce dvou argumentů',
    level: 2,
    core: true,
    prompt: 'Napiš <code>liftBinary f ma mb</code>, která použije funkci dvou argumentů na dvě zabalené hodnoty. Když je aspoň jedna <code>Nothing</code>, výsledek je <code>Nothing</code>.<br>Příklad: <code>liftBinary (+) (Just 2) (Just 3)</code> vrátí <code>Just 5</code>.',
    starter: hs`liftBinary :: (a -> b -> c) -> Maybe a -> Maybe b -> Maybe c
liftBinary f ma mb = undefined`,
    solution: hs`liftBinary :: (a -> b -> c) -> Maybe a -> Maybe b -> Maybe c
liftBinary f ma mb = case (ma, mb) of
    (Just a, Just b) -> Just (f a b)
    _                -> Nothing`,
    tests: [
      { expr: 'liftBinary (+) (Just 2) (Just 3)', expect: 'Just 5' },
      { expr: 'liftBinary (+) (Just 2) Nothing', expect: 'Nothing' },
      { expr: 'liftBinary (+) Nothing (Just 3)', expect: 'Nothing' },
      { expr: 'liftBinary (\\a b -> a - b) (Just 10) (Just 4)', expect: 'Just 6', hidden: true },
      { expr: "liftBinary (\\a b -> (a, b)) (Just 1) (Just 'z')", expect: "Just (1,'z')", hidden: true },
    ],
    hints: [
      'Rozebíráš dvě hodnoty naráz, stejně jako dva seznamy u <code>prefix</code>.',
      'Zajímavý je jediný případ, kdy jsou obě <code>Just</code>. Všechno ostatní chytí podtržítko.',
      '<code>(Just a, Just b) -&gt; Just (f a b)</code> a pod tím <code>_ -&gt; …</code>',
    ],
    takeaway: '<code>case (ma, mb) of</code> se dvěma řádky. Řádek s <code>_</code> musí být poslední.',
  },
  {
    id: 'hs-find',
    lesson: 'hs-maybe',
    kind: 'haskell',
    title: 'find: první prvek, který vyhovuje',
    level: 2,
    prompt: 'Napiš <code>find p lst</code>, která vrátí první prvek, pro který <code>p</code> vrátí <code>True</code>, zabalený v <code>Just</code>. Když žádný nevyhovuje, vrátí <code>Nothing</code>.<br>Příklad: <code>find (\\x -&gt; x &gt; 3) (fromList [1,5,9])</code> vrátí <code>Just 5</code>.',
    starter: hs`find :: (a -> Bool) -> List a -> Maybe a
find p lst = undefined`,
    solution: hs`find :: (a -> Bool) -> List a -> Maybe a
find p lst = case lst of
    Nil      -> Nothing
    Cons h t -> if p h then Just h else find p t`,
    tests: [
      { expr: 'find (\\x -> x > 3) (fromList [1,5,9])', expect: 'Just 5' },
      { expr: 'find (\\x -> x > 10) (fromList [1,5,9])', expect: 'Nothing' },
      { expr: 'find (\\x -> x > 3) Nil', expect: 'Nothing' },
      { expr: 'find (\\x -> mod x 2 == 0) (fromList [3,8])', expect: 'Just 8', hidden: true },
    ],
    hints: [
      'Je to <code>elem</code>, který místo <code>True</code> vrací nalezený prvek.',
      'Podmínku ověříš zavoláním <code>p h</code>. Když neplatí, hledej dál ve zbytku.',
      '<code>if p h then Just h else find p t</code>',
    ],
    takeaway: 'Nalezené zabal do <code>Just</code>, rekurzi vrať tak, jak je.',
  },
  {
    id: 'hs-lookup',
    lesson: 'hs-maybe',
    kind: 'haskell',
    title: 'lookup: hodnota podle klíče',
    level: 2,
    core: true,
    prompt: 'Seznam dvojic (klíč, hodnota) slouží jako slovník. Napiš <code>lookup k lst</code>, která vrátí hodnotu prvního klíče rovného <code>k</code> v <code>Just</code>. Když tam klíč není, vrátí <code>Nothing</code>.<br>Příklad: <code>lookup \'b\' (fromList [(\'a\',1),(\'b\',2)])</code> vrátí <code>Just 2</code>.',
    starter: hs`lookup :: Eq k => k -> List (k, v) -> Maybe v
lookup k lst = undefined`,
    solution: hs`lookup :: Eq k => k -> List (k, v) -> Maybe v
lookup k lst = case lst of
    Nil            -> Nothing
    Cons (k2, v) t -> if k == k2 then Just v else lookup k t`,
    tests: [
      { expr: "lookup 'b' (fromList [('a',1),('b',2)])", expect: 'Just 2' },
      { expr: "lookup 'z' (fromList [('a',1),('b',2)])", expect: 'Nothing' },
      { expr: "lookup 'a' (Nil :: List (Char, Int))", expect: 'Nothing' },
      { expr: "lookup 3 (fromList [(3,'x'),(3,'y')])", expect: "Just 'x'", hidden: true },
    ],
    hints: [
      'První prvek seznamu je dvojice. Rozeber ji rovnou ve vzoru.',
      'Vzor je <code>Cons (k2, v) t</code>. Porovnáváš klíče, vracíš hodnotu.',
      '<code>Cons (k2, v) t -&gt; if k == k2 then Just v else lookup k t</code>',
    ],
    takeaway: 'Klíč ve vzoru musí mít jiné jméno než argument. Stejné jméno by argument zakrylo a nic by se neporovnalo.',
  },
  {
    id: 'hs-sum-just',
    lesson: 'hs-maybe',
    kind: 'haskell',
    title: 'sumJust: sečti, co je k dispozici',
    level: 2,
    prompt: 'Napiš <code>sumJust lst</code>, která v seznamu hodnot typu <code>Maybe Int</code> sečte všechna zabalená čísla. Hodnoty <code>Nothing</code> přeskočí. Výsledek je obyčejný <code>Int</code>, pro prázdný seznam 0.<br>Příklad: <code>sumJust (fromList [Just 1, Nothing, Just 4])</code> vrátí <code>5</code>.',
    starter: hs`sumJust :: List (Maybe Int) -> Int
sumJust lst = undefined`,
    solution: hs`sumJust :: List (Maybe Int) -> Int
sumJust lst = case lst of
    Nil             -> 0
    Cons Nothing t  -> sumJust t
    Cons (Just x) t -> x + sumJust t`,
    tests: [
      { expr: 'sumJust (fromList [Just 1, Nothing, Just 4])', expect: '5' },
      { expr: 'sumJust Nil', expect: '0' },
      { expr: 'sumJust (fromList [Nothing, Nothing])', expect: '0' },
      { expr: 'sumJust (fromList [Just 10, Just (-3)])', expect: '7', hidden: true },
    ],
    hints: [
      'Rozebíráš seznam a zároveň tvar jeho prvního prvku. Vyjdou z toho tři případy.',
      'Vzory jdou vnořit: <code>Cons Nothing t</code> a <code>Cons (Just x) t</code>. Závorky kolem <code>Just x</code> jsou povinné.',
      '<code>Cons Nothing t -&gt; sumJust t</code> a <code>Cons (Just x) t -&gt; x + …</code>',
    ],
    takeaway: 'Vnořený vzor ušetří druhý <code>case</code>. Projít musíš všechny tvary, jinak program spadne na <code>Non-exhaustive patterns</code>.',
  },
  {
    id: 'hs-sum-all',
    lesson: 'hs-maybe',
    kind: 'haskell',
    title: 'sumAll: jedno Nothing zkazí všechno',
    level: 3,
    prompt: 'Napiš <code>sumAll lst</code>, která sečte čísla v seznamu hodnot <code>Maybe Int</code>. Když je v seznamu aspoň jedno <code>Nothing</code>, výsledek je <code>Nothing</code>. Jinak je to součet v <code>Just</code>. Prázdný seznam dá <code>Just 0</code>.<br>Příklad: <code>sumAll (fromList [Just 1, Just 4])</code> vrátí <code>Just 5</code>.',
    starter: hs`sumAll :: List (Maybe Int) -> Maybe Int
sumAll lst = undefined`,
    solution: hs`sumAll :: List (Maybe Int) -> Maybe Int
sumAll lst = case lst of
    Nil      -> Just 0
    Cons h t -> case (h, sumAll t) of
        (Just x, Just s) -> Just (x + s)
        _                -> Nothing`,
    tests: [
      { expr: 'sumAll (fromList [Just 1, Just 4])', expect: 'Just 5' },
      { expr: 'sumAll (fromList [Just 1, Nothing, Just 4])', expect: 'Nothing' },
      { expr: 'sumAll Nil', expect: 'Just 0' },
      { expr: 'sumAll (fromList [Just 2, Nothing])', expect: 'Nothing', hidden: true },
      { expr: 'sumAll (fromList [Just (-2)])', expect: 'Just (-2)', hidden: true },
    ],
    hints: [
      'Zabalený je první prvek i výsledek rekurze. Oba musí být <code>Just</code>.',
      'V řádku <code>Cons h t</code> rozeber dvojici <code>(h, sumAll t)</code>, stejně jako v <code>liftBinary</code>.',
      '<code>(Just x, Just s) -&gt; Just (x + s)</code>, všechno ostatní je <code>Nothing</code>.',
    ],
    takeaway: 'Je to <code>liftBinary (+)</code> mezi prvkem a zbytkem. Celé to jde zapsat i jako <code>foldr (liftBinary (+)) (Just 0) lst</code>.',
  },
]

// ---------------------------------------------------------------------------
// Lesson 4: sorting

const razeni: HaskellTask[] = [
  {
    id: 'hs-is-sorted',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'isSorted: je seznam seřazený?',
    level: 1,
    prompt: 'Napiš <code>isSorted lst</code>, která vrátí <code>True</code>, když jsou prvky seřazené vzestupně. Stejné sousední prvky nevadí. Prázdný a jednoprvkový seznam jsou seřazené.<br>Příklad: <code>isSorted (fromList [1,3,2])</code> vrátí <code>False</code>.',
    starter: hs`isSorted :: Ord a => List a -> Bool
isSorted lst = undefined`,
    solution: hs`isSorted :: Ord a => List a -> Bool
isSorted lst = case lst of
    Cons a (Cons b t) -> a <= b && isSorted (Cons b t)
    _                 -> True`,
    tests: [
      { expr: 'isSorted (fromList [1,3,2])', expect: 'False' },
      { expr: 'isSorted (fromList [1,2,2,5])', expect: 'True' },
      { expr: 'isSorted (Nil :: List Int)', expect: 'True' },
      { expr: 'isSorted (fromList [2,1,3])', expect: 'False' },
      { expr: 'isSorted (fromList [4])', expect: 'True', hidden: true },
    ],
    hints: [
      'Stačí porovnávat sousedy, tedy vždy první dva prvky.',
      'Vzor <code>Cons a (Cons b t)</code> chytí seznam s aspoň dvěma prvky. Kratší seznamy jsou seřazené.',
      '<code>Cons a (Cons b t) -&gt; a &lt;= b &amp;&amp; isSorted (…)</code>. Prvek <code>b</code> musí v dalším kole zůstat.',
    ],
    takeaway: 'Rekurze jde na <code>Cons b t</code>, ne na <code>t</code>. S <code>t</code> bys přeskočil porovnání mezi dvojicemi.',
  },
  {
    id: 'hs-insert',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'insert: vlož do seřazeného seznamu',
    level: 1,
    prompt: 'Napiš <code>insert x lst</code>, která vloží <code>x</code> do vzestupně seřazeného seznamu tak, aby zůstal seřazený.<br>Příklad: <code>insert 3 (fromList [1,2,5])</code> vrátí <code>Cons 1 (Cons 2 (Cons 3 (Cons 5 Nil)))</code>.',
    starter: hs`insert :: Ord a => a -> List a -> List a
insert x lst = undefined`,
    solution: hs`insert :: Ord a => a -> List a -> List a
insert x lst = case lst of
    Nil      -> Cons x Nil
    Cons h t -> if x <= h then Cons x lst else Cons h (insert x t)`,
    tests: [
      { expr: 'insert 3 (fromList [1,2,5])', expect: 'Cons 1 (Cons 2 (Cons 3 (Cons 5 Nil)))' },
      { expr: 'insert 3 Nil', expect: 'Cons 3 Nil' },
      { expr: 'insert 0 (fromList [1,2])', expect: 'Cons 0 (Cons 1 (Cons 2 Nil))' },
      { expr: 'insert 9 (fromList [1,2])', expect: 'Cons 1 (Cons 2 (Cons 9 Nil))', hidden: true },
      { expr: 'insert 2 (fromList [2,4])', expect: 'Cons 2 (Cons 2 (Cons 4 Nil))', hidden: true },
    ],
    hints: [
      'Hledáš místo, kde je první prvek větší nebo stejný jako <code>x</code>.',
      'Když <code>x &lt;= h</code>, patří <code>x</code> před celý seznam. Jinak <code>h</code> zůstane a vkládáš do zbytku.',
      '<code>if x &lt;= h then Cons x lst else Cons h (insert x t)</code>',
    ],
    takeaway: 'V první větvi je celé <code>lst</code>, ne <code>t</code>. Jinak bys ztratil <code>h</code>. Druhá častá chyba je zapomenutý řádek pro <code>Nil</code>.',
  },
  {
    id: 'hs-insert-sort',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'insertSort',
    level: 2,
    core: true,
    prompt: 'Napiš <code>insertSort lst</code>, která seřadí seznam vzestupně postupným vkládáním. Pomocnou funkci <code>insert</code> napiš znovu. Stejné prvky zůstanou všechny.<br>Příklad: <code>insertSort (fromList [3,1,2])</code> vrátí <code>Cons 1 (Cons 2 (Cons 3 Nil))</code>.',
    starter: hs`insert :: Ord a => a -> List a -> List a
insert x lst = undefined

insertSort :: Ord a => List a -> List a
insertSort lst = undefined`,
    solution: hs`insert :: Ord a => a -> List a -> List a
insert x lst = case lst of
    Nil      -> Cons x Nil
    Cons h t -> if x <= h then Cons x lst else Cons h (insert x t)

insertSort :: Ord a => List a -> List a
insertSort lst = case lst of
    Nil      -> Nil
    Cons h t -> insert h (insertSort t)`,
    tests: [
      { expr: 'insertSort (fromList [3,1,2])', expect: 'Cons 1 (Cons 2 (Cons 3 Nil))' },
      { expr: 'insert 2 (fromList [1,3])', expect: 'Cons 1 (Cons 2 (Cons 3 Nil))' },
      { expr: 'insertSort (Nil :: List Int)', expect: 'Nil' },
      { expr: 'insertSort (fromList [2,2,1])', expect: 'Cons 1 (Cons 2 (Cons 2 Nil))' },
      { expr: 'insertSort (fromList "cab")', expect: "Cons 'a' (Cons 'b' (Cons 'c' Nil))", hidden: true },
      { expr: 'insertSort (fromList [5,4,3,-1])', expect: 'Cons (-1) (Cons 3 (Cons 4 (Cons 5 Nil)))', hidden: true },
    ],
    hints: [
      'Rekurze ti vrátí seřazený zbytek. Co s ním a s prvním prvkem?',
      'Prázdný seznam je seřazený. Jinak vlož <code>h</code> do <code>insertSort t</code>.',
      '<code>Cons h t -&gt; insert h (insertSort t)</code>',
    ],
    takeaway: 'Nejkratší řazení ze všech, a když zadání algoritmus nepředepíše, vyber si ho. Jako fold: <code>foldr insert Nil lst</code>.',
  },
  {
    id: 'hs-select-min',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'selectMin: minimum neprázdného seznamu',
    level: 2,
    prompt: 'Napiš <code>selectMin lst</code>, která vrátí nejmenší prvek. Seznam má vždy aspoň jeden prvek, takže výsledek není <code>Maybe</code>.<br>Příklad: <code>selectMin (fromList [3,2,1,2])</code> vrátí <code>1</code>.',
    starter: hs`selectMin :: Ord a => List a -> a
selectMin lst = undefined`,
    solution: G_SELECT_MIN,
    tests: [
      { expr: 'selectMin (fromList [3,2,1,2])', expect: '1' },
      { expr: 'selectMin (fromList [-42])', expect: '-42' },
      { expr: 'selectMin (fromList [1,5])', expect: '1' },
      { expr: "selectMin (fromList \"hrnec\")", expect: "'c'", hidden: true },
      { expr: 'selectMin (fromList [3,3])', expect: '3', hidden: true },
    ],
    hints: [
      'Prázdný seznam nenastane. Nejjednodušší vstup je seznam s jediným prvkem.',
      'Řádek <code>Cons h Nil</code> vrátí <code>h</code>. U delšího seznamu si minimum zbytku pojmenuj v <code>let</code> a porovnej s <code>h</code>.',
      'Mezi <code>let</code> a <code>in</code> je <code>m = selectMin t</code>, za <code>in</code> je <code>if h &lt; m then h else m</code>.',
    ],
    takeaway: 'Bez <code>let</code> bys <code>selectMin t</code> psal dvakrát a u delších seznamů by výpočet trval věčnost.',
  },
  {
    id: 'hs-del',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'del a delMin: odeber minimum',
    level: 2,
    given: G_SELECT_MIN,
    prompt: 'Napiš <code>del x lst</code>, která smaže první výskyt <code>x</code>. Když tam není, vrátí seznam beze změny. Potom napiš <code>delMin lst</code>, která ze seznamu smaže jeden výskyt nejmenšího prvku. Pro prázdný seznam vrátí <code>Nil</code>. Funkci <code>selectMin</code> máš hotovou, funguje jen pro neprázdný seznam.<br>Příklad: <code>delMin (fromList [2,1,3,1])</code> vrátí <code>Cons 2 (Cons 3 (Cons 1 Nil))</code>.',
    starter: hs`del :: Eq a => a -> List a -> List a
del x lst = undefined

delMin :: Ord a => List a -> List a
delMin lst = undefined`,
    solution: hs`del :: Eq a => a -> List a -> List a
del x lst = case lst of
    Nil      -> Nil
    Cons h t -> if h == x then t else Cons h (del x t)

delMin :: Ord a => List a -> List a
delMin lst = case lst of
    Nil -> Nil
    _   -> del (selectMin lst) lst`,
    tests: [
      { expr: 'del 3 (fromList [3,2,3])', expect: 'Cons 2 (Cons 3 Nil)' },
      { expr: 'delMin (fromList [2,1,3,1])', expect: 'Cons 2 (Cons 3 (Cons 1 Nil))' },
      { expr: 'del 5 (fromList [1,2])', expect: 'Cons 1 (Cons 2 Nil)' },
      { expr: 'delMin (Nil :: List Int)', expect: 'Nil' },
      { expr: 'del 5 Nil', expect: 'Nil', hidden: true },
      { expr: 'delMin (fromList [4])', expect: 'Nil', hidden: true },
    ],
    hints: [
      '<code>del</code> je <code>remove</code> z první lekce. <code>delMin</code> už sama nic neprochází.',
      'V <code>delMin</code> nejdřív odděl prázdný seznam, pro něj se <code>selectMin</code> volat nesmí. Jinak smaž to, co <code>selectMin</code> vrátí.',
      '<code>_ -&gt; del (selectMin lst) lst</code>',
    ],
    takeaway: 'Výsledek jedné funkce může být argumentem druhé, jen ho dej do závorek.',
  },
  {
    id: 'hs-select-sort',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'selectSort celý, selectMin s Maybe',
    level: 2,
    core: true,
    prompt: 'Napiš select sort i s pomocnými funkcemi. <code>selectMin lst</code> vrátí minimum v <code>Just</code>, pro prázdný seznam <code>Nothing</code>. <code>del x lst</code> smaže první výskyt <code>x</code>. <code>selectSort lst</code> najde minimum, smaže ho, seřadí zbytek a minimum dá na začátek.<br>Příklad: <code>selectSort (fromList [3,1,2,1])</code> vrátí <code>Cons 1 (Cons 1 (Cons 2 (Cons 3 Nil)))</code>.',
    starter: hs`selectMin :: Ord a => List a -> Maybe a
selectMin lst = undefined

del :: Eq a => a -> List a -> List a
del x lst = undefined

selectSort :: Ord a => List a -> List a
selectSort lst = undefined`,
    solution: hs`selectMin :: Ord a => List a -> Maybe a
selectMin lst = case lst of
    Nil      -> Nothing
    Cons h t -> case selectMin t of
        Nothing -> Just h
        Just m  -> if h < m then Just h else Just m

del :: Eq a => a -> List a -> List a
del x lst = case lst of
    Nil      -> Nil
    Cons h t -> if h == x then t else Cons h (del x t)

selectSort :: Ord a => List a -> List a
selectSort lst = case selectMin lst of
    Nothing -> Nil
    Just m  -> Cons m (selectSort (del m lst))`,
    tests: [
      { expr: 'selectSort (fromList [3,1,2,1])', expect: 'Cons 1 (Cons 1 (Cons 2 (Cons 3 Nil)))' },
      { expr: 'selectMin (fromList [3,1,2])', expect: 'Just 1' },
      { expr: 'selectMin (Nil :: List Int)', expect: 'Nothing' },
      { expr: 'del 1 (fromList [3,1,2,1])', expect: 'Cons 3 (Cons 2 (Cons 1 Nil))' },
      { expr: 'selectSort (Nil :: List Int)', expect: 'Nil' },
      { expr: 'selectSort (fromList [5,-5,0])', expect: 'Cons (-5) (Cons 0 (Cons 5 Nil))', hidden: true },
      { expr: "selectSort (fromList \"ba\")", expect: "Cons 'a' (Cons 'b' Nil)", hidden: true },
    ],
    hints: [
      '<code>selectMin</code> a <code>del</code> už jsi psal jako <code>safeMin</code> a <code>remove</code>. Nová je jen poslední funkce.',
      'V <code>selectSort</code> nerozebírej seznam, ale výsledek <code>selectMin lst</code>. <code>Nothing</code> znamená, že je seznam prázdný.',
      '<code>Just m -&gt; Cons m (selectSort (del m lst))</code>',
    ],
    takeaway: 'Do rekurze musí jít seznam bez minima, tedy <code>del m lst</code>. S verzí bez <code>Maybe</code> rozeber <code>lst</code>: <code>Nil</code> dá <code>Nil</code>, jinak si <code>m</code> pojmenuj v <code>let</code>.',
  },
  {
    id: 'hs-split',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'split: rozděl seznam na půlky',
    level: 2,
    given: given(G_LENGTH, G_TAKE_DROP),
    prompt: 'Napiš <code>split lst</code>, která vrátí dvojici: první a druhou půlku seznamu. U liché délky je delší druhá půlka. Funkce <code>length</code>, <code>take</code> a <code>drop</code> máš hotové.<br>Příklad: <code>split (fromList [1,2,3])</code> vrátí <code>(Cons 1 Nil,Cons 2 (Cons 3 Nil))</code>.',
    starter: hs`split :: List a -> (List a, List a)
split lst = undefined`,
    solution: G_SPLIT,
    tests: [
      { expr: 'split (fromList [1,2,3])', expect: '(Cons 1 Nil,Cons 2 (Cons 3 Nil))' },
      { expr: 'split (fromList [1,2,3,4])', expect: '(Cons 1 (Cons 2 Nil),Cons 3 (Cons 4 Nil))' },
      { expr: 'split (Nil :: List Int)', expect: '(Nil,Nil)' },
      { expr: 'split (fromList [7])', expect: '(Nil,Cons 7 Nil)', hidden: true },
      { expr: 'split (fromList "ab")', expect: "(Cons 'a' Nil,Cons 'b' Nil)", hidden: true },
    ],
    hints: [
      'Vlastní rekurzi nepotřebuješ. Spočítej, kolik prvků má mít první půlka.',
      'Polovina délky je <code>div (length lst) 2</code>. Pojmenuj si ji v <code>let</code>. Výsledek je dvojice z <code>take</code> a <code>drop</code>.',
      '<code>(take half lst, drop half lst)</code>',
    ],
    takeaway: '<code>div</code> se píše před argumenty a zaokrouhluje dolů. Dvojice se píše s čárkou v závorkách, i jako výsledek.',
  },
  {
    id: 'hs-merge',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'merge: slij dva seřazené seznamy',
    level: 2,
    core: true,
    prompt: 'Napiš <code>merge a b</code>, která ze dvou vzestupně seřazených seznamů udělá jeden seřazený. Zachová všechny prvky i opakované.<br>Příklad: <code>merge (fromList [1,4]) (fromList [2,4])</code> vrátí <code>Cons 1 (Cons 2 (Cons 4 (Cons 4 Nil)))</code>.',
    starter: hs`merge :: Ord a => List a -> List a -> List a
merge a b = undefined`,
    solution: G_MERGE,
    tests: [
      { expr: 'merge (fromList [1,4]) (fromList [2,4])', expect: 'Cons 1 (Cons 2 (Cons 4 (Cons 4 Nil)))' },
      { expr: 'merge Nil (fromList [1,2])', expect: 'Cons 1 (Cons 2 Nil)' },
      { expr: 'merge (fromList [1,2]) Nil', expect: 'Cons 1 (Cons 2 Nil)' },
      { expr: 'merge (fromList [5]) (fromList [1,2])', expect: 'Cons 1 (Cons 2 (Cons 5 Nil))' },
      { expr: 'merge (Nil :: List Int) Nil', expect: 'Nil', hidden: true },
      { expr: 'merge (fromList [1,2,9]) (fromList [3])', expect: 'Cons 1 (Cons 2 (Cons 3 (Cons 9 Nil)))', hidden: true },
    ],
    hints: [
      'Nejmenší prvek celého výsledku je vždy na začátku jednoho ze seznamů.',
      'Rozeber dvojici <code>(a, b)</code>. Když jeden seznam dojde, vrať ten druhý. Jinak dej dopředu menší z prvních prvků.',
      '<code>if h1 &lt;= h2 then Cons h1 (merge t1 b) else Cons h2 (merge a t2)</code>',
    ],
    takeaway: 'Zkrátíš jen ten seznam, ze kterého jsi bral. Druhý jde do rekurze celý (<code>b</code>, nebo <code>a</code>), jinak ztratíš prvky.',
  },
  {
    id: 'hs-merge-sort',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'mergeSort z hotových split a merge',
    level: 2,
    core: true,
    given: given(G_LENGTH, G_TAKE_DROP, G_SPLIT, G_MERGE),
    prompt: 'Napiš <code>mergeSort lst</code>, která seřadí seznam vzestupně: rozdělí ho, obě části seřadí rekurzivně a slije. Funkce <code>split</code> a <code>merge</code> máš hotové.<br>Příklad: <code>mergeSort (fromList [2,3,1])</code> vrátí <code>Cons 1 (Cons 2 (Cons 3 Nil))</code>.',
    starter: hs`mergeSort :: Ord a => List a -> List a
mergeSort lst = undefined`,
    solution: hs`mergeSort :: Ord a => List a -> List a
mergeSort lst = case lst of
    Nil        -> Nil
    Cons h Nil -> lst
    _          ->
        let
            (l, r) = split lst
        in
            merge (mergeSort l) (mergeSort r)`,
    tests: [
      { expr: 'mergeSort (fromList [2,3,1])', expect: 'Cons 1 (Cons 2 (Cons 3 Nil))' },
      { expr: 'mergeSort (Nil :: List Int)', expect: 'Nil' },
      { expr: 'mergeSort (fromList [6])', expect: 'Cons 6 Nil' },
      { expr: 'mergeSort (fromList [1,-1,-2,1])', expect: 'Cons (-2) (Cons (-1) (Cons 1 (Cons 1 Nil)))' },
      { expr: 'mergeSort (fromList "dcba")', expect: "Cons 'a' (Cons 'b' (Cons 'c' (Cons 'd' Nil)))", hidden: true },
    ],
    hints: [
      'Seznamy s nula a jedním prvkem jsou seřazené, ty vrať hned. Bez nich se rekurze nezastaví.',
      'V posledním řádku si v <code>let</code> pojmenuj obě části: <code>(l, r) = split lst</code>. Potom slij jejich seřazené verze.',
      'Za <code>in</code> patří <code>merge (mergeSort l) (mergeSort r)</code>',
    ],
    takeaway: 'Tři řádky: <code>Nil</code>, <code>Cons h Nil</code>, <code>_</code>. Když test spadne na čas, chybí nejspíš ten prostřední.',
  },
  {
    id: 'hs-merge-sort-full',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'mergeSort od nuly',
    level: 3,
    core: true,
    prompt: 'Napiš celý merge sort bez hotových funkcí. <code>split lst</code> tentokrát rozdává prvky střídavě: první, třetí, pátý… do první části, ostatní do druhé. <code>merge</code> slije dva seřazené seznamy a <code>mergeSort</code> to spojí.<br>Příklad: <code>split (fromList [1,2,3])</code> vrátí <code>(Cons 1 (Cons 3 Nil),Cons 2 Nil)</code>.',
    starter: hs`split :: List a -> (List a, List a)
split lst = undefined

merge :: Ord a => List a -> List a -> List a
merge a b = undefined

mergeSort :: Ord a => List a -> List a
mergeSort lst = undefined`,
    solution: hs`split :: List a -> (List a, List a)
split lst = case lst of
    Cons a (Cons b t) ->
        let
            (l, r) = split t
        in
            (Cons a l, Cons b r)
    _ -> (lst, Nil)

merge :: Ord a => List a -> List a -> List a
merge a b = case (a, b) of
    (Nil, _)                 -> b
    (_, Nil)                 -> a
    (Cons h1 t1, Cons h2 t2) ->
        if h1 <= h2
            then Cons h1 (merge t1 b)
            else Cons h2 (merge a t2)

mergeSort :: Ord a => List a -> List a
mergeSort lst = case lst of
    Nil        -> Nil
    Cons h Nil -> lst
    _          ->
        let
            (l, r) = split lst
        in
            merge (mergeSort l) (mergeSort r)`,
    tests: [
      { expr: 'split (fromList [1,2,3])', expect: '(Cons 1 (Cons 3 Nil),Cons 2 Nil)' },
      { expr: 'merge (fromList [1,3]) (fromList [2])', expect: 'Cons 1 (Cons 2 (Cons 3 Nil))' },
      { expr: 'mergeSort (fromList [4,1,3,1])', expect: 'Cons 1 (Cons 1 (Cons 3 (Cons 4 Nil)))' },
      { expr: 'mergeSort (Nil :: List Int)', expect: 'Nil' },
      { expr: 'split (Nil :: List Int)', expect: '(Nil,Nil)', hidden: true },
      { expr: 'split (fromList [1,2,3,4])', expect: '(Cons 1 (Cons 3 Nil),Cons 2 (Cons 4 Nil))', hidden: true },
      { expr: 'mergeSort (fromList [5,4,3,2,1])', expect: 'Cons 1 (Cons 2 (Cons 3 (Cons 4 (Cons 5 Nil))))', hidden: true },
    ],
    hints: [
      'Začni <code>split</code>. Ber ze seznamu prvky po dvou, jeden vlevo a jeden vpravo.',
      'Vzor <code>Cons a (Cons b t)</code> vezme dva prvky. V <code>let</code> rozděl <code>t</code> na <code>(l, r)</code>. Kratší seznam dej celý do první části.',
      'Za <code>in</code> je <code>(Cons a l, Cons b r)</code>, poslední řádek je <code>_ -&gt; (lst, Nil)</code>. <code>merge</code> a <code>mergeSort</code> jsou stejné jako v předchozích úlohách.',
    ],
    takeaway: 'Střídavý <code>split</code> nepotřebuje <code>length</code>, <code>take</code> ani <code>drop</code>. Použij ho, když zadání nechce přesně půlky.',
  },
  {
    id: 'hs-uniq',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'uniq: seřazený seznam bez opakování',
    level: 2,
    prompt: 'Napiš <code>uniq lst</code>, která z každé skupiny stejných sousedních prvků nechá jen jeden. V seřazeném seznamu tím zmizí všechna opakování.<br>Příklad: <code>uniq (fromList [1,1,2,3,3])</code> vrátí <code>Cons 1 (Cons 2 (Cons 3 Nil))</code>.',
    starter: hs`uniq :: Eq a => List a -> List a
uniq lst = undefined`,
    solution: hs`uniq :: Eq a => List a -> List a
uniq lst = case lst of
    Cons a (Cons b t) ->
        if a == b
            then uniq (Cons b t)
            else Cons a (uniq (Cons b t))
    _ -> lst`,
    tests: [
      { expr: 'uniq (fromList [1,1,2,3,3])', expect: 'Cons 1 (Cons 2 (Cons 3 Nil))' },
      { expr: 'uniq (Nil :: List Int)', expect: 'Nil' },
      { expr: 'uniq (fromList [4])', expect: 'Cons 4 Nil' },
      { expr: 'uniq (fromList [7,7,7,7])', expect: 'Cons 7 Nil', hidden: true },
      { expr: 'uniq (fromList [1,2,1])', expect: 'Cons 1 (Cons 2 (Cons 1 Nil))', hidden: true },
    ],
    hints: [
      'Porovnávej vždy první dva prvky, stejně jako v <code>isSorted</code>.',
      'Při shodě první z nich vynech, jinak ho nech. V obou případech pokračuj seznamem, který začíná <code>b</code>.',
      '<code>if a == b then uniq (Cons b t) else Cons a (uniq (Cons b t))</code>',
    ],
    takeaway: 'Řádek <code>_ -&gt; lst</code> vyřeší prázdný i jednoprvkový seznam najednou.',
  },
  {
    id: 'hs-rle',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'rle: komprese opakovaných prvků',
    level: 3,
    prompt: 'Napiš <code>rle lst</code>, která každou skupinu stejných sousedních prvků nahradí dvojicí (prvek, délka skupiny). Stejný prvek na jiném místě tvoří novou skupinu.<br>Příklad: <code>rle (fromList "aaba")</code> vrátí <code>Cons (\'a\',2) (Cons (\'b\',1) (Cons (\'a\',1) Nil))</code>.',
    starter: hs`rle :: Eq a => List a -> List (a, Int)
rle lst = undefined`,
    solution: hs`rle :: Eq a => List a -> List (a, Int)
rle lst = case lst of
    Nil      -> Nil
    Cons h t -> case rle t of
        Nil           -> Cons (h, 1) Nil
        Cons (x, n) r ->
            if h == x
                then Cons (x, n + 1) r
                else Cons (h, 1) (Cons (x, n) r)`,
    tests: [
      { expr: 'rle (fromList "aaba")', expect: "Cons ('a',2) (Cons ('b',1) (Cons ('a',1) Nil))" },
      { expr: 'rle (Nil :: List Int)', expect: 'Nil' },
      { expr: 'rle (fromList [5])', expect: 'Cons (5,1) Nil' },
      { expr: 'rle (fromList [1,1,1])', expect: 'Cons (1,3) Nil' },
      { expr: 'rle (fromList [1,2,2])', expect: 'Cons (1,1) (Cons (2,2) Nil)', hidden: true },
    ],
    hints: [
      'Nech rekurzi zkomprimovat zbytek a podívej se, jakou skupinou začíná.',
      'Udělej <code>case rle t of</code>. Když první skupina patří prvku <code>h</code>, zvyš její počet. Jinak před ni dej novou skupinu.',
      '<code>Cons (x, n) r -&gt; if h == x then Cons (x, n + 1) r else Cons (h, 1) (Cons (x, n) r)</code>',
    ],
    takeaway: 'Rozebrat jde i výsledek rekurze, nejen vstup. Stejný trik máš v minimu s <code>Maybe</code>.',
  },
]

// ---------------------------------------------------------------------------
// Lesson 5: binary search tree

const bst: HaskellTask[] = [
  {
    id: 'hs-tree-size',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'treeSize a treeHeight',
    level: 1,
    given: G_TREE,
    prompt: 'Napiš <code>treeSize tree</code>, která vrátí počet uzlů stromu, a <code>treeHeight tree</code>, která vrátí jeho výšku, tedy počet pater. Prázdný strom má obojí 0. Větší ze dvou čísel vrací vestavěná funkce <code>max x y</code>.<br>Příklad: <code>treeHeight (Node 5 (Node 3 Empty Empty) Empty)</code> vrátí <code>2</code>.',
    starter: hs`treeSize :: Tree a -> Int
treeSize tree = undefined

treeHeight :: Tree a -> Int
treeHeight tree = undefined`,
    solution: hs`treeSize :: Tree a -> Int
treeSize tree = case tree of
    Empty      -> 0
    Node v l r -> 1 + treeSize l + treeSize r

treeHeight :: Tree a -> Int
treeHeight tree = case tree of
    Empty      -> 0
    Node v l r -> 1 + max (treeHeight l) (treeHeight r)`,
    tests: [
      { expr: 'treeHeight (Node 5 (Node 3 Empty Empty) Empty)', expect: '2' },
      { expr: 'treeSize (Node 5 (Node 3 Empty Empty) (Node 8 Empty Empty))', expect: '3' },
      { expr: 'treeSize (Empty :: Tree Int)', expect: '0' },
      { expr: 'treeHeight (Empty :: Tree Int)', expect: '0' },
      { expr: 'treeHeight (Node 1 Empty (Node 2 Empty (Node 3 Empty Empty)))', expect: '3', hidden: true },
      { expr: 'treeSize (Node 1 Empty (Node 2 Empty (Node 3 Empty Empty)))', expect: '3', hidden: true },
    ],
    hints: [
      'Obě funkce mají kostru jako <code>treeSum</code> z lekce: řádek <code>Empty</code> a řádek <code>Node v l r</code>.',
      'Velikost je 1 plus velikosti obou podstromů. Výška je 1 plus výška toho vyššího.',
      '<code>Node v l r -&gt; 1 + max (treeHeight l) (…)</code>',
    ],
    takeaway: 'Každé rekurzivní volání uvnitř <code>max</code> má vlastní závorky.',
  },
  {
    id: 'hs-bst-elem',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'bstElem: hledání ve stromu',
    level: 1,
    given: G_TREE,
    prompt: 'Napiš <code>bstElem x tree</code>, která zjistí, jestli je <code>x</code> ve vyhledávacím stromu. Procházej jen tu stranu, kde může být.<br>Příklad: <code>bstElem 3 (Node 5 (Node 3 Empty Empty) Empty)</code> vrátí <code>True</code>.',
    starter: hs`bstElem :: Ord a => a -> Tree a -> Bool
bstElem x tree = undefined`,
    solution: hs`bstElem :: Ord a => a -> Tree a -> Bool
bstElem x tree = case tree of
    Empty      -> False
    Node v l r ->
        if x == v
            then True
            else if x < v
                then bstElem x l
                else bstElem x r`,
    tests: [
      { expr: 'bstElem 3 (Node 5 (Node 3 Empty Empty) Empty)', expect: 'True' },
      { expr: 'bstElem 5 (Node 5 (Node 3 Empty Empty) Empty)', expect: 'True' },
      { expr: 'bstElem 8 (Node 5 (Node 3 Empty Empty) Empty)', expect: 'False' },
      { expr: 'bstElem 1 Empty', expect: 'False' },
      { expr: 'bstElem 7 (Node 5 Empty (Node 9 (Node 7 Empty Empty) Empty))', expect: 'True', hidden: true },
    ],
    hints: [
      'Porovnej <code>x</code> s hodnotou v uzlu. Mohou nastat tři situace.',
      'Rovnost znamená <code>True</code>, menší <code>x</code> hledej vlevo, větší vpravo. V prázdném stromu nic není.',
      '<code>if x == v then True else if x &lt; v then bstElem x l else …</code>',
    ],
    takeaway: 'Tři možnosti zapíšeš jako dvě <code>if</code> za sebou. Tahle kostra je i ve vkládání.',
  },
  {
    id: 'hs-bst-insert',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'bstInsert: vlož prvek do stromu',
    level: 2,
    core: true,
    given: G_TREE,
    prompt: 'Napiš <code>bstInsert x tree</code>, která vloží <code>x</code> do vyhledávacího stromu jako nový list. Když tam <code>x</code> už je, vrátí strom beze změny. Strom nevyvažuj.<br>Příklad: <code>bstInsert 3 (Node 5 Empty Empty)</code> vrátí <code>Node 5 (Node 3 Empty Empty) Empty</code>.',
    starter: hs`bstInsert :: Ord a => a -> Tree a -> Tree a
bstInsert x tree = undefined`,
    solution: G_BST_INSERT,
    tests: [
      { expr: 'bstInsert 3 (Node 5 Empty Empty)', expect: 'Node 5 (Node 3 Empty Empty) Empty' },
      { expr: 'bstInsert 5 Empty', expect: 'Node 5 Empty Empty' },
      { expr: 'bstInsert 5 (Node 5 Empty Empty)', expect: 'Node 5 Empty Empty' },
      { expr: 'bstInsert 4 (Node 5 (Node 3 Empty Empty) (Node 8 Empty Empty))', expect: 'Node 5 (Node 3 Empty (Node 4 Empty Empty)) (Node 8 Empty Empty)' },
      { expr: 'bstInsert 9 (Node 5 (Node 3 Empty Empty) (Node 8 Empty Empty))', expect: 'Node 5 (Node 3 Empty Empty) (Node 8 Empty (Node 9 Empty Empty))', hidden: true },
      { expr: "bstInsert 'a' (Node 'b' Empty Empty)", expect: "Node 'b' (Node 'a' Empty Empty) Empty", hidden: true },
    ],
    hints: [
      'Vkládá se tam, kde by <code>x</code> hledalo <code>bstElem</code>. Až narazíš na prázdné místo, vytvoř nový uzel.',
      'Pro <code>Empty</code> vrať <code>Node x Empty Empty</code>. Jinak vrať uzel se stejnou hodnotou, kde je vyměněný jeden podstrom.',
      '<code>if x &lt; v then Node v (bstInsert x l) r else Node v l (bstInsert x r)</code>, před tím ještě případ <code>x == v</code>.',
    ],
    takeaway: 'Každá větev vrací celý strom <code>Node v … …</code>. Je to nejčastější úloha na stromy, nauč se ji nazpaměť.',
  },
  {
    id: 'hs-bst-to-list',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'bstToList: výpis seřazeně (inorder)',
    level: 2,
    core: true,
    given: given(G_TREE, G_APPEND),
    prompt: 'Napiš <code>bstToList tree</code>, která vrátí hodnoty stromu v pořadí levý podstrom, uzel, pravý podstrom. U vyhledávacího stromu vyjde seřazený seznam. Funkci <code>append</code> máš hotovou.<br>Příklad: <code>bstToList (Node 5 (Node 3 Empty Empty) (Node 8 Empty Empty))</code> vrátí <code>Cons 3 (Cons 5 (Cons 8 Nil))</code>.',
    starter: hs`bstToList :: Tree a -> List a
bstToList tree = undefined`,
    solution: G_BST_TO_LIST,
    tests: [
      { expr: 'bstToList (Node 5 (Node 3 Empty Empty) (Node 8 Empty Empty))', expect: 'Cons 3 (Cons 5 (Cons 8 Nil))' },
      { expr: 'bstToList (Empty :: Tree Int)', expect: 'Nil' },
      { expr: 'bstToList (Node 1 Empty (Node 2 Empty Empty))', expect: 'Cons 1 (Cons 2 Nil)' },
      { expr: 'bstToList (Node 5 (Node 3 Empty (Node 4 Empty Empty)) Empty)', expect: 'Cons 3 (Cons 4 (Cons 5 Nil))', hidden: true },
    ],
    hints: [
      'Rekurze ti dá dva hotové seznamy, levý a pravý. Zbývá je spojit s hodnotou uprostřed.',
      '<code>append</code> spojuje dva seznamy. Druhý z nich začíná hodnotou <code>v</code> a pokračuje výpisem pravého podstromu.',
      '<code>Node v l r -&gt; append (bstToList l) (Cons v (…))</code>',
    ],
    takeaway: '<code>append levý (Cons v pravý)</code>. Hodnota <code>v</code> není seznam, takže ji do <code>append</code> samotnou dát nejde.',
  },
  {
    id: 'hs-list-to-bst',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'listToBst: strom ze seznamu',
    level: 2,
    core: true,
    given: given(G_TREE, G_BST_INSERT),
    prompt: 'Napiš <code>listToBst lst</code>, která vloží prvky seznamu zleva doprava do prázdného stromu. Použij <code>foldl</code>. Funkci <code>bstInsert</code> máš hotovou.<br>Příklad: <code>listToBst (fromList [5,3])</code> vrátí <code>Node 5 (Node 3 Empty Empty) Empty</code>.',
    starter: hs`listToBst :: Ord a => List a -> Tree a
listToBst lst = undefined`,
    solution: hs`listToBst :: Ord a => List a -> Tree a
listToBst lst = foldl (\tree x -> bstInsert x tree) Empty lst`,
    tests: [
      { expr: 'listToBst (fromList [5,3])', expect: 'Node 5 (Node 3 Empty Empty) Empty' },
      { expr: 'listToBst (Nil :: List Int)', expect: 'Empty' },
      { expr: 'listToBst (fromList [3,5])', expect: 'Node 3 Empty (Node 5 Empty Empty)' },
      { expr: 'listToBst (fromList [2,1,3,2])', expect: 'Node 2 (Node 1 Empty Empty) (Node 3 Empty Empty)', hidden: true },
    ],
    hints: [
      'Akumulátor je strom, který postupně roste. Začíná prázdný.',
      'Lambda u <code>foldl</code> dostane nejdřív strom, potom prvek. <code>bstInsert</code> je chce opačně.',
      '<code>foldl (\\tree x -&gt; bstInsert x tree) … lst</code>',
    ],
    takeaway: 'S <code>foldl</code> je v kořeni první prvek seznamu, s <code>foldr bstInsert Empty lst</code> poslední. Zadání občas chce přesně jednu z variant.',
  },
  {
    id: 'hs-tree-sort',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'treeSort od nuly',
    level: 3,
    core: true,
    given: G_TREE,
    prompt: 'Napiš řazení pomocí vyhledávacího stromu včetně všech pomocných funkcí: <code>append</code>, <code>bstInsert</code> (existující prvek nevkládá znovu), <code>bstToList</code> a <code>treeSort lst</code>. Prvky vkládej do stromu přes <code>foldl</code>. Výsledek je vzestupný a bez opakování.<br>Příklad: <code>treeSort (fromList [3,1,2,3])</code> vrátí <code>Cons 1 (Cons 2 (Cons 3 Nil))</code>.',
    starter: hs`append :: List a -> List a -> List a
append a b = undefined

bstInsert :: Ord a => a -> Tree a -> Tree a
bstInsert x tree = undefined

bstToList :: Tree a -> List a
bstToList tree = undefined

treeSort :: Ord a => List a -> List a
treeSort lst = undefined`,
    solution: given(
      G_APPEND,
      G_BST_INSERT,
      G_BST_TO_LIST,
      hs`treeSort :: Ord a => List a -> List a
treeSort lst = bstToList (foldl (\tree x -> bstInsert x tree) Empty lst)`,
    ),
    tests: [
      { expr: 'treeSort (fromList [3,1,2,3])', expect: 'Cons 1 (Cons 2 (Cons 3 Nil))' },
      { expr: 'treeSort (Nil :: List Int)', expect: 'Nil' },
      { expr: 'bstInsert 1 (Node 2 Empty Empty)', expect: 'Node 2 (Node 1 Empty Empty) Empty' },
      { expr: 'bstToList (Node 2 (Node 1 Empty Empty) Empty)', expect: 'Cons 1 (Cons 2 Nil)' },
      { expr: 'treeSort (fromList "drak")', expect: "Cons 'a' (Cons 'd' (Cons 'k' (Cons 'r' Nil)))", hidden: true },
      { expr: 'treeSort (fromList [4,4])', expect: 'Cons 4 Nil', hidden: true },
    ],
    hints: [
      'Všechny čtyři funkce už jsi psal. Piš je v pořadí ze zadání a po každé si pusť testy.',
      'Samotné <code>treeSort</code> má dva kroky: <code>foldl</code> postaví strom a <code>bstToList</code> ho vypíše.',
      '<code>treeSort lst = bstToList (foldl (\\tree x -&gt; bstInsert x tree) Empty lst)</code>',
    ],
    takeaway: 'Tohle je celá zkoušková skupina úloh na stromy. Cílem je napsat ji bez nápovědy do deseti minut.',
  },
  {
    id: 'hs-bst-min',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'bstMin a bstMax',
    level: 2,
    given: G_TREE,
    prompt: 'Napiš <code>bstMin tree</code> a <code>bstMax tree</code>, které vrátí nejmenší a největší hodnotu vyhledávacího stromu v <code>Just</code>. Pro prázdný strom vrátí <code>Nothing</code>. Neprocházej celý strom.<br>Příklad: <code>bstMin (Node 5 (Node 3 Empty Empty) Empty)</code> vrátí <code>Just 3</code>.',
    starter: hs`bstMin :: Tree a -> Maybe a
bstMin tree = undefined

bstMax :: Tree a -> Maybe a
bstMax tree = undefined`,
    solution: hs`bstMin :: Tree a -> Maybe a
bstMin tree = case tree of
    Empty          -> Nothing
    Node v Empty r -> Just v
    Node v l r     -> bstMin l

bstMax :: Tree a -> Maybe a
bstMax tree = case tree of
    Empty          -> Nothing
    Node v l Empty -> Just v
    Node v l r     -> bstMax r`,
    tests: [
      { expr: 'bstMin (Node 5 (Node 3 Empty Empty) Empty)', expect: 'Just 3' },
      { expr: 'bstMax (Node 5 (Node 3 Empty Empty) Empty)', expect: 'Just 5' },
      { expr: 'bstMin (Empty :: Tree Int)', expect: 'Nothing' },
      { expr: 'bstMax (Node 5 Empty (Node 7 (Node 6 Empty Empty) Empty))', expect: 'Just 7' },
      { expr: 'bstMin (Node 5 (Node 3 Empty (Node 4 Empty Empty)) Empty)', expect: 'Just 3', hidden: true },
      { expr: 'bstMax (Empty :: Tree Int)', expect: 'Nothing', hidden: true },
    ],
    hints: [
      'Menší hodnoty jsou vždy vlevo. Kde tedy leží ta úplně nejmenší?',
      'Jdi doleva, dokud to jde. Uzel bez levého podstromu má vzor <code>Node v Empty r</code> a jeho hodnota je minimum.',
      '<code>Node v Empty r -&gt; Just v</code> a pod tím <code>Node v l r -&gt; bstMin l</code>. Maximum je zrcadlově.',
    ],
    takeaway: 'Konkrétnější vzor musí být nad obecným. Porovnávat hodnoty tu není potřeba, práci udělal tvar stromu.',
  },
  {
    id: 'hs-leaves',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'leaves: hodnoty v listech',
    level: 2,
    given: given(G_TREE, G_APPEND),
    prompt: 'List stromu je uzel, který má oba podstromy prázdné. Napiš <code>leaves tree</code>, která vrátí hodnoty všech listů zleva doprava. Funkci <code>append</code> máš hotovou.<br>Příklad: <code>leaves (Node 5 (Node 3 Empty Empty) (Node 8 Empty Empty))</code> vrátí <code>Cons 3 (Cons 8 Nil)</code>.',
    starter: hs`leaves :: Tree a -> List a
leaves tree = undefined`,
    solution: hs`leaves :: Tree a -> List a
leaves tree = case tree of
    Empty              -> Nil
    Node v Empty Empty -> Cons v Nil
    Node v l r         -> append (leaves l) (leaves r)`,
    tests: [
      { expr: 'leaves (Node 5 (Node 3 Empty Empty) (Node 8 Empty Empty))', expect: 'Cons 3 (Cons 8 Nil)' },
      { expr: 'leaves (Empty :: Tree Int)', expect: 'Nil' },
      { expr: 'leaves (Node 1 Empty Empty)', expect: 'Cons 1 Nil' },
      { expr: 'leaves (Node 1 Empty (Node 2 Empty (Node 3 Empty Empty)))', expect: 'Cons 3 Nil', hidden: true },
      { expr: 'leaves (Node 5 (Node 3 Empty (Node 4 Empty Empty)) (Node 8 Empty Empty))', expect: 'Cons 4 (Cons 8 Nil)', hidden: true },
    ],
    hints: [
      'Od výpisu celého stromu se to liší tím, že hodnotu vnitřního uzlu zahodíš.',
      'Potřebuješ tři řádky: prázdný strom, list a ostatní uzly. List má vzor <code>Node v Empty Empty</code>.',
      '<code>Node v Empty Empty -&gt; Cons v Nil</code> a <code>Node v l r -&gt; append (leaves l) (leaves r)</code>',
    ],
    takeaway: 'Zvláštní tvar uzlu poznáš rovnou vzorem, <code>if</code> není potřeba.',
  },
  {
    id: 'hs-is-bst',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'isBST: je to vyhledávací strom?',
    level: 3,
    given: given(G_TREE, G_APPEND, G_BST_TO_LIST),
    prompt: 'Napiš <code>isBST tree</code>, která ověří, že je strom vyhledávací: vlevo od každého uzlu jsou jen menší hodnoty a vpravo jen větší. Prázdný strom vyhovuje, opakovaná hodnota ne. Napiš si k tomu pomocnou <code>increasing lst</code>, která zjistí, jestli seznam ostře roste. Funkce <code>append</code> a <code>bstToList</code> máš hotové.<br>Příklad: <code>isBST (Node 5 (Node 3 Empty (Node 9 Empty Empty)) Empty)</code> vrátí <code>False</code>, protože 9 je vlevo od 5.',
    starter: hs`increasing :: Ord a => List a -> Bool
increasing lst = undefined

isBST :: Ord a => Tree a -> Bool
isBST tree = undefined`,
    solution: hs`increasing :: Ord a => List a -> Bool
increasing lst = case lst of
    Cons a (Cons b t) -> a < b && increasing (Cons b t)
    _                 -> True

isBST :: Ord a => Tree a -> Bool
isBST tree = increasing (bstToList tree)`,
    tests: [
      { expr: 'isBST (Node 5 (Node 3 Empty (Node 9 Empty Empty)) Empty)', expect: 'False' },
      { expr: 'isBST (Node 5 (Node 3 Empty Empty) (Node 8 Empty Empty))', expect: 'True' },
      { expr: 'isBST (Empty :: Tree Int)', expect: 'True' },
      { expr: 'increasing (fromList [1,2,2])', expect: 'False' },
      { expr: 'isBST (Node 5 (Node 5 Empty Empty) Empty)', expect: 'False', hidden: true },
      { expr: 'isBST (Node 5 (Node 8 Empty Empty) Empty)', expect: 'False', hidden: true },
    ],
    hints: [
      'Co víš o seznamu, který vypíše <code>bstToList</code> ze správného stromu?',
      'Vypiš strom do seznamu a ověř, že ostře roste. <code>increasing</code> je <code>isSorted</code> s <code>&lt;</code> místo <code>&lt;=</code>.',
      '<code>isBST tree = increasing (bstToList tree)</code>',
    ],
    takeaway: 'Porovnat uzel jen s jeho přímými potomky nestačí, chybu o patro níž nenajdeš. Přes výpis do seznamu je to na dva řádky.',
  },
  {
    id: 'hs-count-tree',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'Strom s počtem výskytů',
    level: 3,
    given: given(
      hs`-- uzel: hodnota, počet výskytů, levý a pravý podstrom
data CTree a = CEmpty | CNode a Int (CTree a) (CTree a)
    deriving (Show)`,
      G_APPEND,
    ),
    prompt: 'Uzel tohoto vyhledávacího stromu si pamatuje i počet výskytů své hodnoty. Napiš <code>ctInsert x tree</code>, která vloží <code>x</code> s počtem 1, a když tam už je, zvýší jeho počet o 1. Potom napiš <code>ctToList tree</code>, která vrátí dvojice (hodnota, počet) seřazené podle hodnoty. Funkci <code>append</code> máš hotovou.<br>Příklad: <code>ctInsert 5 (CNode 5 1 CEmpty CEmpty)</code> vrátí <code>CNode 5 2 CEmpty CEmpty</code>.',
    starter: hs`ctInsert :: Ord a => a -> CTree a -> CTree a
ctInsert x tree = undefined

ctToList :: CTree a -> List (a, Int)
ctToList tree = undefined`,
    solution: hs`ctInsert :: Ord a => a -> CTree a -> CTree a
ctInsert x tree = case tree of
    CEmpty        -> CNode x 1 CEmpty CEmpty
    CNode v n l r ->
        if x == v
            then CNode v (n + 1) l r
            else if x < v
                then CNode v n (ctInsert x l) r
                else CNode v n l (ctInsert x r)

ctToList :: CTree a -> List (a, Int)
ctToList tree = case tree of
    CEmpty        -> Nil
    CNode v n l r -> append (ctToList l) (Cons (v, n) (ctToList r))`,
    tests: [
      { expr: 'ctInsert 5 (CNode 5 1 CEmpty CEmpty)', expect: 'CNode 5 2 CEmpty CEmpty' },
      { expr: 'ctInsert 5 CEmpty', expect: 'CNode 5 1 CEmpty CEmpty' },
      { expr: 'ctInsert 3 (CNode 5 2 CEmpty CEmpty)', expect: 'CNode 5 2 (CNode 3 1 CEmpty CEmpty) CEmpty' },
      { expr: 'ctToList (CNode 5 2 (CNode 3 1 CEmpty CEmpty) CEmpty)', expect: 'Cons (3,1) (Cons (5,2) Nil)' },
      { expr: 'ctToList (CEmpty :: CTree Int)', expect: 'Nil', hidden: true },
      { expr: 'ctToList (foldl (\\tree x -> ctInsert x tree) CEmpty (fromList "abcab"))', expect: "Cons ('a',2) (Cons ('b',2) (Cons ('c',1) Nil))", hidden: true },
    ],
    hints: [
      'Jsou to <code>bstInsert</code> a <code>bstToList</code>, jen má uzel o jednu položku víc.',
      'Vzor je <code>CNode v n l r</code>. Při shodě vrať tentýž uzel s <code>n + 1</code>, při sestupu nech <code>n</code> beze změny.',
      '<code>if x == v then CNode v (n + 1) l r else …</code>, do výpisu dávej <code>Cons (v, n) (ctToList r)</code>.',
    ],
    takeaway: 'Když zadání změní typ stromu, kostra zůstává. Projdi všechna místa, kde stavíš uzel, a doplň novou položku.',
  },
]

// ---------------------------------------------------------------------------
// Mock exams: 22 points each, tasks build on each other. Nothing from an earlier task is given for free,
// the starter only has a slot for it.

const mockA: HaskellTask[] = [
  {
    id: 'hs-mock-a1',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'foldr a countIf',
    level: 2,
    mock: 'A',
    points: 5,
    omit: ['foldr'],
    prompt: 'Napiš funkci vyššího řádu <code>foldr f z lst</code> (skládání zprava). Pak napiš <code>countIf p lst</code>, která spočítá prvky, pro které <code>p</code> vrátí <code>True</code>. Pro plný počet bodů ať <code>countIf</code> jen zavolá <code>foldr</code> s vhodnými argumenty.<br>Příklad: <code>countIf (\\x -&gt; x &gt; 2) (fromList [1,3,5])</code> vrátí <code>2</code>.',
    starter: hs`foldr :: (a -> b -> b) -> b -> List a -> b
foldr f z lst = undefined

countIf :: (a -> Bool) -> List a -> Int
countIf p lst = undefined`,
    solution: hs`foldr :: (a -> b -> b) -> b -> List a -> b
foldr f z lst = case lst of
    Nil      -> z
    Cons h t -> f h (foldr f z t)

countIf :: (a -> Bool) -> List a -> Int
countIf p lst = foldr (\h acc -> if p h then acc + 1 else acc) 0 lst`,
    tests: [
      { expr: 'countIf (\\x -> x > 2) (fromList [1,3,5])', expect: '2' },
      { expr: 'foldr (\\h acc -> h - acc) 1 (fromList [9,3])', expect: '7' },
      { expr: 'countIf (\\x -> x > 2) Nil', expect: '0' },
      { expr: 'foldr (\\h acc -> Cons h acc) Nil (fromList [1,2])', expect: 'Cons 1 (Cons 2 Nil)', hidden: true },
      { expr: "countIf (\\c -> c == 'o') (fromList \"okolo\")", expect: '3', hidden: true },
    ],
    hints: [
      'Pro prázdný seznam vrací <code>foldr</code> hodnotu <code>z</code>. V druhém řádku volá <code>f</code> na první prvek a na složený zbytek.',
      'V <code>countIf</code> je start 0 a lambda vrací buď <code>acc + 1</code>, nebo <code>acc</code>.',
      '<code>Cons h t -&gt; f h (foldr f z t)</code>, <code>foldr (\\h acc -&gt; if p h then … else …) 0 lst</code>',
    ],
    takeaway: '<code>count</code> s konkrétním prvkem je zvláštní případ: <code>countIf (\\h -&gt; h == x) lst</code>.',
  },
  {
    id: 'hs-mock-a2',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'flatten: seznam seznamů do jednoho',
    level: 2,
    mock: 'A',
    points: 4,
    prompt: 'Napiš <code>append a b</code>, která spojí dva seznamy, a <code>flatten lst</code>, která ze seznamu seznamů udělá jeden seznam. Pro plný počet bodů ať <code>flatten</code> jen zavolá <code>foldr</code> (je v šabloně). Pro prázdný seznam vrátí <code>Nil</code>.<br>Příklad: <code>flatten (Cons (fromList [1,2]) (Cons (fromList [3]) Nil))</code> vrátí <code>Cons 1 (Cons 2 (Cons 3 Nil))</code>.',
    starter: hs`append :: List a -> List a -> List a
append a b = undefined

flatten :: List (List a) -> List a
flatten lst = undefined`,
    solution: given(
      G_APPEND,
      hs`flatten :: List (List a) -> List a
flatten lst = foldr (\h acc -> append h acc) Nil lst`,
    ),
    tests: [
      { expr: 'flatten (Cons (fromList [1,2]) (Cons (fromList [3]) Nil))', expect: 'Cons 1 (Cons 2 (Cons 3 Nil))' },
      { expr: 'append (fromList [1]) (fromList [2,3])', expect: 'Cons 1 (Cons 2 (Cons 3 Nil))' },
      { expr: 'flatten (Nil :: List (List Int))', expect: 'Nil' },
      { expr: 'flatten (Cons Nil (Cons (fromList [7]) (Cons Nil Nil)))', expect: 'Cons 7 Nil', hidden: true },
      { expr: 'flatten (Cons (fromList "ab") (Cons (fromList "c") Nil))', expect: "Cons 'a' (Cons 'b' (Cons 'c' Nil))", hidden: true },
    ],
    hints: [
      'Prvek <code>h</code> je tady sám seznam. Akumulátor je už spojený zbytek.',
      'Start je <code>Nil</code> a dva seznamy spojí <code>append</code>.',
      '<code>foldr (\\h acc -&gt; append h acc) Nil lst</code>',
    ],
    takeaway: 'Když je prvkem seznam, nestačí <code>Cons h acc</code>. Seznamy se spojují přes <code>append</code>.',
  },
  {
    id: 'hs-mock-a3',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'put: strom jako slovník',
    level: 2,
    mock: 'A',
    points: 5,
    given: G_TREE,
    prompt: 'Vyhledávací strom s dvojicemi (klíč, hodnota) slouží jako slovník. Uspořádaný je podle klíčů, každý klíč je v něm jednou. Napiš <code>put k v tree</code>, která přidá klíč <code>k</code> s hodnotou <code>v</code>. Když tam klíč už je, jeho hodnotu přepíše.<br>Příklad: <code>put 2 \'b\' (Node (5,\'a\') Empty Empty)</code> vrátí <code>Node (5,\'a\') (Node (2,\'b\') Empty Empty) Empty</code>.',
    starter: hs`put :: Ord k => k -> v -> Tree (k, v) -> Tree (k, v)
put k v tree = undefined`,
    solution: hs`put :: Ord k => k -> v -> Tree (k, v) -> Tree (k, v)
put k v tree = case tree of
    Empty             -> Node (k, v) Empty Empty
    Node (k2, v2) l r ->
        if k == k2
            then Node (k, v) l r
            else if k < k2
                then Node (k2, v2) (put k v l) r
                else Node (k2, v2) l (put k v r)`,
    tests: [
      { expr: "put 2 'b' (Node (5,'a') Empty Empty)", expect: "Node (5,'a') (Node (2,'b') Empty Empty) Empty" },
      { expr: "put 1 'x' Empty", expect: "Node (1,'x') Empty Empty" },
      { expr: "put 5 'z' (Node (5,'a') Empty (Node (6,'b') Empty Empty))", expect: "Node (5,'z') Empty (Node (6,'b') Empty Empty)" },
      { expr: "put 6 'z' (Node (5,'a') Empty (Node (6,'b') Empty Empty))", expect: "Node (5,'a') Empty (Node (6,'z') Empty Empty)", hidden: true },
      { expr: "put 7 'c' (Node (5,'a') Empty (Node (6,'b') Empty Empty))", expect: "Node (5,'a') Empty (Node (6,'b') Empty (Node (7,'c') Empty Empty))", hidden: true },
    ],
    hints: [
      'Je to <code>bstInsert</code>, kde má uzel místo hodnoty dvojici a porovnávají se jen klíče.',
      'Vzor uzlu je <code>Node (k2, v2) l r</code>. Při shodě klíčů vrať uzel s novou dvojicí a stejnými podstromy.',
      '<code>if k == k2 then Node (k, v) l r else if k &lt; k2 then Node (k2, v2) (put k v l) r else …</code>',
    ],
    takeaway: 'Při přepisu nezapomeň vrátit oba podstromy <code>l</code> a <code>r</code>, jinak smažeš půl slovníku.',
  },
  {
    id: 'hs-mock-a4',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'fromPairs: slovník ze seznamu',
    level: 2,
    mock: 'A',
    points: 3,
    given: G_TREE,
    prompt: 'Napiš <code>fromPairs lst</code>, která ze seznamu dvojic (klíč, hodnota) postaví slovník vkládáním zleva doprava. U opakovaného klíče platí poslední hodnota. Pro plný počet bodů použij <code>foldl</code>. Funkci <code>put</code> si zkopíruj z předchozí úlohy.<br>Příklad: <code>fromPairs (fromList [(1,\'a\'),(1,\'b\')])</code> vrátí <code>Node (1,\'b\') Empty Empty</code>.',
    starter: hs`-- sem vlož svoje put
put :: Ord k => k -> v -> Tree (k, v) -> Tree (k, v)
put k v tree = undefined

fromPairs :: Ord k => List (k, v) -> Tree (k, v)
fromPairs lst = undefined`,
    solution: hs`put :: Ord k => k -> v -> Tree (k, v) -> Tree (k, v)
put k v tree = case tree of
    Empty             -> Node (k, v) Empty Empty
    Node (k2, v2) l r ->
        if k == k2
            then Node (k, v) l r
            else if k < k2
                then Node (k2, v2) (put k v l) r
                else Node (k2, v2) l (put k v r)

fromPairs :: Ord k => List (k, v) -> Tree (k, v)
fromPairs lst = foldl (\tree (k, v) -> put k v tree) Empty lst`,
    tests: [
      { expr: "fromPairs (fromList [(1,'a'),(1,'b')])", expect: "Node (1,'b') Empty Empty" },
      { expr: "fromPairs (fromList [(4,'x'),(2,'y')])", expect: "Node (4,'x') (Node (2,'y') Empty Empty) Empty" },
      { expr: 'fromPairs (Nil :: List (Int, Char))', expect: 'Empty' },
      { expr: "fromPairs (fromList [(2,'a'),(3,'b'),(1,'c')])", expect: "Node (2,'a') (Node (1,'c') Empty Empty) (Node (3,'b') Empty Empty)", hidden: true },
    ],
    hints: [
      'Akumulátor je strom, začíná prázdný. Každá dvojice se do něj vloží.',
      'Lambda u <code>foldl</code> dostane strom a dvojici. Dvojici rozeber rovnou v argumentu.',
      '<code>foldl (\\tree (k, v) -&gt; put k v tree) Empty lst</code>',
    ],
    takeaway: 'Dvojice jde v lambdě rozebrat přímo: <code>\\tree (k, v) -&gt; …</code>.',
  },
  {
    id: 'hs-mock-a5',
    lesson: 'hs-bst',
    kind: 'haskell',
    title: 'between: výpis části slovníku',
    level: 2,
    mock: 'A',
    points: 5,
    given: G_TREE,
    prompt: 'Napiš <code>between lo hi tree</code>, která ze slovníku vrátí seznam dvojic s klíčem od <code>lo</code> do <code>hi</code> včetně, seřazený vzestupně podle klíče. Funkci <code>append</code> si zkopíruj z dřívější úlohy. Další pomocné funkce si můžeš přidat.<br>Příklad: <code>between 1 2 (Node (2,\'b\') (Node (1,\'a\') Empty Empty) (Node (3,\'c\') Empty Empty))</code> vrátí <code>Cons (1,\'a\') (Cons (2,\'b\') Nil)</code>.',
    starter: hs`-- sem vlož svoje append
append :: List a -> List a -> List a
append a b = undefined

between :: Ord k => k -> k -> Tree (k, v) -> List (k, v)
between lo hi tree = undefined`,
    solution: given(
      G_APPEND,
      G_BST_TO_LIST,
      hs`between :: Ord k => k -> k -> Tree (k, v) -> List (k, v)
between lo hi tree = filter (\(k, v) -> lo <= k && k <= hi) (bstToList tree)`,
    ),
    tests: [
      { expr: "between 1 2 (Node (2,'b') (Node (1,'a') Empty Empty) (Node (3,'c') Empty Empty))", expect: "Cons (1,'a') (Cons (2,'b') Nil)" },
      { expr: "between 7 9 (Node (2,'b') Empty Empty)", expect: 'Nil' },
      { expr: 'between 1 2 (Empty :: Tree (Int, Char))', expect: 'Nil' },
      { expr: "between 2 9 (Node (2,'b') (Node (1,'a') Empty Empty) (Node (3,'c') Empty Empty))", expect: "Cons (2,'b') (Cons (3,'c') Nil)", hidden: true },
      { expr: "between 0 9 (Node (5,'e') (Node (2,'b') Empty (Node (4,'d') Empty Empty)) Empty)", expect: "Cons (2,'b') (Cons (4,'d') (Cons (5,'e') Nil))", hidden: true },
    ],
    hints: [
      'Rozděl si to na dva kroky: vypsat celý strom seřazeně a vybrat, co patří do rozsahu.',
      'Napiš si <code>bstToList</code> (levý, uzel, pravý). Výběr udělá <code>filter</code> s lambdou, která rozebere dvojici.',
      '<code>filter (\\(k, v) -&gt; lo &lt;= k &amp;&amp; k &lt;= hi) (bstToList tree)</code>',
    ],
    takeaway: 'Podmínku „mezi“ piš jako dvě porovnání spojená přes <code>&amp;&amp;</code>. Zápis <code>lo &lt;= k &lt;= hi</code> v Haskellu nejde.',
  },
]

const mockB: HaskellTask[] = [
  {
    id: 'hs-mock-b1',
    lesson: 'hs-maybe',
    kind: 'haskell',
    title: 'safeDiv a andThen',
    level: 2,
    mock: 'B',
    points: 4,
    prompt: 'Napiš <code>safeDiv a b</code>, která celočíselně vydělí <code>a</code> číslem <code>b</code> a výsledek vrátí v <code>Just</code>. Při dělení nulou vrátí <code>Nothing</code>. Pak napiš <code>andThen mx f</code>, která hodnotu z <code>Just</code> předá funkci <code>f</code>. Funkce <code>f</code> sama vrací <code>Maybe</code>. Pro <code>Nothing</code> je výsledek <code>Nothing</code>.<br>Příklad: <code>andThen (safeDiv 100 5) (\\x -&gt; safeDiv x 2)</code> vrátí <code>Just 10</code>.',
    starter: hs`safeDiv :: Int -> Int -> Maybe Int
safeDiv a b = undefined

andThen :: Maybe a -> (a -> Maybe b) -> Maybe b
andThen mx f = undefined`,
    solution: hs`safeDiv :: Int -> Int -> Maybe Int
safeDiv a b = if b == 0 then Nothing else Just (div a b)

andThen :: Maybe a -> (a -> Maybe b) -> Maybe b
andThen mx f = case mx of
    Nothing -> Nothing
    Just x  -> f x`,
    tests: [
      { expr: 'andThen (safeDiv 100 5) (\\x -> safeDiv x 2)', expect: 'Just 10' },
      { expr: 'safeDiv 7 2', expect: 'Just 3' },
      { expr: 'safeDiv 7 0', expect: 'Nothing' },
      { expr: 'andThen (safeDiv 1 0) (\\x -> safeDiv x 2)', expect: 'Nothing' },
      { expr: 'andThen (Just 8) (\\x -> safeDiv x 0)', expect: 'Nothing', hidden: true },
      { expr: 'andThen (Just 3) (\\x -> Just (x > 1))', expect: 'Just True', hidden: true },
    ],
    hints: [
      '<code>safeDiv</code> je jedno <code>if</code>. <code>andThen</code> je <code>lift</code> s malým rozdílem.',
      'Výsledek <code>f x</code> už je <code>Maybe b</code>, takže ho znovu nebalíš.',
      '<code>Just x -&gt; f x</code>',
    ],
    takeaway: 'Podívej se na typ <code>f</code>. Když vrací <code>b</code>, výsledek zabalíš. Když vrací <code>Maybe b</code>, vrátíš ho rovnou.',
  },
  {
    id: 'hs-mock-b2',
    lesson: 'hs-maybe',
    kind: 'haskell',
    title: 'selectMax s Maybe',
    level: 2,
    mock: 'B',
    points: 4,
    prompt: 'Napiš <code>selectMax lst</code>, která vrátí největší prvek seznamu v <code>Just</code>. Pro prázdný seznam vrátí <code>Nothing</code>.<br>Příklad: <code>selectMax (fromList [2,7,4])</code> vrátí <code>Just 7</code>.',
    starter: hs`selectMax :: Ord a => List a -> Maybe a
selectMax lst = undefined`,
    solution: hs`selectMax :: Ord a => List a -> Maybe a
selectMax lst = case lst of
    Nil      -> Nothing
    Cons h t -> case selectMax t of
        Nothing -> Just h
        Just m  -> if h > m then Just h else Just m`,
    tests: [
      { expr: 'selectMax (fromList [2,7,4])', expect: 'Just 7' },
      { expr: 'selectMax (Nil :: List Int)', expect: 'Nothing' },
      { expr: 'selectMax (fromList [-3])', expect: 'Just (-3)' },
      { expr: 'selectMax (fromList [9,1,9])', expect: 'Just 9', hidden: true },
      { expr: 'selectMax (fromList "zlato")', expect: "Just 'z'", hidden: true },
    ],
    hints: [
      'Zeptej se rekurzí na maximum zbytku a rozeber odpověď.',
      'Když má zbytek <code>Nothing</code>, je největší <code>h</code>. Jinak vrať větší z <code>h</code> a <code>m</code>.',
      '<code>case selectMax t of</code>, řádky <code>Nothing -&gt; Just h</code> a <code>Just m -&gt; if h &gt; m then … else …</code>',
    ],
    takeaway: 'Pro záporná čísla nejde začít od nuly. Proto rozebíráš <code>Nothing</code> zvlášť.',
  },
  {
    id: 'hs-mock-b3',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'delBy: smaž první vyhovující prvek',
    level: 2,
    mock: 'B',
    points: 4,
    prompt: 'Napiš <code>delBy p lst</code>, která smaže první prvek, pro který <code>p</code> vrátí <code>True</code>. Ostatní prvky nechá. Když žádný nevyhovuje, vrátí seznam beze změny.<br>Příklad: <code>delBy (\\x -&gt; x &gt; 1) (fromList [1,2,3])</code> vrátí <code>Cons 1 (Cons 3 Nil)</code>.',
    starter: hs`delBy :: (a -> Bool) -> List a -> List a
delBy p lst = undefined`,
    solution: hs`delBy :: (a -> Bool) -> List a -> List a
delBy p lst = case lst of
    Nil      -> Nil
    Cons h t -> if p h then t else Cons h (delBy p t)`,
    tests: [
      { expr: 'delBy (\\x -> x > 1) (fromList [1,2,3])', expect: 'Cons 1 (Cons 3 Nil)' },
      { expr: 'delBy (\\x -> x > 5) (fromList [1,2])', expect: 'Cons 1 (Cons 2 Nil)' },
      { expr: 'delBy (\\x -> x > 1) Nil', expect: 'Nil' },
      { expr: 'delBy (\\x -> x == 4) (fromList [4,4])', expect: 'Cons 4 Nil', hidden: true },
    ],
    hints: [
      'Je to <code>del</code>, kde místo porovnání s prvkem zavoláš <code>p</code>.',
      'Po prvním úspěchu vrať zbytek <code>t</code> a dál nehledej.',
      '<code>if p h then t else Cons h (delBy p t)</code>',
    ],
    takeaway: '<code>filter</code> by smazal všechny vyhovující prvky, tady máš smazat jen první.',
  },
  {
    id: 'hs-mock-b4',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'secondMax: druhá největší hodnota',
    level: 2,
    mock: 'B',
    points: 5,
    prompt: 'Napiš <code>secondMax lst</code>, která vrátí druhou největší hodnotu v <code>Just</code>. Opakované výskyty největší hodnoty se nepočítají. Když v seznamu nejsou aspoň dvě různé hodnoty, vrátí <code>Nothing</code>. Funkci <code>selectMax</code> si zkopíruj z dřívější úlohy, <code>filter</code> použít smíš.<br>Příklad: <code>secondMax (fromList [5,1,5,3])</code> vrátí <code>Just 3</code>.',
    starter: hs`-- sem vlož svoje selectMax
selectMax :: Ord a => List a -> Maybe a
selectMax lst = undefined

secondMax :: Ord a => List a -> Maybe a
secondMax lst = undefined`,
    solution: hs`selectMax :: Ord a => List a -> Maybe a
selectMax lst = case lst of
    Nil      -> Nothing
    Cons h t -> case selectMax t of
        Nothing -> Just h
        Just m  -> if h > m then Just h else Just m

secondMax :: Ord a => List a -> Maybe a
secondMax lst = case selectMax lst of
    Nothing -> Nothing
    Just m  -> selectMax (filter (\x -> x /= m) lst)`,
    tests: [
      { expr: 'secondMax (fromList [5,1,5,3])', expect: 'Just 3' },
      { expr: 'secondMax (fromList [4,4])', expect: 'Nothing' },
      { expr: 'secondMax (Nil :: List Int)', expect: 'Nothing' },
      { expr: 'secondMax (fromList [1,2])', expect: 'Just 1' },
      { expr: 'secondMax (fromList [-1,-5,-3])', expect: 'Just (-3)', hidden: true },
      { expr: 'secondMax (fromList [8])', expect: 'Nothing', hidden: true },
    ],
    hints: [
      'Najdi maximum, zbav se všech jeho výskytů a najdi maximum znovu.',
      'Rozeber <code>selectMax lst</code>. Všechny výskyty <code>m</code> odstraní <code>filter</code> s podmínkou <code>x /= m</code>.',
      '<code>Just m -&gt; selectMax (filter (\\x -&gt; x /= m) lst)</code>',
    ],
    takeaway: 'Krajní případy vyřeší druhé volání <code>selectMax</code> samo, protože pro prázdný seznam vrací <code>Nothing</code>.',
  },
  {
    id: 'hs-mock-b5',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'sortDesc: select sort sestupně',
    level: 2,
    mock: 'B',
    points: 5,
    prompt: 'Napiš <code>sortDesc lst</code>, která seřadí seznam sestupně algoritmem select sort: najde největší prvek, jeden jeho výskyt smaže, zbytek seřadí a největší dá na začátek. Opakované prvky zůstanou. Funkce <code>selectMax</code> a <code>delBy</code> si zkopíruj z dřívějších úloh.<br>Příklad: <code>sortDesc (fromList [1,3,2,3])</code> vrátí <code>Cons 3 (Cons 3 (Cons 2 (Cons 1 Nil)))</code>.',
    starter: hs`-- sem vlož svoje selectMax a delBy
selectMax :: Ord a => List a -> Maybe a
selectMax lst = undefined

delBy :: (a -> Bool) -> List a -> List a
delBy p lst = undefined

sortDesc :: Ord a => List a -> List a
sortDesc lst = undefined`,
    solution: hs`selectMax :: Ord a => List a -> Maybe a
selectMax lst = case lst of
    Nil      -> Nothing
    Cons h t -> case selectMax t of
        Nothing -> Just h
        Just m  -> if h > m then Just h else Just m

delBy :: (a -> Bool) -> List a -> List a
delBy p lst = case lst of
    Nil      -> Nil
    Cons h t -> if p h then t else Cons h (delBy p t)

sortDesc :: Ord a => List a -> List a
sortDesc lst = case selectMax lst of
    Nothing -> Nil
    Just m  -> Cons m (sortDesc (delBy (\x -> x == m) lst))`,
    tests: [
      { expr: 'sortDesc (fromList [1,3,2,3])', expect: 'Cons 3 (Cons 3 (Cons 2 (Cons 1 Nil)))' },
      { expr: 'sortDesc (Nil :: List Int)', expect: 'Nil' },
      { expr: 'sortDesc (fromList [6])', expect: 'Cons 6 Nil' },
      { expr: 'sortDesc (fromList [-2,0,-7])', expect: 'Cons 0 (Cons (-2) (Cons (-7) Nil))', hidden: true },
      { expr: 'sortDesc (fromList "abc")', expect: "Cons 'c' (Cons 'b' (Cons 'a' Nil))", hidden: true },
    ],
    hints: [
      'Rozeber výsledek <code>selectMax lst</code>. <code>Nothing</code> znamená prázdný seznam.',
      'Smazat jeden výskyt <code>m</code> umí <code>delBy</code> s podmínkou, že se prvek rovná <code>m</code>.',
      '<code>Just m -&gt; Cons m (sortDesc (delBy (\\x -&gt; x == m) lst))</code>',
    ],
    takeaway: 'Od vzestupného select sortu se liší jen tím, co hledáš. Tvar hlavní funkce je stejný.',
  },
]

const SPLIT_AT = hs`splitAt :: Int -> List a -> (List a, List a)
splitAt n lst = case lst of
    Nil      -> (Nil, Nil)
    Cons h t ->
        if n <= 0
            then (Nil, lst)
            else
                let
                    (l, r) = splitAt (n - 1) t
                in
                    (Cons h l, r)`

const MERGE_BY = hs`mergeBy :: (a -> a -> Bool) -> List a -> List a -> List a
mergeBy cmp a b = case (a, b) of
    (Nil, _)                 -> b
    (_, Nil)                 -> a
    (Cons h1 t1, Cons h2 t2) ->
        if cmp h1 h2
            then Cons h1 (mergeBy cmp t1 b)
            else Cons h2 (mergeBy cmp a t2)`

const SORT_BY = hs`sortBy :: (a -> a -> Bool) -> List a -> List a
sortBy cmp lst = case lst of
    Nil        -> Nil
    Cons h Nil -> lst
    _          ->
        let
            (l, r) = splitAt (div (length lst) 2) lst
        in
            mergeBy cmp (sortBy cmp l) (sortBy cmp r)`

const mockC: HaskellTask[] = [
  {
    id: 'hs-mock-c1',
    lesson: 'hs-fold',
    kind: 'haskell',
    title: 'zipWith: dva seznamy funkcí do jednoho',
    level: 2,
    mock: 'C',
    points: 4,
    prompt: 'Napiš funkci vyššího řádu <code>zipWith f a b</code>, která vezme prvky dvou seznamů na stejných pozicích a spojí je funkcí <code>f</code>. Když je jeden seznam kratší, přebytečné prvky druhého zahodí.<br>Příklad: <code>zipWith (+) (fromList [1,2]) (fromList [10,20,30])</code> vrátí <code>Cons 11 (Cons 22 Nil)</code>.',
    starter: hs`zipWith :: (a -> b -> c) -> List a -> List b -> List c
zipWith f a b = undefined`,
    solution: hs`zipWith :: (a -> b -> c) -> List a -> List b -> List c
zipWith f a b = case (a, b) of
    (Cons h1 t1, Cons h2 t2) -> Cons (f h1 h2) (zipWith f t1 t2)
    _                        -> Nil`,
    tests: [
      { expr: 'zipWith (+) (fromList [1,2]) (fromList [10,20,30])', expect: 'Cons 11 (Cons 22 Nil)' },
      { expr: 'zipWith (+) Nil (fromList [1])', expect: 'Nil' },
      { expr: "zipWith (\\x y -> (x, y)) (fromList [1,2]) (fromList \"ab\")", expect: "Cons (1,'a') (Cons (2,'b') Nil)" },
      { expr: 'zipWith (\\x y -> x > y) (fromList [3,1]) (fromList [2,2])', expect: 'Cons True (Cons False Nil)', hidden: true },
      { expr: 'zipWith (\\x y -> x - y) (fromList [5,6]) (fromList [1])', expect: 'Cons 4 Nil', hidden: true },
    ],
    hints: [
      'Procházíš dva seznamy najednou, takže rozebírej dvojici <code>(a, b)</code>.',
      'Pokračuješ jen tehdy, když mají oba první prvek. Ve všech ostatních případech je výsledek <code>Nil</code>.',
      '<code>(Cons h1 t1, Cons h2 t2) -&gt; Cons (f h1 h2) (zipWith f t1 t2)</code>',
    ],
    takeaway: 'Když mají všechny ostatní případy stejný výsledek, stačí jeden řádek s <code>_</code>.',
  },
  {
    id: 'hs-mock-c2',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'splitAt: rozděl na daném místě',
    level: 2,
    mock: 'C',
    points: 4,
    prompt: 'Napiš <code>splitAt n lst</code>, která vrátí dvojici: prvních <code>n</code> prvků a zbytek. Když je seznam kratší než <code>n</code>, je celý v první části a druhá je <code>Nil</code>. Pro <code>n</code> rovné 0 je první část <code>Nil</code>.<br>Příklad: <code>splitAt 1 (fromList [7,8,9])</code> vrátí <code>(Cons 7 Nil,Cons 8 (Cons 9 Nil))</code>.',
    starter: hs`splitAt :: Int -> List a -> (List a, List a)
splitAt n lst = undefined`,
    solution: SPLIT_AT,
    tests: [
      { expr: 'splitAt 1 (fromList [7,8,9])', expect: '(Cons 7 Nil,Cons 8 (Cons 9 Nil))' },
      { expr: 'splitAt 0 (fromList [7,8])', expect: '(Nil,Cons 7 (Cons 8 Nil))' },
      { expr: 'splitAt 3 (Nil :: List Int)', expect: '(Nil,Nil)' },
      { expr: 'splitAt 5 (fromList [1,2])', expect: '(Cons 1 (Cons 2 Nil),Nil)', hidden: true },
      { expr: 'splitAt 2 (fromList "auto")', expect: "(Cons 'a' (Cons 'u' Nil),Cons 't' (Cons 'o' Nil))", hidden: true },
    ],
    hints: [
      'Jedna možnost je napsat si <code>take</code> a <code>drop</code> a vrátit jejich výsledky jako dvojici.',
      'Druhá možnost je jedna rekurze. V <code>let</code> rozděl zbytek přes <code>splitAt (n - 1) t</code> a <code>h</code> přidej k první části.',
      'Pro <code>n &lt;= 0</code> vrať <code>(Nil, lst)</code>, jinak <code>let (l, r) = splitAt (n - 1) t in (Cons h l, r)</code>',
    ],
    takeaway: 'Výsledek typu dvojice vracej ve všech větvích, i pro prázdný seznam: <code>(Nil, Nil)</code>.',
  },
  {
    id: 'hs-mock-c3',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'mergeBy: slévání s vlastním porovnáním',
    level: 2,
    mock: 'C',
    points: 5,
    prompt: 'Napiš <code>mergeBy cmp a b</code>, která slije dva seřazené seznamy do jednoho. Pořadí určuje funkce <code>cmp</code>: když <code>cmp x y</code> vrátí <code>True</code>, patří <code>x</code> před <code>y</code>. Oba vstupy jsou podle ní už seřazené. Všechny prvky zůstanou.<br>Příklad: <code>mergeBy (\\x y -&gt; x &gt;= y) (fromList [5,1]) (fromList [4,2])</code> vrátí <code>Cons 5 (Cons 4 (Cons 2 (Cons 1 Nil)))</code>.',
    starter: hs`mergeBy :: (a -> a -> Bool) -> List a -> List a -> List a
mergeBy cmp a b = undefined`,
    solution: MERGE_BY,
    tests: [
      { expr: 'mergeBy (\\x y -> x >= y) (fromList [5,1]) (fromList [4,2])', expect: 'Cons 5 (Cons 4 (Cons 2 (Cons 1 Nil)))' },
      { expr: 'mergeBy (\\x y -> x <= y) (fromList [1,3]) (fromList [2,3])', expect: 'Cons 1 (Cons 2 (Cons 3 (Cons 3 Nil)))' },
      { expr: 'mergeBy (\\x y -> x <= y) Nil (fromList [1])', expect: 'Cons 1 Nil' },
      { expr: 'mergeBy (\\x y -> x <= y) (fromList [1,2]) Nil', expect: 'Cons 1 (Cons 2 Nil)', hidden: true },
      { expr: "mergeBy (\\(a, _) (b, _) -> a <= b) (fromList [(1,'x')]) (fromList [(0,'y'),(2,'z')])", expect: "Cons (0,'y') (Cons (1,'x') (Cons (2,'z') Nil))", hidden: true },
    ],
    hints: [
      'Je to <code>merge</code>, kde místo <code>h1 &lt;= h2</code> stojí volání <code>cmp</code>.',
      'Funkci <code>cmp</code> musíš poslat i do rekurzivních volání jako první argument.',
      '<code>if cmp h1 h2 then Cons h1 (mergeBy cmp t1 b) else Cons h2 (mergeBy cmp a t2)</code>',
    ],
    takeaway: 'Porovnání jako argument udělá z jednoho řazení všechna. V typu pak není <code>Ord a =&gt;</code>, protože <code>&lt;=</code> sám nepoužíváš.',
  },
  {
    id: 'hs-mock-c4',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'sortBy: merge sort s vlastním porovnáním',
    level: 3,
    mock: 'C',
    points: 6,
    prompt: 'Napiš <code>sortBy cmp lst</code>, která seřadí seznam algoritmem merge sort podle funkce <code>cmp</code> (význam stejný jako v předchozí úloze). Rozděl ho v polovině, obě části seřaď a slij. Funkce <code>splitAt</code> a <code>mergeBy</code> si zkopíruj z předchozích úloh, <code>length</code> si napiš.<br>Příklad: <code>sortBy (\\x y -&gt; x &gt;= y) (fromList [2,9,4])</code> vrátí <code>Cons 9 (Cons 4 (Cons 2 Nil))</code>.',
    starter: hs`-- sem vlož svoje splitAt a mergeBy
splitAt :: Int -> List a -> (List a, List a)
splitAt n lst = undefined

mergeBy :: (a -> a -> Bool) -> List a -> List a -> List a
mergeBy cmp a b = undefined

length :: List a -> Int
length lst = undefined

sortBy :: (a -> a -> Bool) -> List a -> List a
sortBy cmp lst = undefined`,
    solution: given(SPLIT_AT, MERGE_BY, G_LENGTH, SORT_BY),
    tests: [
      { expr: 'sortBy (\\x y -> x >= y) (fromList [2,9,4])', expect: 'Cons 9 (Cons 4 (Cons 2 Nil))' },
      { expr: 'sortBy (\\x y -> x <= y) (fromList [3,1,3,2])', expect: 'Cons 1 (Cons 2 (Cons 3 (Cons 3 Nil)))' },
      { expr: 'sortBy (\\x y -> x <= y) (Nil :: List Int)', expect: 'Nil' },
      { expr: 'sortBy (\\x y -> x <= y) (fromList [8])', expect: 'Cons 8 Nil', hidden: true },
      { expr: 'sortBy (\\x y -> x <= y) (fromList [5,4,3,2,1])', expect: 'Cons 1 (Cons 2 (Cons 3 (Cons 4 (Cons 5 Nil))))', hidden: true },
    ],
    hints: [
      'Hlavní funkce má tři řádky jako <code>mergeSort</code>: prázdný seznam, jeden prvek, ostatní.',
      'Místo dělení je <code>div (length lst) 2</code>. Obě části si pojmenuj v <code>let</code> a <code>cmp</code> předávej dál.',
      '<code>(l, r) = splitAt (div (length lst) 2) lst</code> a výsledek <code>mergeBy cmp (sortBy cmp l) (sortBy cmp r)</code>',
    ],
    takeaway: 'Řádek <code>Cons h Nil -&gt; lst</code> zastavuje rekurzi. Bez něj řazení neskončí.',
  },
  {
    id: 'hs-mock-c5',
    lesson: 'hs-razeni',
    kind: 'haskell',
    title: 'ranking: výsledková listina',
    level: 2,
    mock: 'C',
    points: 3,
    prompt: 'Máš seznam dvojic (jméno, body). Napiš <code>ranking lst</code>, která ho seřadí od nejvyššího počtu bodů. Pro plný počet bodů jen zavolej <code>sortBy</code> s vhodným porovnáním. Všechny potřebné funkce si zkopíruj z předchozích úloh. Body jsou u všech různé.<br>Příklad: <code>ranking (fromList [("Ema",3),("Jan",7)])</code> vrátí <code>Cons ("Jan",7) (Cons ("Ema",3) Nil)</code>.',
    starter: hs`-- sem vlož svoje sortBy a všechno, co potřebuje
sortBy :: (a -> a -> Bool) -> List a -> List a
sortBy cmp lst = undefined

ranking :: List (String, Int) -> List (String, Int)
ranking lst = undefined`,
    solution: given(
      SPLIT_AT,
      MERGE_BY,
      G_LENGTH,
      SORT_BY,
      hs`ranking :: List (String, Int) -> List (String, Int)
ranking lst = sortBy (\(n1, p1) (n2, p2) -> p1 >= p2) lst`,
    ),
    tests: [
      { expr: 'ranking (fromList [("Ema",3),("Jan",7)])', expect: 'Cons ("Jan",7) (Cons ("Ema",3) Nil)' },
      { expr: 'ranking Nil', expect: 'Nil' },
      { expr: 'ranking (fromList [("Ota",5)])', expect: 'Cons ("Ota",5) Nil' },
      { expr: 'ranking (fromList [("A",1),("B",4),("C",2)])', expect: 'Cons ("B",4) (Cons ("C",2) (Cons ("A",1) Nil))', hidden: true },
    ],
    hints: [
      'Řadit už umíš, chybí jen porovnání dvou dvojic.',
      'Lambda dostane dvě dvojice. Rozeber je v argumentech a porovnej body.',
      '<code>sortBy (\\(n1, p1) (n2, p2) -&gt; p1 &gt;= p2) lst</code>',
    ],
    takeaway: 'Sestupně znamená <code>&gt;=</code>. Jméno se v porovnání nepoužije, ale ve vzoru být musí (nebo místo něj <code>_</code>).',
  },
]

export const haskell: Pack = {
  lessons,
  tasks: [...seznamy, ...fold, ...maybe, ...razeni, ...bst, ...mockA, ...mockB, ...mockC],
}
