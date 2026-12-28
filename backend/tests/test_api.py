import pytest
import asyncio
import httpx
from app.main import app


async def request(path: str) -> httpx.Response:
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://test"
    ) as client:
        return await client.get(path)


def get(path: str) -> httpx.Response:
    return asyncio.run(request(path))


def test_disabled(monkeypatch):
    monkeypatch.delenv("ENABLE_SAMPLE", raising=False)
    assert get("/health").status_code == 200
    assert get("/ready").status_code == 503
    assert get("/api/v1/sample").status_code == 503


@pytest.mark.parametrize("days", [7, 14, 30])
@pytest.mark.parametrize("channel", ["", "&channel=Marketplace"])
def test_reconcile(monkeypatch, days, channel):
    monkeypatch.setenv("ENABLE_SAMPLE", "1")
    data = get(f"/api/v1/sample?days={days}{channel}").json()["data"]
    for p in ("current", "previous"):
        period = data[p]
        rows = period["rows"]
        assert len(period["daily"]) == days
        assert len(rows) == period["total"]["orders"]
        assert len({r["customer"] for r in rows}) == period["total"]["customers"]
        assert sum(r["revenue"] for r in rows) == period["total"]["revenue"]
        assert sum(d["orders"] for d in period["daily"]) == len(rows)
        if channel:
            assert all(r["channel"] == "Marketplace" for r in rows)
    for group in ("channels", "products", "customers"):
        assert (
            sum(r["revenue"] for r in data[group])
            == data["current"]["total"]["revenue"]
        )


def test_filters(monkeypatch):
    monkeypatch.setenv("ENABLE_SAMPLE", "1")
    for query in ("days=0", "channel=unknown", "days=x"):
        assert get("/api/v1/sample?" + query).status_code == 422


def test_docs_and_readiness(monkeypatch):
    monkeypatch.setenv("ENABLE_SAMPLE", "1")
    assert get("/docs").status_code == 200
    assert get("/ready").json()["data"] == {"status": "ready", "mode": "sample"}
    assert "/api/v1/sample" in get("/openapi.json").json()["paths"]
