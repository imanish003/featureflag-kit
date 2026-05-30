.PHONY: local portless check check-fix test backend-test webapp-test

local:
	@echo "Run backend and webapp in two terminals:"
	@echo "  (cd backend && uv run uvicorn app.main:app --reload --port 8000)"
	@echo "  (cd webapp && pnpm dev)"

portless:
	@echo "Optional named-domain dev workflow via portless (https://github.com/vercel-labs/portless)."
	@echo "One-time setup:  npm i -g portless  &&  portless trust"
	@echo "Run backend and webapp in two terminals:"
	@echo "  (cd backend && CORS_ORIGINS=https://app.featureflag.localhost \\"
	@echo "     portless api.featureflag sh -c 'uv run uvicorn app.main:app --reload --port \$$PORT')"
	@echo "  (cd webapp && VITE_API_BASE=https://api.featureflag.localhost \\"
	@echo "     portless app.featureflag pnpm dev)"
	@echo "Then open https://app.featureflag.localhost"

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
