# First Shift — delivery roadmap

This roadmap reflects the revised mobile-first journey and the approved illustrated design. It replaces the earlier plan that centered the demo on a missing-information mission. Product decisions are in [DECISIONS.md](DECISIONS.md); Pages setup is in [DEPLOYMENT.md](DEPLOYMENT.md). Actual checks and remaining verification are recorded in [VERIFICATION.md](VERIFICATION.md).

## Current delivery status

| Area | Status |
| --- | --- |
| Original React/Python foundation | Prepared in the earlier increment |
| Mobile-first illustrated redesign | Implemented; 390 × 844 browser check passed; 320 px horizontal overflow corrected and rechecked |
| Six-mission browser journey and saved state | Implemented; tutorial and selected first-day/resume/waiting flows passed; full six-mission UI route pending |
| Contextual clarifications and local demo updates | Manual answer → source candidate → acceptance → retained answer history passed in the browser |
| GitHub Pages workflow and deployment guide | Prepared; not proof of publication |
| Integrated build and behavior checks | Vite/strict TypeScript build, asset validation, and 11/11 engine tests passed again on the final CSS/source version |
| Phone/desktop browser interaction and visual checks | Targeted checks passed; remaining layout and full-route coverage listed in VERIFICATION.md |
| Live GitHub Pages deployment | Pending successful publication and verification |
| Corporate imports, shared backend progress, and AI generation | Later increments |

Update verification and publication statuses only from actual results. The availability of a script, a screenshot concept, or an expected URL does not establish a working deployment.

## 1. Complete the illustrated mobile interface

**Build:** the approved emerald/electric-green visual direction across the whole app; original campus and character artwork; the map with a prominent current-mission sheet; labeled bottom navigation; and focused full-screen mission steps.

**Done when:** Start or Continue is immediately discoverable, the current objective is clear, and People/Knowledge/Notebook are easy to return to. The phone layout handles safe areas, the keyboard, and enlarged text. Desktop uses an appropriate composition of the same content and imagery.

**Verified:** at 390 × 844, the home Start action is visible, the bottom navigation and artwork render, and team matching shows a clear 1-of-3 selection result.

**Also verified:** the 320 × 640 viewport no longer overflows horizontally after the minimum-width correction. The desktop map uses the intended two-column composition. Broader keyboard, safe-area, and enlarged-text coverage remains a later accessibility pass.

## 2. Make the first two missions a complete route

### Learn the portal

Open the buddy contact → save the contact → retrieve it from Notebook → show completion and **Start your first day**.

Use contextual prompts at the actual controls. Keep the tutorial brief, skippable, and repeatable. Its saved contact is a real demo notebook item.

### Your first day

Work through initial priorities, access readiness, and a useful buddy conversation. A conversation is recorded by its result; opening the contact is not sufficient. Unavailable access or a delayed response remains a visible waiting task.

**Done when:** the learner can start without explanation, complete the tutorial, continue to day one, save and exit, and resume the same progress after reloading the browser. Waiting tasks do not block unrelated available missions.

**Verified:** opening and saving Daniel's contact, explicitly opening the saved card from Notebook, completing the tutorial, and starting the first-day mission. The first-day flow continued from priorities and access marked as needing help to the field note. A field-note draft survived Save & exit, reload, and resume. Saving the field note left the mission waiting for the outstanding access task while the next team mission remained available.

**Validation pending:** additional recovery cases, including user-visible storage failures. These targeted results do not establish that every mission or browser combination has been checked.

## 3. Complete the practical mission set

**Build:** team responsibility matching, a simple company/team map activity, a people-process sequence with source selection, and a short leadership dialogue with feedback and replay variants.

**Done when:** each activity has a meaningful action, an understandable result, and concise feedback. Incorrect choices provide an opportunity to learn. Dialogue scoring and failure follow the authored demo rules; a retry uses a different equivalent variant. No simulation is presented as an official employee assessment.

**Verified:** the engine suite passed 11/11 tests. Browser interaction with team matching showed the 1-of-3 selection feedback.

**Validation pending:** completion of the full six-mission UI route, including company/process activities and dialogue success, failure, consequences, and replay variants.

## 4. Finish Notebook and contextual help

**Build:** persistent saved contacts, source references, and user notes; pending clarification requests; the three methods **Ask in person**, **Send email**, and **Check updates**; and a review step for a local demonstration source update. Send email opens a draft in the user's email app.

**Done when:** answers can be saved, revisited, and linked to their provenance. A prepared email is not marked sent. A source candidate requires acceptance. Earlier answers remain available after an update, and unrelated mission steps are not completed by resolving a question.

**Verified:** in the optional Demo Lab, a manual answer of Tuesday at 10:00 was saved. A v2 source answer of Monday at 09:00 was offered for explicit review. Accepting it saved the new answer and preserved the Tuesday answer under **Earlier answers (1)**.

**Validation pending:** the remaining in-person/email/pending-note/reopen combinations and user-visible storage failures. The checked source-update flow uses local demo data; it is not evidence of a corporate database connection.

## 5. Publish the runnable demo from GitHub

**Build:** a reproducible static bundle, correct `/Hackaton42/` asset base, hash routes, the `employeeId` demo selector, and the GitHub Actions Pages deployment.

**Done when:** the authorized source is in the intended repository, Pages is configured, the deployment succeeds, and the reported URL opens the working application with its artwork and mission entry point.

**Verified locally:** the Vite/strict TypeScript production build passed. The `/Hackaton42/` deployment check passed for 65 referenced/public assets and 66 output files. The workflow now runs `npm test` before the production build.

**Validation pending:** rebuilding and checking the final CSS version, successful GitHub Pages publication, and a browser check of the actual published site. No live deployment is established by the current results.

The expected URL is documented in [DEPLOYMENT.md](DEPLOYMENT.md). It is not a claim that deployment has already happened. Python is hosted separately; the Pages demo uses browser-local persistence.

## 6. Connect the actual event data and Python backend

Once the event inputs and hosting constraints are known, adapt the Python API to the interactive mission contract. Add the approved imports, source/version tracking, contextual data issues, user-scoped persistence, and required access checks.

**Done when:** a representative input produces traceable facts and usable mission context; the correct learner sees the applicable information; updating a source offers a reviewable change without overwriting an earlier note. Shared issue resolution remains distinct from personal progress.

**Decisions then:** import formats, source authority, authentication, approved backend deployment, and who can approve knowledge for shared use.

## 7. Generate and review missions from documents

Add document extraction and an organizer-approved AI adapter. Generate structured drafts for the existing interaction templates, validate them, and provide a review/publish step.

**Done when:** a supplied document produces a usable mission draft with traceable evidence and valid links. Unsupported claims are flagged before publication; source revisions mark dependent missions for review.

**Decisions then:** approved model/endpoint, document handling rules, review ownership, and mentor-reviewed behavioral rubrics.

## First presentation route

1. Open the phone-style mission map and tap **Start mission**.
2. Complete the short portal tutorial and retrieve a saved contact.
3. Begin **Your first day**, complete a practical step, and show a waiting real-world task.
4. Open Notebook to revisit the recorded information.
5. Play a short team/process activity or a dialogue decision and its consequence.
6. If relevant to the presentation, demonstrate a contextual information gap and explicit acceptance of a local source update.

Keep the missing-information example optional. The central story is learning the portal, entering a new role, understanding the organization, and taking useful next actions.
