import aiosqlite
from contextlib import asynccontextmanager

from config import DB_PATH

ALARMS_SCHEMA = """
CREATE TABLE IF NOT EXISTS alarms (
    id                     INTEGER PRIMARY KEY AUTOINCREMENT,
    label                  TEXT    NOT NULL DEFAULT 'Alarm',
    time                   TEXT    NOT NULL,
    days                   TEXT    NOT NULL DEFAULT '[]',
    enabled                INTEGER NOT NULL DEFAULT 1,
    one_time               INTEGER NOT NULL DEFAULT 0,
    sound_file             TEXT    NOT NULL DEFAULT 'gentle_chime.mp3',
    sunrise_window_minutes INTEGER NOT NULL DEFAULT 30,
    last_fired             TEXT,
    created_at             TEXT    NOT NULL DEFAULT (datetime('now'))
);
"""


async def init_db() -> None:
    """Create database tables on startup."""
    async with aiosqlite.connect(str(DB_PATH)) as db:
        await db.executescript(ALARMS_SCHEMA)
        await db.commit()


@asynccontextmanager
async def get_db():
    """Async context manager yielding an aiosqlite connection."""
    db = await aiosqlite.connect(str(DB_PATH))
    db.row_factory = aiosqlite.Row
    try:
        yield db
    finally:
        await db.close()
