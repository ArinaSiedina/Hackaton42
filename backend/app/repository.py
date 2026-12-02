"""Read the demo contract from SQLite, not from an in-memory fixture."""

from sqlmodel import Session, select

from . import models as db
from .schema import Bootstrap, Mission, MissionDetail


def _mission(session: Session, record: db.MissionRecord) -> Mission:
    source_links = session.exec(
        select(db.MissionSourceRecord)
        .where(db.MissionSourceRecord.mission_id == record.id)
        .order_by(db.MissionSourceRecord.position)
    ).all()
    return Mission.model_validate({
        **record.model_dump(exclude={"scope_team_id", "scope_site"}),
        "scope": {"team_id": record.scope_team_id, "site": record.scope_site},
        "source_ids": [link.source_id for link in source_links],
    })


def read_bootstrap(session: Session) -> Bootstrap:
    dataset = session.get(db.DatasetRecord, 1)
    profile = session.exec(select(db.ProfileRecord)).one()
    if dataset is None:
        raise RuntimeError("The demo dataset has not been initialized")

    teams = []
    for team in session.exec(select(db.TeamRecord).order_by(db.TeamRecord.id)).all():
        members = session.exec(
            select(db.TeamMemberRecord)
            .where(db.TeamMemberRecord.team_id == team.id)
            .order_by(db.TeamMemberRecord.position)
        ).all()
        teams.append({**team.model_dump(), "member_ids": [member.contact_id for member in members]})

    return Bootstrap.model_validate({
        **dataset.model_dump(exclude={"id"}),
        "profile": profile.model_dump(),
        "teams": teams,
        "contacts": [contact.model_dump() for contact in session.exec(
            select(db.ContactRecord).order_by(db.ContactRecord.id)
        ).all()],
        "sources": [source.model_dump() for source in session.exec(
            select(db.SourceRecord).order_by(db.SourceRecord.id)
        ).all()],
        "missions": [_mission(session, mission).model_dump() for mission in session.exec(
            select(db.MissionRecord).order_by(db.MissionRecord.id)
        ).all()],
        "progress": [progress.model_dump() for progress in session.exec(
            select(db.ProgressRecord).order_by(db.ProgressRecord.mission_id)
        ).all()],
        "notebook": [],
    })


def read_mission(session: Session, mission_id: str) -> MissionDetail | None:
    record = session.get(db.MissionRecord, mission_id)
    if record is None:
        return None
    mission = _mission(session, record)
    progress = session.get(db.ProgressRecord, mission_id)
    contact = session.get(db.ContactRecord, mission.contact_id)
    sources = [session.get(db.SourceRecord, source_id) for source_id in mission.source_ids]
    if progress is None or contact is None or any(source is None for source in sources):
        raise RuntimeError("Mission references are incomplete in the database")
    return MissionDetail.model_validate({
        "mission": mission.model_dump(),
        "progress": progress.model_dump(),
        "contact": contact.model_dump(),
        "sources": [source.model_dump() for source in sources if source is not None],
    })
