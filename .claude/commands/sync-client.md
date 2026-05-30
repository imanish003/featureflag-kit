---
description: Regenerate the shared generated client from the backend API
---
Regenerate `shared/client/index.gen.ts` to match `backend/app/main.py` routes.
This is the ONLY sanctioned way to change that file (it is hook-blocked for manual edits).
Keep the GENERATED header comment at the top.

The API base URL must be env-driven so the optional portless dev path can override it:

    const BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";

When `VITE_API_BASE` is unset the client targets the default `http://localhost:8000`.
