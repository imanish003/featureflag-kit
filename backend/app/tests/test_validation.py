import pytest
from pydantic import ValidationError
from app.models import FlagCreate


def test_flag_key_accepts_lowercase_kebab():
    FlagCreate(key="checkout", enabled=True)  # single segment
    FlagCreate(key="new-checkout", enabled=True)  # multi segment
    FlagCreate(key="search-v2", enabled=False)  # digits ok


def test_flag_key_rejects_non_kebab():
    for bad in ["New_Checkout", "", "-leading", "trailing-", "has space"]:
        with pytest.raises(ValidationError):
            FlagCreate(key=bad, enabled=True)
