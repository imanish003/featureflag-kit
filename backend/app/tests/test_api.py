from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_create_then_list_flag():
    r = client.post("/flags", json={"key": "search-v2", "enabled": True})
    assert r.status_code == 201
    assert r.json()["key"] == "search-v2"
    assert r.json()["enabled"] is True

    r = client.get("/flags")
    assert r.status_code == 200
    assert any(f["key"] == "search-v2" for f in r.json())


def test_delete_flag_removes_from_list():
    client.post("/flags", json={"key": "temp", "enabled": False})
    r = client.delete("/flags/temp")
    assert r.status_code == 204
    r = client.get("/flags")
    assert all(f["key"] != "temp" for f in r.json())


def test_create_duplicate_flag_returns_409():
    client.post("/flags", json={"key": "dup-flag", "enabled": False})
    r = client.post("/flags", json={"key": "dup-flag", "enabled": True})
    assert r.status_code == 409


def test_delete_missing_flag_returns_404():
    r = client.delete("/flags/nonexistent-key")
    assert r.status_code == 404
