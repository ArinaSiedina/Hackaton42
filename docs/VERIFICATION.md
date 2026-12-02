# First Shift — verification record

Recorded on **3 December 2026 (Europe/Prague)** during implementation. These results cover the working-tree checks performed by the implementation owner. The record distinguishes observed browser flows from engine checks; the published GitHub Pages site still requires verification.

## Automated and build checks

| Check | Result | Observed outcome |
| --- | --- | --- |
| Frontend production build (`npm run build`) | Passed | Strict TypeScript checking and the Vite production build completed successfully. |
| GitHub Pages asset verification (`VITE_BASE_PATH=/Hackaton42/ node scripts/verify-pages.mjs`) | Passed | The `/Hackaton42/` base passed validation: 65 referenced/public assets, 66 output files. |
| Mission engine tests (`npm test`) | Passed | 11 of 11 tests passed. |

The production build and asset checks passed again after the final CSS adjustment and browser-tab synchronization change. The presence of the deployment workflow does not establish a successful GitHub Actions run or a published website.

## Browser checks that passed

These are observed interaction checks in the browser, not a claim that every route or state has been tested.

| Area | Checked path | Result |
| --- | --- | --- |
| Portal tutorial | Open Daniel's contact → save it → open Notebook → explicitly open the saved contact card → complete the tutorial → start the first-day mission. | Passed |
| First-day access | Complete the priorities step, mark access as needing help, and continue to the field-note step. | Passed; the unresolved access item did not prevent that next step. |
| Draft persistence | Write a field-note draft → Save & exit → reload → resume the mission. | Passed; the draft remained available. |
| Waiting mission | Save the field note while an access item is still unresolved. | Passed; the first-day mission remained waiting and the next team mission was available. |
| Manual clarification answer | In the optional Demo Lab, record a manual answer of Tuesday at 10:00. | Passed; the answer was saved. |
| Source candidate review | Offer the v2 demo update containing Monday at 09:00. | Passed; the new answer appeared as a candidate requiring explicit acceptance. |
| Answer history | Accept the v2 candidate after the manual answer. | Passed; the new answer was saved and **Earlier answers (1)** retained the Tuesday-at-10:00 answer. |
| Phone layout, 390 × 844 | Open the home screen and inspect the mission entry point, artwork, and bottom navigation. | Passed; Start was visible and the illustrated navigation layout rendered. |
| Dialogue failure and replay | Make four poor choices → 100, 75, 50, 25, then 5 HP; close each consequence sheet; open the debrief; retry. | Passed; the debrief retained all four decisions, the retry reset HP to 100 and changed the scenario from a late handover to conflicting review expectations. |
| Browser-tab synchronization | Save a source in the desktop tab and inspect Notebook in the already-open phone preview without reloading. | Passed; the new source appeared. A demo reset also restored the first tutorial as the recommended entry point. |
| Team matching feedback | Make one selection in the team activity at 390 × 844. | Passed; the interface showed 1-of-3 selection feedback. Completion of that mission was not established by this check. |

The clarification/source-update checks use fictional local demo data. They do not test a live Škoda integration or email delivery.

## Narrow-screen correction

At a **320 × 640** viewport, a CSS minimum width of 320 px combined with the desktop browser's scrollbar produced a **15 px horizontal overflow**. The minimum width was changed to 280 px. The post-change browser check passed: both the content width and the available viewport width measured 305 px, with no horizontal overflow.

## Remaining verification

- Complete all six missions through the interface, including company and people-process activities.
- Dialogue success is covered by the engine tests; the browser checks below exercise failure and replay.
- Cover the remaining clarification combinations: in-person selection, opening an email draft, saving a pending note, and reopening it.
- Confirm user-visible recovery when browser storage is unavailable or cannot save.
- Check the remaining desktop layout, keyboard, safe-area, and enlarged-text cases.
- Confirm a successful deployment in the intended repository and open the actual GitHub Pages URL to verify artwork, mission entry, navigation, and reload behavior.

## Publication status

**Not yet verified as published.** No successful live GitHub Pages deployment is recorded in this verification snapshot. The expected address and setup steps remain in [DEPLOYMENT.md](DEPLOYMENT.md).
