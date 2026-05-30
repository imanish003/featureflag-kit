# featureflag-kit — Domain Context

Ubiquitous language for the feature-flag domain. Humans and agents should use these
terms consistently; keep this file in sync with the code.

## Flag

A named toggle that turns a piece of behavior on or off. Identified by its `key`.

## Key

The stable, unique identifier for a flag (e.g. `new-checkout`). Lowercase
kebab-case, validated at the API boundary (`FlagCreate` in `backend/app/models.py`).

## Enabled

Whether the flag is currently on (`true`) or off (`false`). Defaults to `false` on
creation.

## Soft delete

Flags are never hard-deleted. Deleting a flag sets `deleted_at`; queries filter out
soft-deleted flags by default, while the record is retained — so a key can be revived
by re-creating it. See `backend/app/store.py`.

## Generated client

`shared/client/index.gen.ts` is a generated API client, never hand-edited. Regenerate
it from the backend API with the `/sync-client` command (manual edits are blocked by a
pre-tool-use hook).
