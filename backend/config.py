import json
from pathlib import Path

DATA_DIR = Path(__file__).parent / "data"
CONFIG_PATH = DATA_DIR / "config.json"
DB_PATH = DATA_DIR / "pidesk.db"

DEFAULT_CONFIG = {
    "weather": {
        "latitude": 32.7555,
        "longitude": -97.3308,
        "location_name": "Fort Worth, TX",
        "units": "fahrenheit",
    },
    "display": {
        "brightness": 100,
        "auto_dim_timeout_seconds": 600,
        "night_mode_start": "23:00",
        "night_mode_end": "06:00",
    },
    "news": {"sources": ["bbc", "reuters", "ap", "techcrunch"]},
    "photos": {
        "directory": "./photos",
        "slide_interval_seconds": 60,
    },
    "alarms": {"default_sound": "gentle_chime.mp3"},
    "time_format": "12h",
}


def load_config() -> dict:
    """Load config from disk, creating default if missing."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not CONFIG_PATH.exists():
        save_config(DEFAULT_CONFIG)
        return DEFAULT_CONFIG.copy()
    with open(CONFIG_PATH, "r") as f:
        return json.load(f)


def save_config(config: dict) -> None:
    """Write config dict to disk as formatted JSON."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with open(CONFIG_PATH, "w") as f:
        json.dump(config, f, indent=2)
