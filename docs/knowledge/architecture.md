# Architecture
Where code lives today and where it is going. Read before creating, moving or renaming files.
Rules for new and existing code: `.claude/rules/structure.md`.

## Current

### Entry
`index.html` -> `src/main.tsx` -> `src/routeTree.gen.ts` (generated, src/main.tsx:15) -> `src/routes`.
The URL comes from the route file path (TanStack Router, vite.config.ts:44); `(group)` and `_pathless` segments are left out. Renaming or moving a route file can change the URL.

### Folders
| Path | Holds |
| --- | --- |
| `src/routes` | route files |
| `src/features` | screens, split both by role (`admin`, `labAdmin`, `company-classic`, `company-manage`, `mentor`, `talent`) and by business (`wallet`, `projects`, `users`, ...) |
| `src/shared` | code already moved to `shared`: `components/ui` (shadcn), `lib`, `components` (data table, dialogs, form inputs), `config`, `consts`, `types`, `hooks` (including `usePermission`), `context` (theme, direction and font providers), `api` (request client, React Query client, shared API types, file upload), `stores` (auth store) |
| `src/components`, `hooks`, `helpers`, `context` | layout, business helpers and app providers that move with their feature or with `src/app` |
| `src/hooks/api/<domain>` | API hooks, query keys and API types |

The alias `@` (= `src`) is declared in four places: tsconfig.json:14, tsconfig.app.json:24, vite.config.ts:57, vitest.config.ts:12.

### Known coupling
Four import cycles:
- `src/context/search-provider.tsx` <-> `src/components/command-menu.tsx`
- `src/hooks/api/external/locations`: `queries.ts`, `index.ts` and `../index.ts`
- `src/features/system-templates/components`: `TemplatesManagementPage.tsx` and `CreateTemplateModal.tsx`
- `src/features/my-transactions/components`: table, columns and row actions. It closes only through `import { type Transaction }`, which `verbatimModuleSyntax` keeps as an import.

Features import each other's internals. The most frequent pair is `labAdmin` -> `company-classic` (for example src/features/labAdmin/companies/edit/index.tsx:1).

## Target (owner)
Existing files move one feature at a time. So far `skills`, `reports`, `system-templates`, `system-config`, `company-checklist-config`, `users`, `requests`, `settings`, `dashboard`, `auth` and `company-registration` have moved (`src/features/skills`, `src/features/reports`, `src/features/system-templates`, `src/features/system-config`, `src/features/company-checklist-config`, `src/features/users`, `src/features/requests`, `src/features/settings`, `src/features/dashboard`, `src/features/auth`, `src/features/company-registration`); use them as the examples. In `skills`: `components/SkillsPage.tsx`, `api/queries.ts`, `utils/skillSchema.ts`, and an `index.ts` that exports only `useGetSkills`.

```
src/
  app/        bootstrap, router (routes eventually in app/routes), providers, app-only store, layouts
  features/
    <feature>/
      components/  hooks/  api/  utils/
      types.ts
      index.ts     public API: only what other features need
  shared/     reusable code without business logic
```

- Imports go one way: `app` -> `features` -> `shared`.
- A feature uses another feature only through its `index.ts`.
- `index.ts` exports only what other features need, not everything in the feature.
- Route files import the page file directly (`@/features/skills/components/SkillsPage`), not `index.ts`.
- Zod schemas, with the types inferred from them, go in `utils/` (`utils/skillSchema.ts`).
- Temporary exception: `src/shared/lib/utils.ts` imports the type `NavItem` from `@/components/layout/types`, which is outside `shared`.
- Temporary exception: `src/helpers/report.ts` and `src/helpers/status.ts` import from `@/features/reports`, against the import direction, until the helpers move.
- Code goes in `shared` when at least two features use it and it has no business logic.
- The auth store lives in `shared`, because the request client and features need it.
- Create subfolders and `types.ts` only when needed.
- `useUser` calls the users API, so it lives in `src/features/users/hooks`, not in `shared`.
- Moving `app` files gets its own migration PR.

### Features (by business)
These names are provisional.

`projects` (role subfolders, milestones), `companies`, `company-registration`, `users`, `requests`, `skills`, `reports`, `system-templates`, `withdrawals`, `wallet`, `dashboard`, `settings`, `auth`, `home`, `privacy`, `my-transactions`, `team-fund-distribution`, `system-config`, `company-checklist-config`.

Not mapped yet: `src/features/errors`, `talent/my-applications` and the payment, disbursement, notifications, banks, file API domains.

### Examples
| Today | Target |
| --- | --- |
| `src/features/labAdmin/project/components/projects-table.tsx` | `src/features/projects/lab-admin/components/ProjectsTable.tsx` |
| `src/features/projects/project-detail/components/create-milestone-modal.tsx` | `src/features/projects/milestones/components/CreateMilestoneModal.tsx` |
| `src/features/company-classic/components/companies-table.tsx` | `src/features/companies/components/CompaniesTable.tsx` |
| `src/hooks/api/companies/queries.ts` | `src/features/companies/api/queries.ts` |
| `src/features/companies/pages/public/CompanySignUpPage/index.tsx` | `src/features/company-registration/components/CompanySignUpPage.tsx` |
| `src/features/companies/pages/public/CompanySignUpPage/components/company-register.schema.ts` | `src/features/company-registration/utils/companyRegisterSchema.ts` |
| `src/features/admin/withdrawal/components/withdrawal-table.tsx` | `src/features/withdrawals/components/WithdrawalTable.tsx` |
| `src/hooks/api/withdrawal/query-keys.ts` | `src/features/withdrawals/api/queryKeys.ts` |
| `src/features/wallet/components/withdraw-dialog.tsx` | `src/features/wallet/components/WithdrawDialog.tsx` |
| `src/hooks/api/wallet/queries.ts` | `src/features/wallet/api/queries.ts` |

A test moves and is renamed with its source.

### Cases that do not fit
- `shared/components/ui` keeps shadcn naming. `components.json` points `shadcn add` at `src/shared`; it names new files in kebab-case, so a generated hook such as `use-mobile` duplicates `shared/hooks/useMobile.ts` and has to be merged by hand.
- Route files keep TanStack Router naming.
- Moving routes to `app/routes` needs a router config change in vite.config.ts, in its own PR.
- The payment API and the milestone feature need each other: `usePayMilestone` invalidates `milestoneKeys` (src/hooks/api/payment/mutations.ts:4) and the milestone screen calls it (src/features/projects/milestone-detail/components/milestone-sidebar.tsx:15). Split between two features, this risks a cycle through the `index.ts` files. Decide in that migration PR.

### Business terms
Some concepts have several names, and which one to use is not decided yet. See [glossary.md](glossary.md) and do not choose one here. If the glossary does not list the term, ask the owner.
