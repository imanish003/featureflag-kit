---
name: resolve-alembic-conflict
description: Use when Alembic has multiple heads (usually after merging branches), and we need to resolve the conflict by making the migrations linear.
allowed-tools: Read, Edit, Glob, Bash(cd backend && POSTGRES_PORT=* uv run alembic:*), Bash(cd backend && uv run alembic:*), Bash(uv run alembic:*), Bash(POSTGRES_PORT=* uv run alembic:*), Bash(make migrate), Bash(git log:*), Bash(git diff:*), Bash(git status:*), Bash(docker ps:*)
---

Resolve Alembic Multiple Heads Conflict

Context: Alembic has multiple heads (usually after merging branches), and we need to resolve the conflict by making the migrations linear.

IMPORTANT: All `uv run alembic` commands must run from the `backend/` directory.

## Step 0: Discover instance Postgres port

All alembic commands (except `make migrate`) need the instance-specific port. Find it once upfront:

```
docker ps --format '{{.Names}} {{.Ports}}' | grep db
```

Look for the mapped port (e.g. `0.0.0.0:5832->5432/tcp` → port is `5832`). Use `POSTGRES_PORT=<port>` prefix for all `uv run alembic` commands below.

## Step 1: Identify heads and which belongs to main

```bash
cd backend && POSTGRES_PORT=<port> uv run alembic heads
```

Then for each head revision, check if it's from main:
```bash
git log origin/main --oneline -- backend/app/alembic/versions/*<revision_id>*
```

The head with a match is the "main" head. The other is the "branch" head.

## Step 2: Repoint the branch migration

1. Use `Glob` to find migration files: `backend/app/alembic/versions/*<revision_id>*`
2. Use `Read` to read both migration files — note their `down_revision` values
3. Use `Edit` to change the branch migration's `down_revision` to point to the main head (both the `Revises:` comment and the `down_revision = "..."` variable)

## Step 3: Verify linearization

```bash
cd backend && POSTGRES_PORT=<port> uv run alembic heads
```

Should show exactly one head now.

## Step 4: Apply migrations

```bash
/usr/bin/make migrate
```

Run from project root. This auto-discovers the instance port.

## Step 5: Fix local DB if needed

After linearizing, the local DB may be stamped at the branch head but missing the newly-inserted main migration. Check:

```bash
cd backend && POSTGRES_PORT=<port> uv run alembic current
```

If it shows the branch head but the main migration was never applied:

1. Stamp back to the common ancestor (the `down_revision` of the main migration):
   ```bash
   cd backend && POSTGRES_PORT=<port> uv run alembic stamp <common_ancestor>
   ```
2. Upgrade only to the main migration (applies its DDL):
   ```bash
   cd backend && POSTGRES_PORT=<port> uv run alembic upgrade <main_head>
   ```
3. Stamp to the branch head (marks it applied without re-running DDL that already exists):
   ```bash
   cd backend && POSTGRES_PORT=<port> uv run alembic stamp <branch_head>
   ```
4. Verify: `current` should show the single head

## Step 6: Show result

Show `git diff` of the changed migration file to confirm.

Expected outcome: A linear migration chain with only one head, where the branch migration follows the main branch migration, and the local DB has both migrations applied.
