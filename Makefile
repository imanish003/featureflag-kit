.PHONY: local portless backend-dev webapp-dev backend-portless webapp-portless check check-fix test backend-test webapp-test

# Run backend (:8000) + webapp (:5173) together, in parallel. Ctrl-C stops both.
local:
	@echo "Starting backend (:8000) + webapp (:5173) — Ctrl-C stops both."
	@$(MAKE) -j2 backend-dev webapp-dev

backend-dev:
	cd backend && uv run uvicorn app.main:app --reload --port 8000

webapp-dev:
	cd webapp && pnpm dev

# Optional named-.localhost workflow via portless (https://github.com/vercel-labs/portless).
# One-time setup: npm i -g portless && portless trust
portless:
	@echo "Starting portless dev (app./api.featureflag.localhost) — Ctrl-C stops both."
	@echo "Requires one-time setup: npm i -g portless && portless trust"
	@$(MAKE) -j2 backend-portless webapp-portless

backend-portless:
	cd backend && CORS_ORIGINS=https://app.featureflag.localhost \
		portless api.featureflag sh -c 'uv run uvicorn app.main:app --reload --port $$PORT'

webapp-portless:
	cd webapp && VITE_API_BASE=https://api.featureflag.localhost \
		portless app.featureflag pnpm dev

check:
	cd backend && uv run ruff check . && uv run ruff format --check .
	cd webapp && pnpm exec prettier --check "src/**/*.{ts,tsx}"

check-fix:
	cd backend && uv run ruff check --fix . && uv run ruff format .
	cd webapp && pnpm exec prettier --write "src/**/*.{ts,tsx}"

test: backend-test webapp-test

backend-test:
	cd backend && uv run pytest -v

webapp-test:
	cd webapp && pnpm test --run
