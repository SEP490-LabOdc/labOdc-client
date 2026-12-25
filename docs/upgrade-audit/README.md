# Upgrade audit

Everything that can be upgraded in this project, with the evidence behind each item. **Nothing here has been implemented.**

- Scanned: 2026-12-25, branch `claude/pensive-davinci-ape8qf` at `2951c74` (includes the phase 1 fixes, not yet on `main`)
- Environment: Node 22.24.0, npm 10.9.9, Linux container
- Earlier before/after reference: [../baseline.md](../baseline.md)

**How far a "pass" goes:** each trial installs the upgrade in a throwaway copy and runs type check, build and lint. The app was not run for any trial, so a pass does not prove it behaves the same. The project has no tests.

Effort: **S** under half a day, **M** one to two days, **L** more. These are estimates, not measurements.

## A. Security

| ID | What | Evidence | Effort |
| --- | --- | --- | --- |
| A1 | Remove unused `xlsx` (high, no fix exists), `@faker-js/faker` (high) and `next-themes`, then update in range. In the trial this took npm audit from 10 to **0**. `xlsx` is imported only by `users-import-dialog.tsx`, which knip reports as unused; delete that file with it or the type check fails. | [trial 17](evidence/trials/17-remove-unused-then-update.txt), [audit](evidence/npm-audit.json), [knip](evidence/knip.txt), [usage](evidence/usage.txt) | S |
| A2 | 11 `window.open(url, '_blank')` calls have no `noopener`, so the opened page can reach back to the app tab. Several URLs come from server data (CVs, documents). | [code patterns](evidence/code-patterns.txt) | S |
| A3 | No security headers (CSP, frame protection) in `vercel.json`. A CSP needs testing against Google sign-in, fonts and remote images. | [config](evidence/config-and-ci.txt) | M |
| A4 | Login tokens are in `localStorage`, readable by any injected script. Moving to `httpOnly` cookies needs backend changes. | [code patterns](evidence/code-patterns.txt) | L |

The secret scan found no key files in git history. It is pattern based, not exhaustive: [secret scan](evidence/secret-scan.txt).

## B. Dependencies

55 packages are behind: 36 minor or patch, 19 major. Full list: [npm outdated](evidence/npm-outdated.json).

| ID | Upgrade | Trial result | Effort | Evidence |
| --- | --- | --- | --- | --- |
| B1 | All minor and patch | Builds; 2 type errors in `admin/dashboard/index.tsx` (chart formatter) | S | [01](evidence/trials/01-all-minor-patch.txt) |
| B2 | Vite 7 → 8, with `plugin-react` 6 and companion plugins | Passes; main chunk 679.79 → 671.48 kB. Needs Node 20.19+ or 22.12+. Installing Vite and `plugin-react` alone fails. | S | [02b](evidence/trials/02b-vite8-with-companions.txt), [02](evidence/trials/02-vite8.txt) |
| B3 | TypeScript 5.8 → 6 | Passes after removing `baseUrl` from two tsconfig files; needs `typescript-eslint` 8.77 | S | [03b](evidence/trials/03b-typescript6-without-baseUrl.txt), [03](evidence/trials/03-typescript6.txt) |
| B4 | TypeScript 7 | **Blocked:** type check and build pass, but lint crashes; `typescript-eslint` supports below 6.1 | wait | [04b](evidence/trials/04b-typescript7-without-baseUrl.txt), [compat](evidence/major-compat.txt) |
| B5 | ESLint 9 → 10, React hooks plugin 7 | Works after a one-line config change and `typescript-eslint` 8.77; lint goes from 156 to **213** problems because of new rules | M | [05c](evidence/trials/05c-eslint10-with-config-fix.txt), [05b](evidence/trials/05b-eslint10-with-typescript-eslint.txt), [05](evidence/trials/05-eslint10.txt) |
| B6 | TanStack Table 8 → 9 | **459 type errors**; 57 files import it | L | [07](evidence/trials/07-tanstack-table9.txt) |
| B7 | react-day-picker 9 → 10 | 1 type error in `ui/calendar.tsx` | S | [09](evidence/trials/09-day-picker10.txt) |
| B8 | lucide-react → 1 (176 files) | Passes; check icons visually | S | [06](evidence/trials/06-lucide1.txt) |
| B9 | framer-motion → 15 (3 files) | Passes; check animations visually | S | [08](evidence/trials/08-framer-motion15.txt) |
| B10 | `@hookform/resolvers` → 7 (24 files) | Passes; check form validation by hand | S | [10](evidence/trials/10-hookform-resolvers7.txt) |
| B11 | `@react-oauth/google` → 0.13 | Passes; check Google sign-in | S | [15](evidence/trials/15-react-oauth013.txt) |
| B12 | Tooling: knip 6, vite-tsconfig-paths 6, visualizer 7 (needs Node 22+) | Each passes | S | [12](evidence/trials/12-knip6.txt), [13](evidence/trials/13-vite-tsconfig-paths6.txt), [14](evidence/trials/14-visualizer7.txt) |

`@faker-js/faker` 10 also passes ([11](evidence/trials/11-faker10.txt)), but removing it (A1) is simpler. `@types/node` 26 passes ([16](evidence/trials/16-types-node26.txt)), but it should follow the Node version you run, so stay on 24.

## C. Build, CI and runtime

| ID | What | Evidence | Effort |
| --- | --- | --- | --- |
| C1 | No pull request checks; a push to `main` deploys to production | [config](evidence/config-and-ci.txt) | S |
| C2 | Pin Node (`.nvmrc` and `engines`), preferably 24 LTS | [config](evidence/config-and-ci.txt) | S |
| C3 | `actions/checkout@v2` → v7; pin the Vercel CLI version instead of `latest` | [config](evidence/config-and-ci.txt) | S |
| C4 | `format:check` fails: the sort-imports Prettier plugin is not installed | [output](evidence/format-check.txt) | S |

## D. Code quality

| ID | What | Evidence | Effort |
| --- | --- | --- | --- |
| D1 | No tests at all. Add Vitest, starting with token refresh, route guards and money calculations. Best done before the major upgrades. | [../baseline.md](../baseline.md) | M |
| D2 | 45 unused files, 180 unused exports, 93 unused types | [knip](evidence/knip.txt) | M |
| D3 | 156 lint problems, mostly `any` | [lint](evidence/lint.txt) | L |
| D4 | Stricter TypeScript flags: `noImplicitReturns` 6 errors, `noUncheckedIndexedAccess` 17, `exactOptionalPropertyTypes` 46 | [flags](evidence/ts-strict-flags.txt) | M |
| D5 | 27 source files over 300 lines; 72 `console` lines | [large files](evidence/large-files.txt), [patterns](evidence/code-patterns.txt) | L |
| D6 | README describes React 18, Jest and coverage targets that do not exist | [README](../../README.md) | S |

## E. Performance and user experience

| ID | What | Evidence | Effort |
| --- | --- | --- | --- |
| E1 | Main chunk is 680 kB. Besides React DOM, the large parts are `zod`, `axios`, the router, and the socket libraries, which load even on public pages. | [composition](evidence/bundle-composition.txt) | M |
| E2 | Charts are a large separate chunk, mostly `recharts`; check it loads only on dashboards | [composition](evidence/bundle-composition.txt) | S |
| E3 | `logo.png` is 1.4 MB and is also the favicon | [../baseline.md](../baseline.md) | S |
| E4 | Five Google font families load at startup | [config](evidence/config-and-ci.txt) | S |
| E5 | None of 28 images lazy-load; 4 have no `alt`; `index.html` says `lang="en"` for a Vietnamese interface | [patterns](evidence/code-patterns.txt), [config](evidence/config-and-ci.txt) | S |
| E6 | The root route fetches the current user before navigation, including on public pages | `src/routes/__root.tsx` | S |

## Suggested order

1. **A1, A2, B1, C4**: small, and clears every current advisory.
2. **C1–C3, D1**: a safety net before anything riskier.
3. **B2, B3, B7–B12**: one upgrade per pull request, clicking through the affected pages.
4. **B5, D2, D3, E1–E6**.
5. **B6** only if you need something TanStack Table 9 offers. **B4** once `typescript-eslint` supports it.

## Not checked

Backend and API behaviour, the live site, real page-load timings (no Lighthouse run), a full accessibility review and a full security review.

## Repeating a trial

```bash
bash docs/upgrade-audit/trial.sh out.txt day-picker10 react-day-picker@10
```
