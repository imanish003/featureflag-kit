---
paths: ["backend/**/*.py"]
---
# FastAPI / Python conventions (backend)

Detailed rules; high-level basics stay in backend/CLAUDE.md.

- Validate and shape I/O with Pydantic models; set `response_model` on routes.
- Type-hint every signature; handlers may be sync or async but must stay non-blocking.
- Raise `HTTPException` with accurate status codes (404 missing, 409 conflict, 422 validation).
- Keep route handlers thin — push logic into the store/service layer (e.g. `FlagStore`).
- Use dependency injection (`Depends`) for shared resources rather than module-level globals.
- Soft delete (`deleted_at`) for durable entities; list queries filter deleted rows.
- Keep modules focused: models, storage, and routing stay in separate files.
