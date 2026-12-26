# Structure
Layout and examples: `docs/knowledge/architecture.md`.

## Where new code goes
- `src/app`: bootstrap, router, providers, app-only store, layouts.
- `src/features/<feature>`: business code, in `components/`, `hooks/`, `api/`, `utils/`, `types.ts`. Create them only when needed.
- `src/shared`: reusable code without business logic, used by at least two features. The auth store lives here.
- Route files, new ones included, stay in `src/routes` until the router config PR.
- Imports go one way: `app` -> `features` -> `shared`.
- A feature imports another feature only through its `index.ts`, its public API.
- The `index.ts` public API takes precedence over the skill rule `bundle-barrel-imports`.

## New and existing code
- New files and new code follow the standard now.
- Existing files are moved and renamed only in their feature's migration PR. `app` and `shared` files (for example `config/request`, the auth store) move in their own migration PR.
- Existing variables, functions and types change only in a separate refactor PR.
- Converting JS to TS never happens in the same PR as moving files.
- Never rename external contracts: API fields, URLs, storage keys, translation keys, analytics event names, and the like.

## Moving files
- Use `git mv`.
- A case-only rename takes two steps, because the owner is on Windows:
  `git mv card.tsx card.tmp.tsx`, then `git mv card.tmp.tsx Card.tsx`.
