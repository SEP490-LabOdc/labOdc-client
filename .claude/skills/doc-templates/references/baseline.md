# Baseline template
Saved as `docs/status/baseline.md`, one file for the life of the project. A new measurement adds a column and a history row; never overwrite old numbers. Open problems go in `docs/status/issues.md` (issues.md template).

```
# Project health

**Last measured:** <date>, `<branch>` @ `<commit>`
**Summary:** <2 to 3 lines: what got better, what got worse, what to do next>

## At a glance
| Area | Now | Previous | Trend | Status |
| --- | --- | --- | --- | --- |
| Build |  |  |  |  |
| Type errors |  |  |  |  |
| Lint errors / warnings |  |  |  |  |
| Tests |  |  |  |  |
| JS / CSS, gzip kB |  |  |  |  |
| Vulnerabilities (critical / high / moderate / low) |  |  |  |  |
| Outdated packages (major) |  |  |  |  |
| Open issues (high / medium / low) |  |  |  |  |

Trend: better, worse, same. Status: 🟢 good, 🟡 needs work, 🔴 urgent.

## Details
| Measure | Command | <date @ commit> | <date @ commit> |
| --- | --- | --- | --- |

## History
| Date | Commit | What changed since the last measurement | PR |
| --- | --- | --- | --- |

## How it was measured
<OS, Node and npm versions, environment variables set or not, checks not run and why>
```

- Keep the same rows and commands between measurements, or the trend means nothing.
- A check that was not run reads "unverified", never a copied old number.
