---
paths: ["webapp/**", "backend/**"]
---
# Security baseline

- Never commit secrets; read them from env (`.env` is gitignored). Don't log tokens or PII.
- Validate and constrain all external input at the boundary (Pydantic on the API, typed parsing on the client).
- Backend: keep CORS origins explicit and allow-listed (`CORS_ORIGINS`); never `*` together with credentials.
- Frontend: avoid `dangerouslySetInnerHTML`; if unavoidable, sanitize first. Don't build HTML/DOM from untrusted strings.
- Don't interpolate untrusted input into queries or shell commands; use parameterized/safe APIs.
- Fail closed on errors; don't leak stack traces or internal detail in API responses.
- Keep dependencies current; don't add unvetted packages.
