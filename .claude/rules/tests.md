---
paths: ["**/*.test.tsx", "**/test_*.py"]
---
# Test conventions (apply to test files anywhere)

- One behavior per test; name tests for the behavior, not the function.
- Backend: pytest + `TestClient`. Frontend: Vitest + RTL, assert on roles/text, not internals.
- No mocking of the system under test; mock only external boundaries.
