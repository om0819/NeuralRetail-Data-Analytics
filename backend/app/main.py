import os

from fastapi import FastAPI, HTTPException, Query

from app.sample import CHANNELS, dashboard

app = FastAPI(title="NeuralRetail local preview", version="0.1.0")


@app.get("/health")
@app.get("/api/v1/health")
def health() -> dict:
    return {"success": True, "data": {"status": "ok"}}


@app.get("/ready")
def ready() -> dict:
    if os.getenv("ENABLE_SAMPLE") != "1":
        raise HTTPException(503, "Preview disabled")
    return {"success": True, "data": {"status": "ready", "mode": "sample"}}


@app.get("/api/v1/sample")
def sample(
    days: int = Query(30), channel: str | None = Query(None, max_length=32)
) -> dict:
    ready()
    if days not in (7, 14, 30) or (channel is not None and channel not in CHANNELS):
        raise HTTPException(422, "Invalid sample filter")
    return {
        "success": True,
        "data": dashboard(days, channel),
        "message": "Sample records only",
    }
