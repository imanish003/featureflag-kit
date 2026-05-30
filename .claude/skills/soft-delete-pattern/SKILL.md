---
name: soft-delete-pattern
description: Use when adding deletion behavior for a durable entity or converting an entity from hard delete to soft delete. Covers schema, query filters, delete flows, indexes, and regression tests.
---

# Soft Delete Pattern

Use this when deleting a durable/domain entity should preserve history, refs, auditability, or future restore paths.

## Default stance

- Prefer soft delete for durable entities.
- Use hard delete only for join rows, caches, ephemeral state, or explicit product/data-retention reqs.

## Standard shape

1. Add nullable `deleted_at TIMESTAMP WITH TIME ZONE`.
2. Add shared `*_not_deleted()` query helper near the domain queries.
3. Make reads/list/auth loaders exclude deleted rows by default.
4. Change delete operation to set `deleted_at = now` instead of deleting.
5. Disable related schedules, triggers, tokens, webhooks, or identities if the entity should stop acting.
6. Keep history, FKs, audit logs, and run records intact.

## Index / constraint rules

- If a unique key should be reusable after delete, move it to a partial unique index with `WHERE deleted_at IS NULL`.
- Recheck list/search indexes after adding `deleted_at`; partial indexes are often right.

## Migration rules

- Use expand/contract.
- Add `deleted_at` first. Do not drop old columns/tables in same release.
- Backfill only if needed.

## Test minimum

- delete marks `deleted_at`
- deleted row disappears from normal get/list/load paths
- repeated delete returns expected behavior for that API
- related side effects are disabled
- auth/ownership rules still hold

## Review smell

If a PR adds a DELETE for a durable entity, ask first: should this be soft delete instead?
