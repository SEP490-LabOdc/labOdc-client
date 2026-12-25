# Project health

**Last measured:** 2026-12-25, `dev` @ `a5e2ce2`
**Summary:** Compared with `main` @ `8f627e9`, npm audit findings fell from 32 to 10, JavaScript gzip size from 826.25 to 817.03 kB and lint errors from 156 to 152. CSS gzip size rose slightly (25.08 to 25.18 kB), there are still no app tests and `format:check` fails. Next: fix the high issues in [issues.md](issues.md) and add tests.

## At a glance
| Area | Now | Previous | Trend | Status |
| --- | --- | --- | --- | --- |
| Build | pass (warning: chunks over 500 kB) | pass | same | 🟡 |
| Type errors | 0 | 0 | same | 🟢 |
| Lint errors / warnings | 152 / 4 | 156 / 4 | better | 🟡 |
| Tests | 0 app tests | 0 | same | 🔴 |
| JS / CSS, gzip kB | 817.03 / 25.18 | 826.25 / 25.08 | JS better, CSS worse (+0.10) | 🟡 |
| Vulnerabilities (critical / high / moderate / low) | 10 (0 / 3 / 7 / 0) | 32 (4 / 21 / 5 / 2) | better | 🟡 |
| Outdated packages (major) | 55 (17) | not recorded | unverified | 🟡 |
| Open issues (high / medium / low) | 13 / 17 / 32 | not recorded | unverified | 🔴 |

"Previous" is the measurement before the fixes, `main` @ `8f627e9`, taken from [../baseline.md](../baseline.md).

## Details
| Measure | Command | 2026-12-25 @ `8f627e9` (before fixes, `main`) | 2026-12-25 @ `a5e2ce2` (`dev`) |
| --- | --- | --- | --- |
| Clean install | `npm ci` | not recorded | pass |
| Build | `npm run build` | pass | pass, warning: chunks over 500 kB |
| Type errors | `npx tsc -b` | 0 | 0 |
| Lint errors / warnings | `npm run lint` | 156 / 4 | 152 / 4 |
| Format check | `npm run format:check` | not recorded | fail: `@trivago/prettier-plugin-sort-imports` is missing |
| App tests | none exist | 0 | 0 (the 52 hook tests in `.claude` are not app tests) |
| JavaScript files | `npm run build` | 303 | 304 |
| JavaScript raw / gzip, kB | `npm run build` | 2577.27 / 826.25 | 2459.58 / 817.03 |
| CSS raw / gzip, kB | `npm run build` | 167.71 / 25.08 | 168.05 / 25.18 |
| Largest JS chunk raw / gzip, kB | `npm run build` | 823.01 / 232.73 | 679.79 / 212.61 |
| Vulnerabilities (total) | `npm audit` | 32 | 10; high: `@faker-js/faker`, `picomatch`, `xlsx` (no fix) |
| Outdated packages (major) | `npm outdated` | not recorded | 55 (17) |
| Unused files | `npx knip` | 45 | 47, of which 2 are in `.claude/hooks` (45 app files) |
| Unused dependencies / devDependencies | `npx knip` | 3 / 1 | 3 / 1 |
| Unused exports / types | `npx knip` | not recorded | 180 / 93 |
| Source files (over 300 lines) | source scan | not recorded | 685 (26) |
| `console.` lines in `src` | source scan | not recorded | 72 |

Lint errors by rule at `a5e2ce2`: `no-explicit-any` 119, `no-unused-vars` 12, `react-refresh/only-export-components` 10, `prefer-const` 2, `rules-of-hooks` 1, `no-empty-pattern` 1, `no-wrapper-object-types` 1. The remaining errors are not itemised in this record. The 4 warnings are `react-hooks/exhaustive-deps`.

## History
| Date | Commit | What changed since the last measurement | PR |
| --- | --- | --- | --- |
| 2026-12-25 | `8f627e9` | First measurement, before any upgrade work | none |
| 2026-12-25 | `a5e2ce2` | Security and bug fixes | #166 |

## How it was measured
Linux container, Node 22.24.0, npm 10.9.9, no `VITE_*` variables set.

Not run: page speed, runtime tests, anything against a backend.
