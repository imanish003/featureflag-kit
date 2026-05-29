from datetime import datetime
from pydantic import BaseModel


class FlagCreate(BaseModel):
    key: str
    enabled: bool = False


class Flag(BaseModel):
    key: str
    enabled: bool
    created_at: datetime
    deleted_at: datetime | None = None
