"""Read-only demo API. No mail integration, production authentication or mutations."""

from collections.abc import Iterator
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session

from .config import CORS_ORIGINS, Settings
from .db import initialize_database, load_fixture, make_engine
from .repository import read_bootstrap, read_mission
from .schema import Bootstrap, Health, MissionDetail


def get_session(request: Request) -> Iterator[Session]:
    with Session(request.app.state.engine) as session:
        yield session


SessionDependency = Annotated[Session, Depends(get_session)]


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings.from_env()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        # Validate before creating a database or writing any seed records.
        fixture = load_fixture(settings.fixture_path)
        engine = make_engine(settings.database_path)
        try:
            initialize_database(engine, fixture)
            app.state.engine = engine
            yield
        finally:
            engine.dispose()

    app = FastAPI(
        title="First Shift demo API",
        version="0.1.0",
        description="Public, GET-only API for fictional onboarding demo data.",
        lifespan=lifespan,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=list(CORS_ORIGINS),
        allow_credentials=False,
        allow_methods=["GET"],
        allow_headers=["Accept", "Content-Type"],
    )

    @app.get("/health", response_model=Health, tags=["health"])
    def health() -> Health:
        return Health()

    @app.get("/api/v1/bootstrap", response_model=Bootstrap, tags=["demo"])
    def bootstrap(session: SessionDependency) -> Bootstrap:
        return read_bootstrap(session)

    @app.get("/api/v1/missions/{mission_id}", response_model=MissionDetail, tags=["missions"])
    def mission(mission_id: str, session: SessionDependency) -> MissionDetail:
        result = read_mission(session, mission_id)
        if result is None:
            raise HTTPException(status_code=404, detail="Mission not found")
        return result

    @app.get("/api/v1/notebook", response_model=list[dict[str, str]], tags=["notebook"])
    def notebook() -> list[dict[str, str]]:
        return []

    return app


app = create_app()
