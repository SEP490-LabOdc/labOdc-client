---
name: doc-templates
description: Standard formats for reports, handoffs, issues, pull requests and knowledge docs in this repository. Use before writing any of them.
---

# Document and report templates

Pick the template, keep its headings in order, and write "none" under a heading with nothing to say.

| Writing | Template | Where it goes |
| --- | --- | --- |
| Baseline of the project | references/baseline.md | `docs/status/baseline.md` |
| Known issues in the code base | references/issues.md | `docs/status/issues.md` |
| Scan findings, code review | references/findings.md | chat |
| Business summary and enhancements | references/business-analysis.md | chat |
| Solution options | references/solution.md | chat |
| Test result | references/test-report.md | chat |
| Handoff to a subagent | references/handoff.md | the Agent prompt |
| Issue, tracking issue, pull request | references/github.md | GitHub |
| Knowledge or project doc | references/knowledge-doc.md | the repository, by pull request |

## Rules for all of them
- The baseline and known issues are saved in `docs/status/`, by pull request. Every other report stays in chat unless the user asks for a file.
- Chat reports are in Vietnamese; files, commits, issues and PRs follow the repository's language (English).
- Conclusion first, then the detail.
- Every claim about the code has file:line. Every command has its real output.
- Mark what was not checked "unverified" and what nobody knows "UNCONFIRMED".
- IDs are stable within a task: F-01 finding, E-01 enhancement, Q-01 question, T-01 test case.
- Levels: high (money, sign-in, security, data loss), medium (a user is blocked or misled), low (everything else).
- No secrets, personal data or real credentials.
