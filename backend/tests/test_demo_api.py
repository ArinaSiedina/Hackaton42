import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from sqlmodel import Session, select

from app.config import BACKEND_ROOT, DEFAULT_FIXTURE_PATH, Settings
from app.main import create_app
from app.models import ContactRecord, MissionRecord, ProgressRecord, SourceRecord


def settings_for(tmp_path: Path, fixture_path: Path = DEFAULT_FIXTURE_PATH) -> Settings:
    return Settings(database_path=tmp_path / "demo.sqlite3", fixture_path=fixture_path)


def test_read_only_endpoints_and_cors(tmp_path: Path) -> None:
    app = create_app(settings_for(tmp_path))
    with TestClient(app) as client:
        assert client.get("/health").json() == {
            "status": "ok", "service": "first-shift-api", "is_demo": True,
        }
        response = client.get("/api/v1/bootstrap")
        assert response.status_code == 200
        data = response.json()
        assert data["dataset_id"] == "first-shift-demo-v1"
        assert data["is_demo"] is True
        assert len(data["teams"]) == 1
        assert len(data["contacts"]) == 3
        assert len(data["sources"]) == 2
        assert data["progress"] == [{
            "mission_id": "find-missing-link", "status": "available",
            "contact_method": None, "last_checked_at": None,
        }]
        detail = client.get("/api/v1/missions/find-missing-link")
        assert detail.status_code == 200
        assert detail.json()["mission"] == data["missions"][0]
        assert detail.json()["contact"]["id"] == "marta-novak"
        assert [source["id"] for source in detail.json()["sources"]] == [
            "week-one-guide", "team-responsibilities",
        ]
        assert client.get("/api/v1/notebook").json() == []
        assert client.get("/api/v1/missions/unknown").status_code == 404
        assert client.post("/api/v1/missions/find-missing-link", json={}).status_code == 405

        local = client.get("/api/v1/bootstrap", headers={"Origin": "http://localhost:5173"})
        assert local.headers["access-control-allow-origin"] == "http://localhost:5173"
        other = client.get("/api/v1/bootstrap", headers={"Origin": "https://example.com"})
        assert "access-control-allow-origin" not in other.headers


def test_restart_keeps_stored_progress_and_does_not_duplicate_seed(tmp_path: Path) -> None:
    settings = settings_for(tmp_path)
    first_app = create_app(settings)
    with TestClient(first_app):
        with Session(first_app.state.engine) as session:
            progress = session.get(ProgressRecord, "find-missing-link")
            assert progress is not None
            progress.status = "pending"
            progress.contact_method = "in_person"
            session.add(progress)
            source = session.get(SourceRecord, "week-one-guide")
            assert source is not None
            source.title = "An independently updated source title"
            session.add(source)
            session.commit()

    second_app = create_app(settings)
    with TestClient(second_app) as client:
        data = client.get("/api/v1/bootstrap").json()
        assert data["progress"][0]["status"] == "pending"
        assert data["progress"][0]["contact_method"] == "in_person"
        assert next(source for source in data["sources"] if source["id"] == "week-one-guide")[
            "title"
        ] == "An independently updated source title"
        with Session(second_app.state.engine) as session:
            assert len(session.exec(select(ContactRecord)).all()) == 3
            assert len(session.exec(select(MissionRecord)).all()) == 1
            assert len(session.exec(select(SourceRecord)).all()) == 2


def test_broken_reference_is_rejected_before_database_is_created(tmp_path: Path) -> None:
    data = json.loads(DEFAULT_FIXTURE_PATH.read_text(encoding="utf-8"))
    data["missions"][0]["contact_id"] = "missing-contact"
    invalid_fixture = tmp_path / "invalid.json"
    invalid_fixture.write_text(json.dumps(data), encoding="utf-8")
    settings = settings_for(tmp_path, invalid_fixture)
    with pytest.raises(ValidationError, match="Broken reference"):
        with TestClient(create_app(settings)):
            pass
    assert not settings.database_path.exists()


def test_different_dataset_cannot_replace_existing_database(tmp_path: Path) -> None:
    settings = settings_for(tmp_path)
    with TestClient(create_app(settings)):
        pass
    data = json.loads(DEFAULT_FIXTURE_PATH.read_text(encoding="utf-8"))
    data["dataset_id"] = "another-demo-v1"
    other_fixture = tmp_path / "other.json"
    other_fixture.write_text(json.dumps(data), encoding="utf-8")
    with pytest.raises(ValueError, match="pinned to a different dataset"):
        with TestClient(create_app(settings_for(tmp_path, other_fixture))):
            pass
    with TestClient(create_app(settings)) as client:
        assert client.get("/api/v1/bootstrap").json()["dataset_id"] == "first-shift-demo-v1"


def test_relative_paths_do_not_depend_on_working_directory(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("FIRST_SHIFT_DB_PATH", "data/custom.sqlite3")
    monkeypatch.setenv("FIRST_SHIFT_FIXTURE_PATH", "../demo_data/first_shift.json")
    settings = Settings.from_env()
    assert settings.database_path == BACKEND_ROOT / "data" / "custom.sqlite3"
    assert settings.fixture_path == DEFAULT_FIXTURE_PATH
