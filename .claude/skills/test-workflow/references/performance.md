# Performance tests
Do the bundle check first; page speed comes later. Backend load testing is out of scope.

## Bundle size
Plain Node and `node:test`, no new dependency. Put it in `tests/performance/`.

- Run `npm run build`, then total every `.js` and `.css` file in `dist/assets`: raw bytes and gzip level 9, as docs/baseline.md did.
- Reference numbers live in `tests/performance/bundle-baseline.json`. Create it from the current `dev` build and record the commit. docs/baseline.json is older: use it for history only.
- **Fail when total gzip JavaScript or total gzip CSS grows more than 5%** over the reference (owner).
- List the largest chunks and what changed. File names carry a hash, so match chunks by name without it.
- Never raise the reference or the limit to make the check pass. Updating it needs the user's approval.

## Page speed
Tool proposed: Lighthouse. It adds a dependency, so get approval first.

- Measure LCP, CLS and total blocking time on the sign-in page and the main pages of the critical flows, with the API mocked.
- Run a production build (`npm run preview`), several times, and take the median.
- Results depend on the machine: compare before and after on the same one. No pass/fail limit has been agreed.
