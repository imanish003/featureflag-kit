.PHONY: local check check-fix test backend-test webapp-test

local:
	@echo "Run backend and webapp in two terminals:"
	@echo "  (cd backend && uv run uvicorn app.main:app --reload --port 8000)"
	@echo "  (cd webapp && pnpm dev)"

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
