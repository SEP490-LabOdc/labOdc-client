# Git
- Start every branch from an up-to-date `dev`. Name it `<type>/<short-kebab-description>`; types: feat, fix, chore, docs, test, refactor. Example: `fix/withdraw-error-message`.
- Commits follow Conventional Commits: `<type>(<scope>): <summary>`; scope optional, usually the feature (project, wallet, routes). English, imperative, lower case, no full stop, about 72 characters at most. Explain why in the body when it is not obvious.
- One kind of change per commit and per pull request; never mix upgrade, refactor and behaviour change.
- Name the issue in the body and the PR: `Refs #n`, or `Closes #n` (GitHub closes it only once the change reaches `main`).
- Pull requests go into `dev`; `main` receives changes only after a release.
- Never push to `main` or `dev`, never force push, never merge your own pull request.
