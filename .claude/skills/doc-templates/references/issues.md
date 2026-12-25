# Known issues template
Saved as `docs/status/issues.md`: one row per problem in the code base.

```
# Known issues

**Updated:** <date>, `<commit>`
| Level | Open | In progress | Fixed |
| --- | --- | --- | --- |
| 🔴 high |  |  |  |
| 🟡 medium |  |  |  |
| 🟢 low |  |  |  |

## Open
| ID | Level | Area | Problem | Evidence (file:line) | Status | Issue / PR |
| --- | --- | --- | --- | --- | --- | --- |

## Questions
| ID | Question | Answer |
| --- | --- | --- |

## Closed
| ID | Problem | Fixed (PR) or won't fix (reason) |
| --- | --- | --- |
```

- Sort Open by level, high first. Areas: security, business, tests, dependencies, quality, performance, experience.
- IDs never change and are never reused. A closed row moves to Closed.
- Status: open, in progress, needs owner.
- Link the GitHub issue once it exists instead of repeating its text.
