---
argument-hint: <flag-key>
description: Scaffold a new feature flag across backend, shared, and webapp
---
Create a new feature flag with key "$ARGUMENTS". Follow each area's CLAUDE.md:
- backend: add a test in `app/tests/` asserting the flag can be created and listed.
- shared: no type change needed (Flag is generic) — confirm.
- webapp: no code change needed (FlagsRoute renders all flags) — confirm.
If "$ARGUMENTS" is empty, ask for the flag key before doing anything.
