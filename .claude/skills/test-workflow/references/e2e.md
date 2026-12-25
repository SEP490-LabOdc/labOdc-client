# E2E tests
Tool proposed: Playwright, on Chromium (CLAUDE.md names Chrome and Edge).

**Add these last,** after integration tests exist, and keep them few: one success path per critical flow.

- Run against the local app with the API intercepted. A real backend needs the user's approval and a test environment, never production.
- Payment pages are external: intercept the redirect and test the return URL.
- Google sign-in and live notifications (WebSocket) are not automated without approval: list them as not covered.
- Each test logs in through its own prepared state and does not depend on another.
- Keep traces off unless debugging a failure.
