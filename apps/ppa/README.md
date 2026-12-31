# BI-PPA: dril na zkoušku

Krátké lekce, úlohy s testy, dril s opakováním a písemky nanečisto. Postup se ukládá v prohlížeči (`ppa-drill-v1`).

```bash
npm run dev:ppa                                   # http://localhost:5174
cd apps/ppa && npx tsx scripts/verify.ts          # všechna řešení přes GHC a swipl (nebo jen: haskell, prolog, teorie, lambda)
```

- `src/content/` – lekce a úlohy, formát v `types.ts`. Po každé změně spustit `verify.ts`.
- `src/engine/lambda.ts` – parser λ-výrazů a kontrola, jestli řádek plyne z předchozího.
- `src/engine/run.ts`, `src/workers/` – Haskell (MicroHs) a Prolog (SWI-Prolog) ve WebAssembly, každý ve vlastním workeru. Po limitu se worker zabije.
- MicroHs potřebuje větší zásobník, než worker dostane, proto se spouští přes `WebAssembly.promising` (JSPI). Bez JSPI se použije skrytý iframe.
- `scripts/copy-runtime.mjs` – kopíruje oba kompilátory do `public/runtime` (není v gitu).
