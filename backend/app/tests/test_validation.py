import pytest
from pydantic import ValidationError
from app.models import FlagCreate


def test_flag_key_must_be_lowercase_kebab():
    FlagCreate(key="new-checkout", enabled=True)  # ok
    with pytest.raises(ValidationError):
        FlagCreate(key="New_Checkout", enabled=True)
