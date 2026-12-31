// Content schema of the BI-PPA drill. Plain data; `html` fields take inline HTML like the other skripta.
import type { CoreBlock } from '@skripta/ui'

export type Area = 'haskell' | 'prolog' | 'lambda' | 'teorie'
export type MockId = 'A' | 'B' | 'C'

export type Lesson = {
  id: string
  area: Area
  title: string
  /** One sentence: what you can do after the lesson. */
  goal: string
  /** Short theory: recipe + one example. */
  blocks: CoreBlock[]
}

type TaskBase = {
  id: string
  /** Lesson the task belongs to; mock tasks use the closest lesson (topic filter). */
  lesson: string
  title: string
  /** 1 = warm-up, 2 = exam level, 3 = harder than usual. */
  level: 1 | 2 | 3
  /** Has to be solved (without the solution shown) to finish the lesson. */
  core?: boolean
  /** Only in this mock exam; enters the drill after the mock is finished. */
  mock?: MockId
  /** Points in the mock exam. */
  points?: number
  /** html */
  prompt: string
  /** html, from a gentle push to an almost complete recipe (2–3 items) */
  hints: string[]
  /** html, shown after the task is solved or given up: the pattern to remember / usual mistake. */
  takeaway?: string
}

export type HsTest = {
  /** Haskell expression of a showable type. `fromList [1,2]` may be used to build List values. */
  expr: string
  /** Exact `show` output. */
  expect: string
  /** Shown only when it fails. */
  hidden?: boolean
}
export type HaskellTask = TaskBase & {
  kind: 'haskell'
  /** What is in the editor at the start: signatures + `undefined`. */
  starter: string
  solution: string
  tests: HsTest[]
  /** Extra code available to the task (e.g. `data Tree`), shown read-only above the editor. */
  given?: string
  /** Template functions the student writes themselves: they are left out of the template. */
  omit?: ('map' | 'filter' | 'foldr' | 'foldl')[]
}

export type PlTest = {
  /** Goal without the final dot. */
  goal: string
  /**
   * 'yes' / 'no' for goals without interesting variables, otherwise all distinct solutions (any order),
   * each as "R = [1, 2]" (several variables: "X = 1, Y = 2"). Variables starting with _ are not reported.
   */
  expect: 'yes' | 'no' | string[]
  /** The predicate has endlessly many solutions, `expect` lists the first ones. */
  open?: boolean
  hidden?: boolean
}
export type PrologTask = TaskBase & {
  kind: 'prolog'
  starter: string
  solution: string
  tests: PlTest[]
  given?: string
}

/** λ-calculus. Terms use the syntax of src/engine/lambda.ts: `λx y. x (y x)`, macros in capitals, numerals. */
export type LambdaTask = TaskBase & { kind: 'lambda' } & (
    | {
        mode: 'reduce'
        /** Starting term; the student writes line after line. */
        start: string
        /** Finished when a line is α-equal to this term. */
        goal: string
        /** Model solution, line by line (starting with `start`). */
        steps: string[]
        /** Macros usable in the task on top of the cheat sheet, e.g. { R: 'λf n. …' }. */
        macros?: Record<string, string>
        /** Numerals and + - * ZERO are evaluated symbolically (as in the recursion tasks). */
        symbolic?: boolean
        /** Only leftmost-outermost (normal) or innermost (applicative) β-steps are accepted. */
        order?: 'normal' | 'applicative'
      }
    | {
        mode: 'build'
        /** Checked by applying the term to arguments. */
        checks: { apply: string; expect: string }[]
        solution: string
        /** The answer itself has to be in normal form (no redex, no macros). */
        normal?: boolean
        macros?: Record<string, string>
        symbolic?: boolean
        /** Checks wrap the answer: `Y (answer) args` */
        recursive?: boolean
      }
    | {
        mode: 'errors'
        start: string
        /** Lines after `start`; `why` present = this step is wrong. */
        lines: { term: string; why?: string }[]
        macros?: Record<string, string>
        symbolic?: boolean
      }
  )

/** Written answer from memory, graded against the points it has to contain. */
export type TheoryTask = TaskBase & {
  kind: 'theory'
  /** `text` is plain text, `keys` are searched as substrings (lower case, no diacritics). */
  points_: { text: string; keys: string[] }[]
  /** html: the answer to memorise, as short as the exam allows. */
  model: string
}

export type QuizTask = TaskBase & {
  kind: 'quiz'
  options: { text: string; ok: boolean; why: string }[]
}

export type Task = HaskellTask | PrologTask | LambdaTask | TheoryTask | QuizTask
export type Pack = { lessons: Lesson[]; tasks: Task[] }
