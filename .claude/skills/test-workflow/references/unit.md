# Unit tests
Tool proposed: Vitest.

**Good targets:** pure logic such as `src/shared/lib/` (dates, money, `sanitizeHtml.ts`), feature `utils/` (status, distribution), form validation schemas.

- One behaviour per test; name it "does X when Y".
- Cover the normal value, each boundary, empty or missing input, and bad input.
- Money and dates: assert the exact output, with a fixed timezone and clock.
- Mock nothing you own. If a test needs many mocks, it belongs one level up.
- A schema defined inside a component cannot be imported: test it through the component instead. Do not ask for a code change only to make it testable without saying so in the report.
- Sanitising needs a DOM environment: include an unsafe input and assert it is removed.
