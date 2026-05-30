---
paths: ["webapp/**/*.tsx", "webapp/**/*.css"]
---
# Styling (Tailwind v4 + shadcn/ui)

The webapp styles with Tailwind utility classes and shadcn/ui primitives. See also: react.md, accessibility.md.

## Tailwind
- Utility-first: compose classes in JSX; avoid inline `style={{...}}` and bespoke CSS files.
- Use theme tokens, never hardcoded colors: `bg-background`, `text-foreground`, `text-muted-foreground`,
  `border-border`, `bg-primary`, `bg-destructive`, etc. (defined in `src/index.css`).
- Merge/conditional classes with `cn()` from `@/lib/utils` — don't string-concatenate `className`.
- Reach for responsive (`sm:`, `md:`) and state (`hover:`, `focus-visible:`, `disabled:`) variants over custom CSS.
- Dark mode comes free via tokens + the `.dark` variant; don't special-case colors per theme.

## shadcn/ui
- Build from the primitives in `@/components/ui` (Button, Input, Switch, Card, Label, …) before hand-rolling.
- Add new primitives via the CLI (`pnpm dlx shadcn@latest add <name>`), not by copying files by hand.
- These components live in the repo and may be edited, but keep changes intentional — re-running the CLI can overwrite them.
- Icons come from `lucide-react`; toasts from `sonner`.

## Global theme
- `src/index.css` holds the Tailwind import and the theme token definitions — change tokens there, not per-component.
