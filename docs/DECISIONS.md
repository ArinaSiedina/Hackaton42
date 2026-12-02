# First Shift — product decisions

This document records the current agreed direction. It does not certify completed implementation, browser verification, or deployment. See [ROADMAP.md](ROADMAP.md) for the current delivery sequence and [DEPLOYMENT.md](DEPLOYMENT.md) for hosting.

## Product goal

Help new supervisors understand their company, team, responsibilities, information sources, and people processes through short practical missions. The first-day journey means a first day **in the leadership role**; the person may already know the company.

Use **English** for the application. Project discussions may remain in Russian.

The main journey starts with learning the portal and preparing for the first day. Missing information is a contextual help branch that appears when needed; it is not the main mission or a required episode for every learner.

## Mobile experience and visual direction

- Design the phone experience as its own composition, not a long stack of desktop panels.
- The main Missions screen combines an illustrated map with a prominent current-mission card. Its main button is **Start mission** or **Continue**, visible without searching the map or scrolling through introductory text.
- Use labeled map markers as another route to missions. A recommended next action remains visible alongside exploration.
- Use four labeled navigation destinations: **Missions**, **People**, **Knowledge**, and **Notebook**.
- Run an active mission on a focused full screen with a clear objective, step progress, one primary action, and a visible way to save and exit.
- Introduce features through contextual prompts during real actions. The tutorial is short, can be skipped, and can be revisited.
- Keep task copy brief. Show a relevant source fragment when needed and offer the full source separately.
- Use large touch controls and tap-based selection or connections. Dragging can be an additional interaction; essential actions must not depend on hover or an undisclosed swipe.
- Keep content usable with an on-screen keyboard, enlarged text, and device safe areas. Lists and full documents may scroll; avoid rigid viewport locking that hides content.
- Adapt the desktop composition to use its space while preserving the same route, state, artwork, and interaction language.

The user approved the cinematic mobile concept: **deep emerald surfaces, electric-green actions, warm illustrated scenes, large expressive headings, and clear controls**. Use original artwork across the whole interface—map, mission scenes, contacts, first-day views, and supporting pages. The app must use functioning UI over artwork, not flattened screenshots of controls.

The art direction is GTA-inspired and recognizably Škoda. The illustrated campus and people are fictional; the map is not a real site plan. A 3D world or game engine is unnecessary for this demo.

## Onboarding mission route

| Order | Mission | Main interaction | Useful result |
| --- | --- | --- | --- |
| 1 | **Learn the portal** | Open the buddy contact, save it, and find it in Notebook | Understand how to start a mission and retrieve saved information |
| 2 | **Your first day** | Choose initial priorities, check access, and record a useful buddy conversation | A personal first-day plan with clear completed and waiting tasks |
| 3 | **Meet your team** | Match situations to the appropriate contacts | A practical understanding of who helps with what |
| 4 | **Find your place** | Locate the team in the company and identify working connections | A simple view of the team's role in the organization |
| 5 | **Handle your first request** | Assemble a people-process route and select an applicable source | A reusable process reference |
| 6 | **Your first difficult conversation** | Make decisions, observe consequences, and replay a different variant | Feedback on a simulated leadership situation |

Use fictional examples for the published demo. Actual company roles, systems, process steps, and answer criteria must come from the event's supplied and approved inputs.

## Game mechanics

- One meaningful task per step, with immediate and understandable feedback.
- Different interactions—finding, selecting, connecting, sequencing, and dialogue decisions—rather than a series of reading screens.
- Short transitions, clear step completion, changes on the map, and useful saved cards provide the sense of progression.
- Contact cards, sources, process reminders, and personal notes form a useful collection in Notebook.
- A completed step records an action or result. Opening a person's card does not prove a real conversation took place or that access was granted.
- An outstanding real-world task can remain waiting while other available missions continue.
- Essential contacts, sources, and help remain accessible independently of game progress.
- Reopening the app resumes saved progress when browser storage is available.

## Technical and hosting decisions

| Area | Decision |
| --- | --- |
| Frontend | React, TypeScript, Vite, MUI with a custom theme |
| Mission content | Structured definitions rendered by supported interaction templates |
| Current hosting target | Public GitHub Pages from `ArinaSiedina/Hackaton42` |
| Pages persistence | Browser-local progress and notebook data, separated by demo profile |
| Pages routing | Hash routes and the `/Hackaton42/` deployment base |
| Profile selector | `employeeId`, such as `EMP-001`, selects a fictional profile; it is not authentication |
| Backend direction | Python, FastAPI, Pydantic, SQLModel, and initially SQLite |
| Backend hosting | Separate approved environment; GitHub Pages does not execute Python |
| Current company data | Fictional demonstration content only |

The first foundation's Python API remains a separate read-only development sample. The interactive Pages journey uses its browser-side mission catalog and local state. A later API integration must reconcile those contracts and add shared persistence and an appropriate access model.

A successful local build or the existence of a deployment workflow is not evidence that the site is live. Publication requires repository access, Pages configuration, and a successful deployment.

## Contextual missing-information branch

A learner can ask for help at a relevant mission step. This branch offers three actions:

| Action | Expected behavior |
| --- | --- |
| **Ask in person** | Show the responsible contact and question; retain the unresolved request while the learner seeks an answer. |
| **Prepare an email** | Show the known address and open a prefilled `mailto:` message in the learner's mail application. |
| **Check for updates** | Look for an applicable answer or source and present any candidate for review. |

- Opening `mailto:` means a message was prepared, not sent, delivered, or answered.
- Record or paste a received answer, with its contact and source when available. Retain the answer in Notebook for later use.
- A note such as “the contact does not know” can be saved while the question remains unresolved.
- A new source or answer requires explicit review and acceptance. It must not silently overwrite an earlier answer or complete unrelated mission steps.
- The related mission stays waiting where that answer is necessary; other available work remains accessible.
- Waiting and missing information never reduce HP. Switching between contact methods does not create duplicate requests.
- Full email sending, mailbox access, and automatic reply parsing are outside scope.

The Pages demonstration operates on its local demo knowledge. It must label any simulated source update accordingly. This does not constitute a live connection to a corporate database.

## Notebook and source provenance

- Store useful contact cards, source references, and personal notes or answers.
- Preserve the related question or topic, contact, capture time, source/version where available, and whether an item is user-reported.
- Keep answer history when newer information is accepted. Do not silently rewrite the earlier record.
- A personal note is not automatically published as shared official knowledge.
- In the future backend, shared **data issue resolution** and each learner's **mission progress** remain separate.
- Later policy changes do not retroactively revoke a completed mission or deduct HP.
- Browser-local data is not synchronized between devices; clearing site data removes local progress. Surface storage failures to the learner.

## Future data quality and document generation

These capabilities remain later implementation work, after the interactive demo and the actual event inputs are available:

- Import corporate exports and documents while retaining original provenance, versions, and applicability.
- Identify missing required fields, broken references, duplicate records, conflicting information, outdated information, and out-of-scope sources. Access permissions are a separate concern.
- Do not interpret absence from a partial export as proof that a skill, training activity, or other fact does not exist.
- Identify a missing fact by question/process plus team, site, role, and relevant dates.
- Recheck after imports, when a pending mission opens, and on the learner's request.
- Distinguish an authoritative matching fact from a possible document match that needs review.
- Generate source-linked mission **content as structured JSON** for supported templates, validate it, and review it before publication. Do not generate executable game code from documents.
- Insufficient evidence must not produce invented company facts or contacts; use a known clarification route where available.
- A changed source flags dependent missions for review. Historical attempts retain the mission and rubric versions they used.
- Use only the organizer-approved AI endpoint for any restricted event data. Provider secrets stay on the backend.

## Behavioral dialogue missions

- Show short conversations where decisions change the simulated situation and a scenario-specific health bar.
- Explain a decision's consequence in concise feedback. Failure includes a useful debrief and a new equivalent variant for retry.
- Keep scoring rules deterministic. Authored demo variants illustrate the mechanic; real company scenarios require mentor/content-owner review.
- **Provisional game balance:** start at 100 HP; finish with at least 70 HP, required objectives, and no scenario-defined critical violation. These figures are design choices to playtest, not validated assessment thresholds.
- HP describes the simulation, not an employee's competence or measured team trust.
- AI may prepare future draft variants for review; the current static demo does not need live AI to run.

## Decisions deferred to actual inputs

- Company-specific priority order, contacts, processes, and source authority.
- Supported data import formats and validation rules.
- Approved AI provider/endpoint and the mission publication review role.
- Reviewed dialogue content and final balance.
- Backend deployment, authentication, user-scoped access, and shared knowledge approval.
