# Integration tests
Tools proposed: Vitest, Testing Library, MSW.

**Good targets:** the four critical flows, one screen at a time.

- Use the real router, query client and auth store; mock only the network, with MSW.
- A new query client for each test, retries off. Reset the auth store and storage between tests.
- Assert method, path and body of each request, not only the screen.
- Cover route guards: signed out, wrong role, right role.
- Cover API failures: 400, 401 with token refresh (`src/shared/api/request.ts`), 500.
- Chained calls (calculate, then execute): when the first fails, the second is never sent.
- Mocked responses must match what the code reads. They do not prove the backend: say so in the report.
