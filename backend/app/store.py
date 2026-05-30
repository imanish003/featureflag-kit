from datetime import datetime, timezone

from app.models import Flag, FlagCreate


class FlagStore:
    def __init__(self) -> None:
        self._flags: dict[str, Flag] = {}

    def create(self, data: FlagCreate) -> Flag:
        flag = Flag(
            key=data.key,
            enabled=data.enabled,
            created_at=datetime.now(timezone.utc),
        )
        self._flags[flag.key] = flag
        return flag

    def get(self, key: str, include_deleted: bool = False) -> Flag | None:
        flag = self._flags.get(key)
        if flag is None:
            return None
        if flag.deleted_at is not None and not include_deleted:
            return None
        return flag

    def list(self) -> list[Flag]:
        return [f for f in self._flags.values() if f.deleted_at is None]

    def update(self, key: str, enabled: bool) -> Flag | None:
        flag = self.get(key)
        if flag is None:
            return None
        updated = flag.model_copy(update={"enabled": enabled})
        self._flags[key] = updated
        return updated

    def soft_delete(self, key: str) -> None:
        flag = self._flags.get(key)
        if flag is not None:
            self._flags[key] = flag.model_copy(update={"deleted_at": datetime.now(timezone.utc)})
