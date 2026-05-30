---
paths: ["webapp/**/*.tsx", "webapp/**/*.jsx"]
---
# React conventions (webapp)

Detailed component rules; high-level basics stay in webapp/CLAUDE.md.
See also: react-performance.md, accessibility.md, frontend-testing.md.

## Components
- Functional components only; keep them small and single-purpose.
- Type props with an `interface` named `<Component>Props`; named exports (no default exports).
- Split large components; extract reusable logic into custom hooks (`useX`).
- Prefer composition over deeply nested conditionals in JSX.

## Hooks
- Follow the Rules of Hooks — never call hooks conditionally or in loops.
- Give every `useEffect` a correct dependency array; return cleanup when it subscribes/creates.
- Keep custom hooks focused and named for what they return or do.

## State
- Lift state only when shared; otherwise keep it local with `useState`/`useReducer`.
- Use `useReducer` for complex or interdependent state; Context for genuinely shared state.
- Avoid prop drilling beyond ~2 levels — reach for Context or composition instead.

## Rendering & data
- List keys must be stable entity IDs (e.g. `flag.key`), never the array index.
- Controlled inputs for forms; always reflect loading / error / empty states in the UI.
- Fetch via the generated client inside a typed hook/effect, not inline in JSX.
- Name event handlers `handleX`; prefer early returns over nested conditionals.
