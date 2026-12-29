import os

from fastapi import FastAPI, HTTPException, Query

from app.workspaces import router
from app.identity import configured, database
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
from app.sample import CHANNELS, dashboard

app = FastAPI(title="NeuralRetail", version="0.2.0")
app.include_router(router)


@app.exception_handler(SQLAlchemyError)
async def db_failure(request, exc):
    return JSONResponse(
        status_code=503, content={"detail": "Workspace service unavailable"}
    )


@app.get("/health")
@app.get("/api/v1/health")
def health() -> dict:
    return {"success": True, "data": {"status": "ok"}}


@app.get("/ready")
def ready() -> dict:
    if configured():
        with database().connect() as conn:
            conn.exec_driver_sql("SET LOCAL ROLE nr_api")
            conn.exec_driver_sql("select id from public.workspaces limit 0")
        return {"success": True, "data": {"status": "ready", "mode": "workspaces"}}
    if os.getenv("ENABLE_SAMPLE") != "1":
        raise HTTPException(503, "Preview disabled")
    return {"success": True, "data": {"status": "ready", "mode": "sample"}}


@app.get("/api/v1/sample")
def sample(
    days: int = Query(30), channel: str | None = Query(None, max_length=32)
) -> dict:
    if os.getenv("ENABLE_SAMPLE") != "1":
        raise HTTPException(503, "Preview disabled")
    if days not in (7, 14, 30) or (channel is not None and channel not in CHANNELS):
        raise HTTPException(422, "Invalid sample filter")
    return {
        "success": True,
        "data": dashboard(days, channel),
        "message": "Sample records only",
    }
