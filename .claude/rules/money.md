---
paths:
  - "src/features/wallet/**"
  - "src/features/projects/milestone-detail/**"
  - "src/features/admin/withdrawal/**"
---
# Money
- Rethrow errors to the caller; only one place shows the message.
- Do not rewrite a number while the user is typing; check limits on submit.
- After a money action, reload everything it changed.
- While sending, disable the buttons and do not let the dialog close.
- Rates and limits in the screen are not the rule; the backend decides.

These apply to new and changed code. Do not go and fix existing code just because it breaks a rule; raise it instead.
