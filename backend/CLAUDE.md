# backend conventions

- FastAPI + uv. Run: `uv run uvicorn app.main:app --reload`.
- Async-friendly handlers; type-hint everything.
- Soft delete via `deleted_at`; `list()` filters deleted rows.
- Tests: pytest with `TestClient`, named `test_*.py` under `app/tests/`.
