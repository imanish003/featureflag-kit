---
paths: ["webapp/**/*.test.ts", "webapp/**/*.test.tsx"]
---
# Frontend testing (Vitest + React Testing Library)

Complements .claude/rules/tests.md with frontend specifics.

- Query by role/text/label (`getByRole`, `getByLabelText`), not test IDs or DOM internals.
- Drive interactions with `@testing-library/user-event`, not raw low-level event firing.
- Mock only the boundary — the generated API client / network — never the component under test.
- Arrange–Act–Assert; group with `describe`; name each test for the behavior, one behavior each.
- Assert on what the user sees or does (rendered output, called handlers), not implementation state.
- Keep files focused (~3–5 meaningful tests); cover empty, loading, error, and populated states.
