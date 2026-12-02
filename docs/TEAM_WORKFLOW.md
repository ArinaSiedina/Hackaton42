# Team workflow — First Shift

This guide is the working agreement for the 42 Prague × Škoda Auto hackathon. All demo work uses fictional or organizer-approved data; never commit company files, real employee details, API tokens, or private documents to this public repository.

## Sources of truth

- **main**: stable, demonstrable React app. A successful CI run is required before merging. GitHub Pages builds from main.
- **GitHub Issues**: scope, acceptance criteria, blockers and progress. Start with [open issues](https://github.com/ArinaSiedina/Hackaton42/issues).
- **docs/DECISIONS.md**: product choices; **docs/ROADMAP.md**: milestones; **docs/VERIFICATION.md**: tests actually performed.
- **docs/API_CONTRACT.md** (issue #2): future shared schema and API compatibility.

## Picking up work

1. Open a GitHub Issue and comment **"Taking this issue"** so parallel work is visible. An assignee is optional.
2. Start from the latest main. Create your own branch when work starts, using the name suggested in the Issue or `feature/<short-description>`. Avoid long-lived empty branches.
3. Keep changes scoped to the Issue. Update its description or add a comment before expanding the scope.
4. Push your branch and open a **Pull Request to main**; link `Closes #<issue>` where appropriate.
5. Ask a teammate to review the PR, run the checks, and merge only after the demo flow remains stable. Delete the branch after merging.

```bash
git clone https://github.com/ArinaSiedina/Hackaton42.git
cd Hackaton42
git switch main
git pull --ff-only origin main
git switch -c feature/my-change
# edit and test
git add .
git commit -m "Describe the user-facing result"
git push -u origin feature/my-change
```

If your clone already exists, skip `git clone` and `cd`.

## Checklist before a Pull Request

- [ ] Linked Issue and a brief explanation of the change.
- [ ] Screenshots or short recording for visible UI changes (mobile view especially).
- [ ] Tests added/updated for new game rules and data transformations.
- [ ] Frontend: `cd frontend && npm ci && npm test && npm run build`.
- [ ] Backend (when touched): install `backend/requirements.txt`, then run `python -m pytest` from `backend`.
- [ ] No corporate datasets, personal data, passwords, secrets, or `.env` files.
- [ ] Existing tutorial, Start/Continue, local Notebook and Pages base path remain working.
- [ ] Relevant `docs/` files updated if architecture, behavior or deployment changed.

**Note:** run the Python commands in a dedicated Python environment (venv or equivalent).

## Parallel work boundaries

| Area | Preferred ownership boundary | Coordinate with |
| --- | --- | --- |
| Mobile/gameplay (#1, #7) | `frontend/src/screens/`, `frontend/src/components/`, styles | Mission runtime owners before modifying shared game rules |
| Mission contracts (#2) | `docs/API_CONTRACT.md`, `frontend/src/game/types.ts`, Pydantic schemas | All backend and generator workstreams |
| Imports and data quality (#3) | `backend/app/` integration modules and tests | Mission contracts, clarification sources |
| Mission generator (#4) | New backend generation modules and draft validation | Mission contract and approved data-source rules |
| AI helper (#5) | Server-side provider adapter and grounded answers | Data/source adapter; AI credentials are never browser-side |
| Clarifications (#6) | Pending questions, local notes, source update workflow | Data-quality state and mission progress |

Do not silently edit the same common types or schema in parallel. Describe the proposed contract change in Issue #2 and agree on it first. For large cross-cutting changes, merge the shared contract PR first.

## Shipping

A **successful Pages workflow** and a successful live-site visit are separate checks. Publishing `main` changes the demo for everyone, so protect the stable flow. Never claim backend APIs run on GitHub Pages: Pages hosts the static frontend only.

## Recommended hackathon cadence

Keep updates short and factual: **done / next / blocked** in the relevant Issue. Raise missing event data and AI access limitations immediately. Prioritize a working end-to-end demo over polishing unused backend features.

## Product guardrails

- The primary onboarding route is **Learn the portal → Your first day → team and process missions → leadership dialogue**.
- Missing information is contextual help, not the main storyline.
- Live-person tasks can remain **Waiting** without penalty; `mailto:` does not mean email was sent.
- User-supplied notes remain personal until an approved source/owner confirms them.
- HP and behavior scores are game mechanics, not official assessments.
- AI answers must cite applicable sources or report insufficient information.
