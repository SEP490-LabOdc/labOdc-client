# Component tests
Tools proposed: Vitest, Testing Library, user-event, a DOM environment.

**Good targets:** dialogs and forms, such as the deposit and withdrawal dialogs, and buttons that depend on role or status.

- Render the component with only the providers it needs.
- Act as a user: click and type, find by role and accessible name. UI text is Vietnamese: copy it exactly from the source.
- Cover: default view, validation messages, disabled and loading states, what each role and status shows or hides.
- On submit, assert what was sent; on failure, assert the message and that input is kept.
- No snapshot tests for behaviour.
