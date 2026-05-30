import re
from datetime import datetime

from pydantic import BaseModel, field_validator

_KEBAB = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


class FlagCreate(BaseModel):
    key: str
    enabled: bool = False

    @field_validator("key")
    @classmethod
    def key_is_kebab(cls, v: str) -> str:
        if not _KEBAB.fullmatch(v):
            raise ValueError("key must be lowercase-kebab-case")
        return v


class FlagUpdate(BaseModel):
    enabled: bool


class Flag(BaseModel):
    key: str
    enabled: bool
    created_at: datetime
    deleted_at: datetime | None = None
