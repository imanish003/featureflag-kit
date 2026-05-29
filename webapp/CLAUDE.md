# webapp conventions

- React functional components + hooks only. TypeScript strict.
- Import shared types from `../../shared/types`; never hand-edit the generated client.
- Tests: Vitest + React Testing Library, `*.test.tsx` next to the component.
