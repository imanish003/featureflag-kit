import importlib

from fastapi.testclient import TestClient


def _client_with_origins(monkeypatch, value: str | None) -> TestClient:
    if value is None:
        monkeypatch.delenv("CORS_ORIGINS", raising=False)
    else:
        monkeypatch.setenv("CORS_ORIGINS", value)
    import app.main as main

    importlib.reload(main)
    return TestClient(main.app)


def test_default_origin_allows_local_vite(monkeypatch):
    client = _client_with_origins(monkeypatch, None)
    r = client.get("/flags", headers={"Origin": "http://localhost:5173"})
    assert r.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_configured_origin_allows_portless_subdomain(monkeypatch):
    client = _client_with_origins(monkeypatch, "https://app.featureflag.localhost")
    r = client.get("/flags", headers={"Origin": "https://app.featureflag.localhost"})
    assert r.headers["access-control-allow-origin"] == "https://app.featureflag.localhost"


def test_unlisted_origin_is_not_allowed(monkeypatch):
    client = _client_with_origins(monkeypatch, "http://localhost:5173")
    r = client.get("/flags", headers={"Origin": "https://evil.example.com"})
    assert "access-control-allow-origin" not in r.headers
