"""SQLite tables. Source content and learner progress are stored separately."""

from datetime import date, datetime

from sqlalchemy import JSON, Column
from sqlmodel import Field, SQLModel


class DatasetRecord(SQLModel, table=True):
    __tablename__ = "dataset"
    id: int = Field(default=1, primary_key=True)
    dataset_id: str = Field(unique=True)
    schema_version: str
    is_demo: bool


class TeamRecord(SQLModel, table=True):
    __tablename__ = "team"
    id: str = Field(primary_key=True)
    name: str
    site: str
    summary: str


class ProfileRecord(SQLModel, table=True):
    __tablename__ = "profile"
    id: str = Field(primary_key=True)
    display_name: str
    role: str
    team_id: str = Field(foreign_key="team.id")


class ContactRecord(SQLModel, table=True):
    __tablename__ = "contact"
    id: str = Field(primary_key=True)
    name: str
    role: str
    team: str
    email: str
    expertise: list[str] = Field(sa_column=Column(JSON, nullable=False))


class TeamMemberRecord(SQLModel, table=True):
    __tablename__ = "team_member"
    team_id: str = Field(foreign_key="team.id", primary_key=True)
    contact_id: str = Field(foreign_key="contact.id", primary_key=True)
    position: int


class SourceRecord(SQLModel, table=True):
    __tablename__ = "source"
    id: str = Field(primary_key=True)
    title: str
    version: str
    status: str
    content: str
    effective_from: date
    owner_id: str = Field(foreign_key="contact.id")


class MissionRecord(SQLModel, table=True):
    __tablename__ = "mission"
    id: str = Field(primary_key=True)
    title: str
    kind: str
    chapter: str
    summary: str
    briefing: str
    question: str
    estimated_minutes: int
    contact_id: str = Field(foreign_key="contact.id")
    issue_key: str
    scope_team_id: str = Field(foreign_key="team.id")
    scope_site: str


class MissionSourceRecord(SQLModel, table=True):
    __tablename__ = "mission_source"
    mission_id: str = Field(foreign_key="mission.id", primary_key=True)
    source_id: str = Field(foreign_key="source.id", primary_key=True)
    position: int


class ProgressRecord(SQLModel, table=True):
    __tablename__ = "mission_progress"
    mission_id: str = Field(foreign_key="mission.id", primary_key=True)
    status: str
    contact_method: str | None = None
    last_checked_at: datetime | None = None
