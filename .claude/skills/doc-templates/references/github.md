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
- Ask before creating a new label.

## Pull request
Into `dev`. One kind of change only.

- **What and why** (link the issue)
- **Changes**
- **Checked:** command and result
- **Not checked**
- **Behaviour change:** none, or what users will see
- **Roll back**
