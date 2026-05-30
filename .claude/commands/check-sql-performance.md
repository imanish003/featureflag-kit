You are reviewing Alembic migrations and related application logic for SQL quality and performance regressions.

Context:

- The code uses SQLAlchemy/Alembic ORM; migrations may include both schema and data changes.
- I need more than a single-query lint; analyze the surrounding logic (loops, helper functions, repeated calls) to catch systemic issues.

What to do:

1. Trace every SQL statement in the diff, including helper utilities invoked inside upgrades/downgrades.
2. Look for:
   - N+1 patterns or redundant round-trips caused by per-row ORM calls.
   - Missing or suboptimal indexes for hot-path lookups added by the diff.
   - Full-table scans on large tables, unnecessary locking, or long-running data migrations.
   - Unsafe data updates (e.g., non-idempotent scripts, reliance on default ordering, lack of batching/checkpoints).
   - Mismatches between schema changes and ORM models (nullable vs non-nullable, defaults, FK constraints).
   - Downgrade parity issues.
3. Cross-reference the current database schema in backend/app/models.py to understand relationships, constraints, and existing indexes before giving recommendations.

4. Recommend fixes:
   - Suggest query rewrites (bulk operations, joins, prefetches).
   - Call out required indexes or partial indexes.
   - Propose batching/timeout strategies for data migrations.
   - Ensure downgrades are safe or explicitly call out if they can’t be made safe.

Deliverable:

- Findings ordered by severity (blocker → warning → nit), each with file + line reference, a short explanation, and the concrete fix.
- Mention any assumptions or unanswered questions.
- If everything looks good, explicitly say so and note remaining risk areas/tests to run.

## Usage

```bash
/check-sql-performance                    # Current changes
/check-sql-performance path/to/module.py  # Specific module
/check-sql-performance "feature desc"     # Described feature
```
