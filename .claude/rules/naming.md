# Naming
Exception: names required by a framework or tool (route files, `components/ui` from shadcn, generated files).

## Files and folders
| What | Rule | Example |
| --- | --- | --- |
| Folder | kebab-case | `company-registration/` |
| Component file and component | PascalCase, matching | `WithdrawDialog.tsx` exports `WithdrawDialog` |
| Hook file and hook | camelCase, starts with `use` | `usePermission.ts` |
| Other file | camelCase | `queryKeys.ts` |
| Unit or component test | `<source>.test.ts(x)`, next to the source | `WithdrawDialog.test.tsx` |
| Integration test | `<screen>.integration.test.tsx`, next to the page | `Wallet.integration.test.tsx` |
| E2E test | `e2e/*.spec.ts`, top level | `e2e/withdrawal.spec.ts` |

## Identifiers
- Variables and functions: camelCase. A function name starts with a verb: `getRoleBasePath`.
- Booleans start with `is`, `has`, `can` or `should`: `isLeader`.
- Event props are `on...`, their handlers `handle...`: `onSubmit={handleSubmit}`.
- UPPER_SNAKE_CASE is for fixed module-level primitive values or constant maps of status or config: `BASE_URL`. Query keys, zod schemas and column definitions stay camelCase.
- Types and interfaces: PascalCase, no `I` prefix. Props are `<Component>Props`.
- One business concept has one term, taken from `docs/knowledge/glossary.md`. If the glossary does not list the term, ask the owner.
- No vague names: `utils2`, `common`, `data`.

## Existing code
- New files and new code follow these rules now.
- Existing files are renamed only in their feature's migration PR, or for `app` and `shared` files in their own migration PR (`git mv`; case-only renames in two steps).
- Existing variables, functions and types are renamed only in a separate refactor PR.
- Never rename API fields, URLs, storage keys, translation keys, analytics event names or other external contracts.
