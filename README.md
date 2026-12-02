# First Shift

A mobile-first, mission-based onboarding demo for new supervisors, prepared for the **Škoda Auto × 42 Prague hackathon**. English interface, illustrated mission scenes, React frontend, and a separate Python API foundation.

## Team development

For team collaboration, start with [GitHub Issues](https://github.com/ArinaSiedina/Hackaton42/issues) and read [TEAM_WORKFLOW.md](docs/TEAM_WORKFLOW.md). Each feature uses a short-lived branch and a pull request; do not develop experimental features directly on the published `main` branch.

## The experience

The mission map always offers a clear **Start mission** or **Continue** action. A focused mission screen shows one objective at a time; People, Knowledge, and Notebook remain available from the main navigation.

The onboarding route begins with **Learn the portal**, then **Your first day**. Later activities introduce the team and company structure, walk through a people process, and practice a short leadership dialogue. Missing information is a contextual help route, rather than the main onboarding mission.

The demo uses fictional people, `example.com` email addresses, source documents, company processes, and AI-generated artwork. It does not show real employee data, a real Škoda site plan, or official company guidance. Dialogue scoring illustrates a game mechanic, not a validated assessment of leadership ability.

## Run locally

Use **Node.js 24** and npm. **A GitHub commit does not update a Vite server already running on your computer.** To get the latest version in an existing Git clone, stop your dev server with `Ctrl+C`, run `git pull origin main` from the repository root, then restart Vite. If you previously unpacked a ZIP instead of cloning, clone this repository into a fresh folder (the ZIP has no Git history).

Fresh checkout on Windows PowerShell:

```powershell
git clone https://github.com/ArinaSiedina/Hackaton42.git
cd Hackaton42/frontend
npm ci
npm run dev
```

If you already cloned the repository:

```powershell
# Run from the repository root
git pull origin main
cd frontend
npm ci
npm run dev
```

The local address points to files on **your own machine**, not the latest GitHub commit.

From this directory:

```bash
cd frontend
npm ci
npm run dev
```

Open **http://127.0.0.1:5173/?employeeId=EMP-001**. Python is not required for the browser demo. Fonts and artwork are served with the app.

## GitHub Pages

The repository includes a build-and-deploy workflow for GitHub Pages. After the source is pushed to `main` and Pages is enabled, the expected demo address is:

**https://arinasiedina.github.io/Hackaton42/?employeeId=EMP-001**

This is the configured destination, not confirmation of a successful deployment. **A 404 before initial deployment is expected when Pages has not been enabled.** Open [repository Settings → Pages](https://github.com/ArinaSiedina/Hackaton42/settings/pages), set **Build and deployment → Source = GitHub Actions**, and re-run the **Deploy First Shift to GitHub Pages** workflow under Actions. The site is live only after the deployment job succeeds. The **Deploy First Shift to GitHub Pages** Actions run and the repository's Pages settings show deployment status.

See [deployment instructions](docs/DEPLOYMENT.md) for the one-time setup, local production check, and troubleshooting.

### Progress and saved answers

The Pages demo saves progress and notebook entries **in the current browser**, separately for the selected demo profile. Reloading the page keeps saved data when browser storage is available. Another browser or device has its own progress; clearing site data removes those local records. The app reports storage errors rather than promising a save that failed.

`employeeId` selects a fictional demonstration profile. It is not authentication, authorization, or a connection to an employee system. A user-entered note remains user-reported information; it does not become an official shared policy.

The site does not send emails or read a mailbox. A `mailto:` action, where available, opens the user's mail application. It cannot verify delivery or a response.

## Structure

| Directory | Purpose |
| --- | --- |
| `frontend/` | React, TypeScript, Vite, MUI, mobile interface, mission runtime, browser persistence |
| `frontend/public/art/` | Illustrated demo artwork used throughout the interface |
| `backend/` | Separate FastAPI, Pydantic, SQLModel, and SQLite foundation |
| `demo_data/` | Fictional seed data for the Python API foundation |
| `docs/` | Product decisions, delivery roadmap, artwork notes, and deployment guide |
| `scripts/` | Static build checks for the GitHub Pages deployment |

## Verify the Pages build

From `frontend/`:

```bash
VITE_BASE_PATH=/Hackaton42/ npm run build
node ../scripts/verify-pages.mjs
npm run preview
```

Open **http://127.0.0.1:4173/Hackaton42/?employeeId=EMP-001**. The build performs TypeScript checks; the deployment script verifies the project base path and generated asset files. Browser interaction and layout checks are separate from that static check.

For PowerShell, set `$env:VITE_BASE_PATH = '/Hackaton42/'` before `npm run build`.

## Separate Python API foundation

GitHub Pages serves static HTML, CSS, JavaScript, and assets. It does **not** run the Python backend. The browser demo currently uses its local mission catalog and browser storage; the API is retained as a starting point for the later data/import and shared-progress layers.

To run it locally with **Python 3.12+**, open a second terminal at the project directory:

```bash
cd backend
python -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

On Windows, use `.venv\Scripts\python.exe` instead of `.venv/bin/python`.

The existing read-only foundation serves:

- `GET /health`
- `GET /api/v1/bootstrap`
- `GET /api/v1/missions/find-missing-link`
- `GET /api/v1/notebook`
- Interactive API documentation at **http://127.0.0.1:8000/docs**

Its initial fixture is seeded into `backend/data/first_shift.sqlite3` once. Later starts preserve that database. The legacy missing-information fixture is an API development sample, not the browser demo's main onboarding journey. `backend/.env.example` documents optional paths; those variables must be exported in the shell.

From `backend/`, run `.venv/bin/python -m pytest` to check the API and SQLite seeding behavior.

Connecting a deployed backend will require an approved hosting environment, authentication, user-scoped storage, and a reviewed API contract. AI calls and provider credentials belong on that backend. No API keys or corporate secrets should be placed in frontend configuration or the public repository.

## Product direction

See [product decisions](docs/DECISIONS.md) and [the roadmap](docs/ROADMAP.md). Documents-to-mission generation, real company data imports, and corporate connectors require the actual event inputs and approved environment; they are not established by this static demo.
