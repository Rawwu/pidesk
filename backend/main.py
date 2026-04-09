from contextlib import asynccontextmanager

from fastapi import FastAPI

from config import load_config
from database import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup: initialize database and ensure default config exists."""
    await init_db()
    load_config()
    yield


app = FastAPI(title="PiDesk", version="0.1.0", lifespan=lifespan)


@app.get("/api/health")
async def health():
    return {"status": "ok", "version": "0.1.0"}
