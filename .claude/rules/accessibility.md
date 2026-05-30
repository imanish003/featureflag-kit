---
paths: ["webapp/**/*.tsx", "webapp/**/*.jsx"]
---
# Accessibility (webapp)

- Use semantic HTML first (`button`, `nav`, `main`, `ul`/`li`, `label`); reach for ARIA only to fill gaps.
- Every form control has an associated `<label>` (wrap it or use `htmlFor`); icon-only controls get `aria-label`.
- Interactive elements must be keyboard-reachable and operable (Enter/Space); preserve a visible focus ring.
- Custom controls carry correct roles/states (e.g. `role="switch"` + `aria-checked`, as in FlagToggle).
- Never convey state with color alone; ensure sufficient text/background contrast.
- Manage focus on dynamic UI (dialogs, route changes); announce async results to assistive tech where it matters.
- Meaningful images/icons need alt text; decorative ones get empty `alt` or `aria-hidden`.
