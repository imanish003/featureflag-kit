import os

from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware

from app.models import Flag, FlagCreate, FlagUpdate
from app.store import FlagStore

app = FastAPI(title="featureflag-kit")

# Cross-origin access for the webapp. Defaults to the local Vite dev origin;
# set CORS_ORIGINS (comma-separated) to add others, e.g. the portless subdomain
# https://app.featureflag.localhost. See README "Portless (optional)".
cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in cors_origins if o.strip()],
    allow_methods=["*"],
    allow_headers=["*"],
)

store = FlagStore()


@app.get("/flags", response_model=list[Flag])
def list_flags() -> list[Flag]:
    return store.list()


@app.post("/flags", response_model=Flag, status_code=201)
def create_flag(data: FlagCreate) -> Flag:
    if store.get(data.key) is not None:
        raise HTTPException(status_code=409, detail="flag already exists")
    return store.create(data)


@app.patch("/flags/{key}", response_model=Flag)
def update_flag(key: str, data: FlagUpdate) -> Flag:
    updated = store.update(key, data.enabled)
    if updated is None:
        raise HTTPException(status_code=404, detail="flag not found")
    return updated


@app.delete("/flags/{key}", status_code=204, response_class=Response)
def delete_flag(key: str) -> None:
    if store.get(key) is None:
        raise HTTPException(status_code=404, detail="flag not found")
    store.soft_delete(key)
