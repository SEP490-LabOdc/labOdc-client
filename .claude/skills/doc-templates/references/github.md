# GitHub formats
## Issues
Read the matching file in .github/ISSUE_TEMPLATE/ and keep its headings: bug.md, task.md, enhancement.md, tracking.md.

- Title: `<type>: <result>` (type: fix, feat, chore, refactor, test, docs).
- Creating through the API does not apply a template: copy its body and set its labels yourself.
- Check for duplicates first. One issue is one pull request.
- Labels, so issues can be filtered:
  - one type: `bug`, `enhancement`, `type: refactor`, `type: chore`, `type: test` or `tracking`;
  - one level: `level: high`, `level: medium` or `level: low` (not on tracking issues);
  - one or more areas: `area: auth`, `area: company`, `area: projects`, `area: wallet`, `area: users`, `area: skills`, `area: reports`, `area: structure`, `area: typescript`, `area: security`, `area: infra`.
- Every bug issue also gets one or more bug type labels:
  - `bug: data`: data missing, stale, not loaded or not sent;
  - `bug: error-handling`: failures hidden or shown badly;
  - `bug: ui`: a control or dialog misbehaves;
  - `bug: access`: sign-in, session or permission fails, or a page cannot open;
  - `bug: business-rule`: the screen allows what the flow should not;
  - `bug: security`: secrets or private data exposed, or unsafe content or code can run;
  - `bug: validation`: bad input accepted or good input rejected;
  - `bug: crash`: the app or a screen stops working;
  - `bug: performance`: slow loading or response, or wasted requests;
  - `bug: accessibility`: keyboard or screen reader users are blocked or misled;
  - `bug: compatibility`: fails on a supported browser or screen size;
  - `bug: text`: wrong wording, language, date or number format;
  - `bug: realtime`: notifications or live updates missing or wrong.
- `critical-flow`: added, in addition to a bug type, to any bug touching sign-in, milestone deposit or release, wallet withdrawal or company approval.
- Ask before creating a new label.

## Pull request
Into `dev`. One kind of change only.

- **What and why** (link the issue)
- **Changes**
- **Checked:** command and result
- **Not checked**
- **Behaviour change:** none, or what users will see
- **Roll back**
