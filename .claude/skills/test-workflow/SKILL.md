---
name: test-workflow
description: How to add and run automated tests in this repository. Use when writing, running or reviewing tests, or choosing test tooling.
---

# Test workflow

What to test comes from docs/knowledge/business-flows.md. This file says how.

## 1. Check the starting point
- Read the handoff, CLAUDE.md, business-flows.md and glossary.md.
- Look at package.json for a test script and tooling. Use what exists.
- Run `npm ci`, the existing tests and `npm run build`. Record the results before writing anything.

## 2. No tooling yet
Stop and return options with a recommendation. Start from this proposal and check versions and compatibility in official docs:
- Vitest with Testing Library for logic and components.
- MSW to mock the HTTP API.
- Playwright for the critical flows in a browser, added later.

After approval, qa-engineer writes the config and test files. frontend-dev makes the package.json and lock file changes.

## 3. Plan before writing
List the cases for one flow as: given, action, expected result, source (file:line). Cover success, API error, validation limits, wrong role and wrong status. A case whose expected result is UNCONFIRMED is a question, not a test.

## 4. Critical flows, in this order
| Flow | Assert at least |
| --- | --- |
| Sign-in | role lands on its own base path; guarded routes reject other roles; failed sign-in stays; token refresh and sign-out |
| Milestone deposit and release | which status shows which action and to whom; the exact requests sent; release blocked without both leaders; no execute when calculate fails |
| Wallet withdrawal | minimum and maximum; the exact request; only the allowed role approves or rejects |
| Company approval | checklist gating; which role may act; the request for each result |

## 5. Pick the test type
Use the lowest level that can prove the case. Read that type's file before writing.

| Type | Proves | Where | Read |
| --- | --- | --- | --- |
| Unit | one function or hook, no screen | `*.test.ts` next to the code | references/unit.md |
| Component | one component's behaviour | `*.test.tsx` next to the code | references/component.md |
| Integration | a screen with routing, data fetching and a mocked API | `*.integration.test.tsx` next to the page | references/integration.md |
| E2E | a whole flow in a real browser | `e2e/*.spec.ts` | references/e2e.md |
| Performance | bundle size and page speed do not get worse | `tests/performance/` | references/performance.md |

## Rules for every type
- Characterise first: assert what the code does today. Report anything that looks wrong; do not "correct" the expectation.
- Assert what the user sees and what is sent to the API, not internal state or class names.
- Shared helpers go in `src/test/`.
- Fake data only. Point `VITE_API_URL` at a mock address and fail on any unmocked request.
- Fix the timezone and the clock in tests that involve dates.
- No fixed sleeps; wait for the visible result. Each test sets up and cleans its own state.

## 6. Prove it
- Run the new tests three times; a result that changes is a flaky test to fix.
- For each new test, check it can fail: break its expectation once, see it fail, restore it.
- Never skip, delete or weaken a test to get green. Report the failure.

## 7. Report back
Cases covered and not covered, commands run with their real output, bugs as file:line with steps, open questions, and needed changes outside test files. Commit on the feature branch; do not push.
