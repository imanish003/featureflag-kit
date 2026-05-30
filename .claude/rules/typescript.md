---
paths: ["webapp/**/*.ts", "webapp/**/*.tsx"]
---
# TypeScript conventions (frontend)

## Types
- Strict mode is on; never use `any` — use `unknown` and narrow.
- `interface` for object/props shapes; `type` for unions, intersections, mapped types.
- Prefer union string literals over `enum`.
- Shared cross-area types come from `shared/types.ts`; don't redefine them locally.

## Safety
- Avoid non-null assertions (`!`); narrow instead, and justify in a comment if unavoidable.
- Use type guards for runtime narrowing; make `switch` exhaustive with a `never` default.
- Use `import type { ... }` for type-only imports.

## Functions
- Explicit return types on exported functions.
- Prefer `async/await` over raw Promise chains; handle rejections.
