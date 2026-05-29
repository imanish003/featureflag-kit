import pytest
from app.store import FlagStore
from app.models import FlagCreate


def test_create_and_get_flag():
    store = FlagStore()
    flag = store.create(FlagCreate(key="new-checkout", enabled=True))
    assert flag.key == "new-checkout"
    assert flag.enabled is True
    assert store.get("new-checkout") is not None


def test_soft_delete_hides_flag_but_keeps_record():
    store = FlagStore()
    store.create(FlagCreate(key="legacy-banner", enabled=False))
    store.soft_delete("legacy-banner")
    assert store.get("legacy-banner") is None
    assert store.get("legacy-banner", include_deleted=True) is not None


def test_list_excludes_soft_deleted():
    store = FlagStore()
    store.create(FlagCreate(key="a", enabled=True))
    store.create(FlagCreate(key="b", enabled=True))
    store.soft_delete("a")
    keys = [f.key for f in store.list()]
    assert keys == ["b"]
