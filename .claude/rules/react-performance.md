---
paths: ["webapp/**/*.tsx", "webapp/**/*.jsx"]
---
# React performance (webapp)

- Optimize only what you've measured — profile with React DevTools before reaching for memoization.
- `useMemo`/`useCallback` for genuinely expensive computations or stable references passed to memoized children.
- `React.memo` for components that re-render often with unchanged props.
- Keep state local and minimal so updates don't cascade; derive values instead of duplicating state.
- Stable list keys (entity IDs) to avoid needless remounts.
- Code-split heavy or rarely-used views with `React.lazy` + `Suspense`.
- Avoid creating new object/array/function literals in render paths that feed memoized children.
