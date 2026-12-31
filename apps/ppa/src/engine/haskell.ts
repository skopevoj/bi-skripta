// Builds the Haskell program that is really compiled: template + given code + student's code + tests.
import type { HaskellTask } from '../content/types'

/** Everything on lists is hidden, so the student's own functions never clash with the Prelude. */
const HIDDEN =
  'map, filter, foldr, foldl, foldl1, foldr1, length, null, elem, notElem, sum, product, maximum, minimum, reverse, head, last, tail, init, ' +
  'take, drop, takeWhile, dropWhile, span, break, splitAt, and, or, any, all, concat, concatMap, zip, zip3, zipWith, zipWith3, unzip, unzip3, ' +
  'lookup, iterate, repeat, replicate, cycle, scanl, scanl1, scanr, scanr1, (!!), lines, words, unlines, unwords'

const PIECES: Record<string, string> = {
  map: `map :: (a -> b) -> List a -> List b
map f list = case list of
    Nil -> Nil
    Cons a tl -> Cons (f a) (map f tl)`,
  filter: `filter :: (a -> Bool) -> List a -> List a
filter p list = case list of
    Nil -> Nil
    Cons a tl -> if p a then Cons a (filter p tl) else filter p tl`,
  foldr: `foldr :: (a -> b -> b) -> b -> List a -> b
foldr f z list = case list of
    Nil -> z
    Cons a tl -> f a (foldr f z tl)`,
  foldl: `foldl :: (b -> a -> b) -> b -> List a -> b
foldl f z list = case list of
    Nil -> z
    Cons a tl -> foldl f (f z a) tl`,
}

/** The part shown as "Šablona" (same idea as the template handed out at the exam). */
export function template(t: Pick<HaskellTask, 'omit' | 'given'>): string {
  const own = Object.keys(PIECES).filter((k) => !t.omit?.includes(k as 'map'))
  return [
    'data List a = Nil | Cons a (List a)\n    deriving (Show)',
    ...own.map((k) => PIECES[k]!),
    '-- jen pro pohodlné zkoušení: fromList [1,2] = Cons 1 (Cons 2 Nil)\nfromList :: [a] -> List a\nfromList [] = Nil\nfromList (x:xs) = Cons x (fromList xs)',
    ...(t.given ? [t.given] : []),
  ].join('\n\n')
}

export type Program = { code: string; /** first line (1-based) of the student's code */ offset: number }

export function buildProgram(t: Pick<HaskellTask, 'omit' | 'given'>, code: string, exprs: string[]): Program {
  const head = `module Main where\nimport Prelude hiding (${HIDDEN})\nimport qualified Control.Exception as EX__\nimport qualified Prelude as P__\n\n${template(t)}\n\n`
  const tests = exprs.map((e, i) => `  t__ ${i} (show (${e}))`).join('\n')
  const tail = `

t__ :: Int -> String -> IO ()
t__ i s = EX__.catch (EX__.evaluate (P__.length s) >> putStrLn ("@@" ++ show i ++ " " ++ s)) (h__ i)
h__ :: Int -> EX__.SomeException -> IO ()
h__ i e = putStrLn ("@!" ++ show i ++ " " ++ P__.unwords (P__.take 2 (P__.lines (show e))))
main :: IO ()
main = do
  putStrLn "@start"
${tests}
  putStrLn "@end"
`
  return { code: head + code.replace(/\t/g, '    ') + tail, offset: head.split('\n').length }
}

export type RawResult = { i: number; ok: boolean; text: string }
/** Parses the "@@0 …" / "@!0 …" lines. */
export function parseOutput(out: string): { started: boolean; ended: boolean; results: RawResult[] } {
  const results: RawResult[] = []
  for (const m of out.matchAll(/^@([@!])(\d+) (.*)$/gm)) results.push({ i: Number(m[2]), ok: m[1] === '@', text: m[3]! })
  return { started: /^@start$/m.test(out), ended: /^@end$/m.test(out), results }
}
