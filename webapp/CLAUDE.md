# webapp conventions

- React functional components + hooks only. TypeScript strict.
- Import shared types from `../../shared/types`; never hand-edit the generated client.
- Styling: Tailwind v4 + shadcn/ui primitives from `@/components/ui`; theme tokens, not inline styles. See `.claude/rules/styling.md`.
- Use the `@/` path alias for app imports (maps to `webapp/src`).
- Tests: Vitest + React Testing Library, `*.test.tsx` next to the component.
