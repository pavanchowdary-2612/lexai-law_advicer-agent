import json
from pathlib import Path

DATA_DIR = Path(__file__).parent / "data"
_countries_cache = None


def load_countries() -> list[dict]:
    """Load countries list (cached after first read)."""
    global _countries_cache
    if _countries_cache is None:
        with open(DATA_DIR / "countries.json", encoding="utf-8") as f:
            _countries_cache = json.load(f)
    return _countries_cache
