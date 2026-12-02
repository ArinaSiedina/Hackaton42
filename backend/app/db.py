"""Database creation and one-time, validated demo seeding."""

from pathlib import Path

from sqlalchemy import Engine, event
from sqlmodel import Session, SQLModel, create_engine

from . import models as db
from .schema import Bootstrap


def load_fixture(path: Path) -> Bootstrap:
    return Bootstrap.model_validate_json(path.read_text(encoding="utf-8"))


def make_engine(database_path: Path) -> Engine:
    database_path.parent.mkdir(parents=True, exist_ok=True)
    engine = create_engine(
        f"sqlite:///{database_path.as_posix()}",
        connect_args={"check_same_thread": False},
    )

    @event.listens_for(engine, "connect")
    def enable_foreign_keys(connection, _record) -> None:
        cursor = connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    return engine


def initialize_database(engine: Engine, fixture: Bootstrap) -> bool:
    """Return True on the first seed; never reset an existing dataset or progress."""
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        existing = session.get(db.DatasetRecord, 1)
        if existing:
            if (existing.dataset_id, existing.schema_version) != (
                fixture.dataset_id, fixture.schema_version,
            ):
                raise ValueError(
                    "Database is pinned to a different dataset/schema. "
                    "Choose a new FIRST_SHIFT_DB_PATH for the new demo dataset."
                )
            return False

        session.add_all([
            db.TeamRecord(**team.model_dump(exclude={"member_ids"}))
            for team in fixture.teams
        ])
        session.add_all([db.ContactRecord(**contact.model_dump()) for contact in fixture.contacts])
        session.flush()

        session.add(db.ProfileRecord(**fixture.profile.model_dump()))
        session.add_all([db.SourceRecord(**source.model_dump()) for source in fixture.sources])
        session.flush()

        for mission in fixture.missions:
            session.add(db.MissionRecord(
                **mission.model_dump(exclude={"source_ids", "scope"}),
                scope_team_id=mission.scope.team_id,
                scope_site=mission.scope.site,
            ))
        session.flush()

        for team in fixture.teams:
            for position, contact_id in enumerate(team.member_ids):
                session.add(db.TeamMemberRecord(
                    team_id=team.id, contact_id=contact_id, position=position,
                ))
        for mission in fixture.missions:
            for position, source_id in enumerate(mission.source_ids):
                session.add(db.MissionSourceRecord(
                    mission_id=mission.id, source_id=source_id, position=position,
                ))
        session.add_all([db.ProgressRecord(**progress.model_dump()) for progress in fixture.progress])
        session.add(db.DatasetRecord(
            dataset_id=fixture.dataset_id,
            schema_version=fixture.schema_version,
            is_demo=fixture.is_demo,
        ))
        session.commit()
        return True
