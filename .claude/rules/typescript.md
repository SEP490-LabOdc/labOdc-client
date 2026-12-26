---
paths: ["**/*.ts", "**/*.tsx"]
---
# TypeScript
New files and new code follow these rules now. Existing types change only in a separate refactor PR.
Converting JS to TS never happens in the same PR as moving files. API fields and other external contracts are never renamed.

## Where types live
- `.tsx` only for files with JSX.
- Used in one file: keep it there.
- Used across a feature: the feature's `types.ts`.
- Used across features: `src/shared/types`, one file per topic. No catch-all file.
- API request and response types: the `api` folder. Add separate UI types only when the shapes differ.
- Never hand-edit generated types (`src/routeTree.gen.ts`).

## Safety
- No new `any`: use `unknown` and narrow it.
- Avoid `as` and `!`.
- No `@ts-ignore`. `@ts-expect-error` only with a reason.
- A type does not make data from the API, storage or a URL trustworthy. Check it at runtime (zod is installed) for tokens, payment return URLs, money data and socket messages.

## Style
- Explicit types for props, exported functions and hooks. Derive other types instead of repeating them.
- Use union types instead of new enums or several booleans: `type Step = 'idle' | 'saving' | 'done'`.
- Use `import type` for type-only imports.
