# LabODC client

Web app of a university-style lab (owner). Companies fund projects; mentors and students deliver them in paid milestones. UI text is Vietnamese. This is the frontend only; the same team owns the backend (owner).

## Commands
`npm ci`, `npm run dev`, `npm run build`, `npm run preview`.
`npm run lint` and `npm run format:check` fail today.
`npm test` (Vitest) and `npm run typecheck:test` need Node 22.13 or newer; tests so far cover only the money input and wallet withdrawal.
A push to `main` deploys to production (.github/workflows/prod.yml).
Merge into `dev` first; `main` receives changes only after a release (owner).

## Business rules that always apply
- These must never break: sign-in, milestone deposit and release, wallet withdrawal, company approval (owner).
- The backend enforces money rates and business limits; the screen only mirrors them (owner).
- Never treat a number in the frontend as the rule without checking the flow file.
- Support current desktop Chrome and Edge (owner).

## Knowledge
- docs/knowledge/business-flows.md: read before changing any company, project, milestone, payment or wallet behaviour.
- docs/knowledge/glossary.md: read for roles, domain terms and status names.
- docs/knowledge/architecture.md: read before creating, moving or renaming files.

When a change makes a knowledge file wrong, update that file in the same PR. Do not add new knowledge files without asking the owner.
