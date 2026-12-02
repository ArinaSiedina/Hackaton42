"""Local demo settings. Relative paths always resolve from backend/, not cwd."""

import os
from dataclasses import dataclass
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_FIXTURE_PATH = BACKEND_ROOT.parent / "demo_data" / "first_shift.json"
CORS_ORIGINS = ("http://localhost:5173", "http://127.0.0.1:5173")


def _absolute_path(value: str | Path) -> Path:
    path = Path(value).expanduser()
    return (path if path.is_absolute() else BACKEND_ROOT / path).resolve()


@dataclass(frozen=True)
class Settings:
    database_path: Path
    fixture_path: Path

    def __post_init__(self) -> None:
        object.__setattr__(self, "database_path", _absolute_path(self.database_path))
        object.__setattr__(self, "fixture_path", _absolute_path(self.fixture_path))

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            database_path=Path(os.getenv("FIRST_SHIFT_DB_PATH", "data/first_shift.sqlite3")),
            fixture_path=Path(os.getenv("FIRST_SHIFT_FIXTURE_PATH", str(DEFAULT_FIXTURE_PATH))),
        )
