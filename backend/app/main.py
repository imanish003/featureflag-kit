from fastapi import FastAPI, HTTPException, Response

from app.models import Flag, FlagCreate
from app.store import FlagStore

app = FastAPI(title="featureflag-kit")
store = FlagStore()


@app.get("/flags", response_model=list[Flag])
def list_flags() -> list[Flag]:
    return store.list()


@app.post("/flags", response_model=Flag, status_code=201)
def create_flag(data: FlagCreate) -> Flag:
    if store.get(data.key) is not None:
        raise HTTPException(status_code=409, detail="flag already exists")
    return store.create(data)


@app.delete("/flags/{key}", status_code=204)
def delete_flag(key: str) -> Response:
    if store.get(key) is None:
        raise HTTPException(status_code=404, detail="flag not found")
    store.soft_delete(key)
    return Response(status_code=204)
