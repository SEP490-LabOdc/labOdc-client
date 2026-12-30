---
paths:
  - "src/hooks/api/**"
  - "src/features/*/api/**"
  - "src/features/projects/milestones/api/**"
  - "src/shared/api/**"
  - "src/shared/stores/**"
  - "src/app/routes/**"
---
# API and data
- A mutation invalidates the queries it changes, one query key per call.
- One query key has one data shape.
- Sign the user out only when the server rejects the token.
- A route that calls the API handles its errors.
- Format dates with src/shared/lib/datetime.ts, not toISOString().

These apply to new and changed code. Do not go and fix existing code just because it breaks a rule; raise it instead.
