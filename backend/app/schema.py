"""Versioned demo contract shared by the fixture and read-only API."""

from datetime import date, datetime
from typing import Annotated, Literal, Self

from pydantic import BaseModel, ConfigDict, Field, model_validator

Identifier = Annotated[str, Field(min_length=1, pattern=r"^[a-z0-9][a-z0-9.-]*$")]
Text = Annotated[str, Field(min_length=1)]


class ContractModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class Profile(ContractModel):
    id: Identifier
    display_name: Text
    role: Text
    team_id: Identifier


class Team(ContractModel):
    id: Identifier
    name: Text
    site: Text
    summary: Text
    member_ids: list[Identifier]


class Contact(ContractModel):
    id: Identifier
    name: Text
    role: Text
    team: Text
    email: Annotated[str, Field(pattern=r"^[^@\s]+@example\.com$")]
    expertise: list[Text]


class Source(ContractModel):
    id: Identifier
    title: Text
    version: Text
    status: Literal["demo"]
    content: Text
    effective_from: date
    owner_id: Identifier


class MissionScope(ContractModel):
    team_id: Identifier
    site: Text


class Mission(ContractModel):
    id: Identifier
    title: Text
    kind: Literal["clarification"]
    chapter: Text
    summary: Text
    briefing: Text
    question: Text
    estimated_minutes: Annotated[int, Field(gt=0)]
    contact_id: Identifier
    source_ids: list[Identifier] = Field(min_length=1)
    issue_key: Identifier
    scope: MissionScope


class MissionProgress(ContractModel):
    mission_id: Identifier
    status: Literal["available", "in_progress", "pending", "completed"]
    contact_method: Literal["in_person", "email"] | None
    last_checked_at: datetime | None


class Bootstrap(ContractModel):
    schema_version: Literal["1.0"]
    dataset_id: Identifier
    is_demo: Literal[True]
    profile: Profile
    teams: list[Team] = Field(min_length=1)
    contacts: list[Contact] = Field(min_length=1)
    sources: list[Source] = Field(min_length=1)
    missions: list[Mission] = Field(min_length=1)
    progress: list[MissionProgress]
    # Step 1 exposes a real empty notebook. Answer persistence is the next increment.
    notebook: list[dict[str, str]] = Field(max_length=0)

    @model_validator(mode="after")
    def validate_references(self) -> Self:
        groups = {
            "teams": [item.id for item in self.teams],
            "contacts": [item.id for item in self.contacts],
            "sources": [item.id for item in self.sources],
            "missions": [item.id for item in self.missions],
            "progress": [item.mission_id for item in self.progress],
        }
        for label, identifiers in groups.items():
            if len(identifiers) != len(set(identifiers)):
                raise ValueError(f"Duplicate IDs in {label}")

        def require(value: str, collection: str, path: str) -> None:
            if value not in groups[collection]:
                raise ValueError(f"Broken reference at {path}: {value!r} is not in {collection}")

        require(self.profile.team_id, "teams", "profile.team_id")
        teams_by_id = {team.id: team for team in self.teams}
        contacts_by_id = {contact.id: contact for contact in self.contacts}
        for team in self.teams:
            if len(team.member_ids) != len(set(team.member_ids)):
                raise ValueError(f"Duplicate team members in {team.id}")
            for member_id in team.member_ids:
                require(member_id, "contacts", f"teams.{team.id}.member_ids")
                if contacts_by_id[member_id].team != team.name:
                    raise ValueError(f"Contact {member_id} has a different team name")
        for source in self.sources:
            require(source.owner_id, "contacts", f"sources.{source.id}.owner_id")
        for mission in self.missions:
            require(mission.contact_id, "contacts", f"missions.{mission.id}.contact_id")
            require(mission.scope.team_id, "teams", f"missions.{mission.id}.scope.team_id")
            if teams_by_id[mission.scope.team_id].site != mission.scope.site:
                raise ValueError(f"Mission {mission.id} has a different site from its team")
            if len(mission.source_ids) != len(set(mission.source_ids)):
                raise ValueError(f"Duplicate source references in {mission.id}")
            for source_id in mission.source_ids:
                require(source_id, "sources", f"missions.{mission.id}.source_ids")
        if set(groups["progress"]) != set(groups["missions"]):
            raise ValueError("Every mission must have exactly one progress record")
        return self


class MissionDetail(ContractModel):
    mission: Mission
    progress: MissionProgress
    contact: Contact
    sources: list[Source]


class Health(ContractModel):
    status: Literal["ok"] = "ok"
    service: Literal["first-shift-api"] = "first-shift-api"
    is_demo: Literal[True] = True
