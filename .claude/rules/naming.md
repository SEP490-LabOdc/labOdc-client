# Naming
Exception: names required by a framework or tool (route files, `components/ui` from shadcn, generated files).

## Files and folders
| What | Rule | Example |
| --- | --- | --- |
| Folder | kebab-case | `company-registration/` |
| Component file and component | PascalCase, matching | `WithdrawDialog.tsx` exports `WithdrawDialog` |
| Hook file and hook | camelCase, starts with `use` | `usePermission.ts` |
| Other file | camelCase | `queryKeys.ts` |
| Test | `<source>.test`, next to the source | `WithdrawDialog.test.tsx` |
| E2E test | top-level `e2e/` | `e2e/` |

## Identifiers
- Variables and functions: camelCase. A function name starts with a verb: `getRoleBasePath`.
- Booleans start with `is`, `has`, `can` or `should`: `isLeader`.
- Event props are `on...`, their handlers `handle...`: `onSubmit={handleSubmit}`.
- Constants: UPPER_SNAKE_CASE: `BASE_URL`.
- Types and interfaces: PascalCase, no `I` prefix. Props are `<Component>Props`.
- One business concept has one term, taken from `docs/knowledge/glossary.md`.
- No vague names: `utils2`, `common`, `data`.

## Existing code
- New files and new code follow these rules now.
- Existing files are renamed only in their feature's migration PR (`git mv`; case-only renames in two steps).
- Existing variables, functions and types are renamed only in a separate refactor PR.
- Never rename API fields, URLs, storage keys, translation keys, analytics event names or other external contracts.
