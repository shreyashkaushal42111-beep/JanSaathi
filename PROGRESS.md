# JanSaathi progress

| Stage | State |
|---|---|
| Backend | Release build passed with warnings treated as errors |
| Angular UI | Production build passed |
| Docker and Compose | Live Compose and SQL Server smoke test passed on port 18080; see latest run below. |
| xUnit | 14 eligibility and authentication tests passed |
| Docs and CI | Runbooks written and workflow passed actionlint |

For the API, set SQL_CONNECTION, JWT_KEY (at least 32 UTF-8 bytes), ADMIN_EMAIL and ADMIN_PASSWORD (10–128 characters) in the environment. Start SQL Server and run `dotnet run --project api --urls http://localhost:5080`. Open /swagger or /health. Migrations create the tables and load source-backed scheme guides.

Backend Release build passed with warnings treated as errors. Database startup verification requires SQL Server.
For frontend development, run npm ci and npm start in ui with the API listening on port 5080. Production output is ui/dist/ui/browser.
Copy .env.example to .env, fill in all values, and run docker compose up --build. Open http://localhost:8080.
Run dotnet test tests -c Release for the unit suite.
## Live Compose verification

On December 10, 2026, the Compose configuration check passed with throwaway credentials. Installed WSL 3.0.5 and Docker Desktop with Docker 29.10.1 and Compose 5.8.1. Docker identified Virtual Machine Platform as the reason its Linux engine could not start. Enabled that Windows feature with DISM, which returned 3010 (restart required). Live SQL startup, migration, and the HTTP smoke test are pending.

Follow-up on December 10: DISM reports Virtual Machine Platform as enabled, but the latest Windows kernel boot was at 12:14 AM IST, before the installation and feature change. Windows still reports a pending restart. Docker Desktop reports its Linux engine stopped with `WslVirtualMachinePlatformNotEnabled`, so no containers or SQL migrations ran.

At 10:21 PM IST, after a restart was reported, the connected host (`LAPTOP-MMVEDNB8`) still reported the same kernel boot time and the pending restart flag. The installed Docker Compose CLI passed configuration validation, but the isolated smoke stack timed out waiting for the stopped Linux engine. No application issue was observed because the containers never started.

At 10:23 PM IST, after a running Linux engine was reported, the connected session still returned `WslVirtualMachinePlatformNotEnabled`. A direct server probe and a fresh Compose run against its `desktop-linux` context both timed out. The SQL Server and HTTP smoke checks remain pending.

The latest check probed both visible contexts on `LAPTOP-MMVEDNB8`. The server probe timed out for `default` and `desktop-linux`, and Docker Desktop still reported stopped.

Apache already listens on host port 8080. Compose now accepts `APP_PORT` with a default of 8080. Configuration validation passed with `APP_PORT=18080`, and the live retry on that port still requires a responding Linux engine.

Reset idle WSL and restarted Docker Desktop. The new engine session still could not start, and Windows had no active Host Compute Service (`vmcompute`). Ran `Enable-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform -NoRestart` as administrator. It succeeded and returned `RestartNeeded: True`. EF Core independently generated the initial SQL Server schema, seed, and migration history script. Applying it to live SQL Server remains pending.

At 10:31 PM IST, retried after a full restart was reported. The connected Windows host still showed its 12:14 AM IST kernel boot and a pending restart. Docker Desktop was open, but its Linux engine still reported `WslVirtualMachinePlatformNotEnabled`. Compose configuration passed again on port 18080. Stack startup timed out at the Docker API before SQL Server or the app started.

Docker Desktop's latest screenshot still says Virtual Machine Platform is not enabled. An elevated Windows feature query now returns `VirtualMachinePlatform: Enabled`. The host still has a pending restart, so Docker has not loaded the feature yet. The Linux engine, SQL migration, and HTTP smoke test remain pending.

The GitHub Actions workflow targets an Ubuntu runner, supports manual dispatch, and smoke-tests the Compose stack on port 18080. It passed actionlint. This checkout has no Git remote, and the connected GitHub account has no accessible JanSaathi repository. No alternate Linux runner is configured in this session, so no remote run started. Azure deployment instructions are in DEPLOY.md.

Live Compose and SQL Server smoke test passed on port 18080 at 2026-12-10 23:08 +05:30. SQL health, EF migration and seed, SPA fallback, Swagger, citizen authentication, scheme matching, admin scheme CRUD, and grievance status were verified.

## Product UI refinement

The user clarified they wanted an app-like system inspired by useful service features, not a copy of a government website. Reworked the UI around the citizen's tasks: find schemes, understand possible matches, save a shortlist, keep application steps together, and file/track support requests. Added a compact home dashboard with match, shortlist, and support counts; focused navigation; search and category filters; and a minimal relevant profile. Login/register moved into a compact dialog. Removed unnecessary category, occupation, and district fields from the profile experience while retaining existing database columns for compatibility. Admin scheme and grievance tools remain available in their own app views. Three source-linked scheme guides are explicitly framed as guidance and point to official decision/application channels; sources are listed in README.md.

Angular production build and .NET Release publish passed for the refinement. The live Compose app remains on port 18080; reloaded and visually checked the citizen dashboard in the browser. `/health` previously returned `healthy`, `/api/schemes` returned three official guides, and the SPA root returned HTTP 200. No new database migration is needed for the profile-field simplification. Run with: start Docker Desktop, then `docker compose -p jansaathi-smoke up -d` from the repository; open http://localhost:18080.

Angular production build and .NET Release publish passed. Applied both product migrations to the live Compose stack on port 18080 without deleting its SQL volume. The citizen dashboard now has match, saved-scheme, support-request and scheme-guide counts; citizens can save/remove schemes; admin has service metrics; the scheme directory has sector filters; support requests have reference numbers and a status timeline; the UP Jansunwai official grievance portal is linked separately. `/health` returns `healthy`, `/api/schemes` returns three official guides and zero sample records, Swagger exposes the saved-scheme APIs, and the SPA root returns HTTP 200. Generated admin password is stored in gitignored `.env` under `ADMIN_PASSWORD`; use its `ADMIN_EMAIL` to sign in. Existing account data and grievances remain in the SQL volume.

Current URL: http://localhost:18080. To run it later, start Docker Desktop and run `docker compose -p jansaathi-smoke up -d` from the repository. The `.env` file contains the matching SQL, JWT, and admin environment values and must be kept private. Future fresh installs apply the same migration and seed the source-backed catalogue.

## Mobile citizen prototype

On December 11, 2026, replaced the signed-in portal flow with a no-login mobile-first citizen app. English is the default and Hindi is available from the header; language and selected city persist locally. Home offers scheme discovery, a three-step local issue report, and complaint tracking. Reports (including optional photos under 1 MB) are saved in browser local storage on that device only. The confirmation states that the report is a demo and is not sent to a government office. Complaint IDs can be searched; the status timeline starts at “Reported” and supports later illustrative progress/resolved states if supplied in local data.

The scheme finder filters sample listings by state and student/farmer/senior category. Every record is labelled “DEMO SCHEME” / “डेमो योजना”; detail pages explain that eligibility, documents, and application information are illustrative, not real government rules. No account is required for this prototype.

Verification: Docker multi-stage build completed successfully and the live app was rebuilt on port 18080. At a 360×800 browser viewport, switched to Hindi, filed a street-light demo report, opened its ID (`JS-261211-2521`), refreshed, and confirmed it appeared again in “मेरी शिकायतें”; ID lookup reopened its timeline. Restored the English interface after verification. Current URL: http://localhost:18080. Run with Docker Desktop started: `docker compose -p jansaathi-smoke up -d`.

## District-aware place picker

December 11, 2026: Replaced manually typed/random report locations with dependent lists. The header and report form use the same saved district. The form supports town/city selection from Uttar Pradesh e-NagarSewa's district-linked Nagar Nigam, Nagar Palika Parishad, and Nagar Panchayat tables, or rural village selection through district → tehsil/block → LGD village. Town labels and village labels identify their source separately. Search accepts place names; village choices also accept LGD code. A landmark remains optional. The report stores the selected names and continues to be a local demo only.

The API caches the directory results in memory for 24 hours and returns a retryable service error when a directory cannot be reached. Sources: [UP Local Bodies Directorate](https://localbodies.up.nic.in/ulbdetails.html) / [e-NagarSewa town lists](https://e-nagarsewaup.gov.in/ulbappsmain/showUlbList?type=NN), [Ministry of Panchayati Raj LGD](https://panchayat.gov.in/lgd/), and its [public district/sub-district/village data catalog](https://data.gov.in/catalog/local-government-directory-lgd).

Verification: Docker multi-stage build and .NET publish passed. Recreated the live app on port 18080; SQL stayed healthy and `/health` returned `healthy`. Live directory response returned 75 UP districts, 11 town/city entries for Lucknow, 5 Lucknow tehsils, and 221 villages in Bakshi Ka Talab. Checked the mobile form at 360×800: district-filtered town list was selectable, header-width content stayed within the 360px viewport, and no horizontal overflow occurred. Build/run: `docker compose -p jansaathi-smoke up -d --build`; open http://localhost:18080. If public directory sources are offline, retry is required to reload them.

## Saathi voice-guided helper

December 11, 2026: Added a large, easy-to-find Saathi helper on Home. It uses short, guided chat choices: find a sample scheme by person, start a problem report with the category already chosen, or open complaint ID lookup. The browser reads each step aloud in the selected interface language; the user can replay it. No microphone, login, free-form typing, API key, or third-party AI request is involved. The helper remains a clearly guided prototype; its scheme records and locally saved complaints are demos.

Verification: Docker multi-stage build and .NET publish passed. In the live app, checked Hindi helper, replay controls, the farmer scheme path (opens one farmer demo listing), the street-light report path (opens Step 2 with category preselected), and complaint lookup path (opens local complaints and ID search). No account or microphone prompt appeared. The live Compose stack is on port 18080; `/health` returns `healthy`. Run: `docker compose -p jansaathi-smoke up -d --build`.

## Local help and official complaints (December 11, 2026)

Replaced local fake complaint creation, device storage, complaint IDs, and status tracking with a district-aware local help directory. Citizens select a district and then a Nagar Nigam/Nagar Palika/Nagar Panchayat or a block/tehsil and village. Urban areas link to official Local Bodies and e-NagarSewa directories. Rural areas load district Panchayati Raj DPM/DIPM mobile contacts from the department's published directory and provide tap-to-call. The app explicitly labels this as a district department contact, not a Gram Pradhan number. Complaint submission/track action now opens UP Jansunwai. Prior fake complaint records are cleared from local storage on app startup. Scheme cards remain sample-only, and Saathi now guides to schemes, local help, or the government complaint site.

Sources: [UP Panchayati Raj district contact list](https://panchayatiraj.up.nic.in/pblc_pg/Contact/ContactUs), [UP Local Bodies contact list for Nagar Nigams](https://localbodies.up.nic.in/listnn.htm), [UP e-NagarSewa local body list](https://e-nagarsewaup.gov.in/ulbappsmain/showUlbList?type=NN), and [UP Jansunwai](https://jansunwai.up.nic.in/?language=en_US). The urban live place directory does not publish verified phone numbers for all Nagar Palika/Nagar Panchayat offices, so JanSaathi links to the official listings instead of recycling stale 2020 contact numbers.

Verification: `tsc --noEmit -p tsconfig.json` and Angular `ngc --noEmit -p tsconfig.json` passed. A full Angular bundle and live Compose rebuild are pending because this restarted Windows session currently has no `docker` command or Docker Desktop executable at the previously used paths; direct Angular `ng build` also cannot resolve workspace paths under the restricted host. Current changed files are not yet committed. To resume: start/install Docker Desktop, then run `docker compose -p jansaathi-smoke up -d --build`; check `/health`, load `http://localhost:18080`, and verify rural contact calls, urban official links, and government complaint redirect.

Follow-up correction: Removed the complaint link as well. There is no complaint or grievance option in Home, Local Help, or Saathi. Home now routes only to sample schemes and local office contacts; urban/rural contact directories remain the local-help paths. README reflects this. Angular `tsc --noEmit` and `ngc --noEmit` rechecked successfully; live bundle and Compose verification remain pending the unavailable Docker engine. `.git` is read-only in this session, so the change could not be committed.

## Citizen scheme search check: Old Age Pension (December 11, 2026)

Checked the citizen's scheme path with the requested query, “Old age pension.” It currently cannot be searched: the Angular scheme page has no search field, renders only three hard-coded demo cards, and does not call the public `GET /api/schemes` endpoint. The SQL catalogue migration also seeds Kanya Sumangala, CM-YUVA, and Widow Pension only; Old Age Pension is absent. So the user-facing result is no relevant scheme. Verified that district-government pages do publish an Old Age Pension guide; the app should add it from official guidance and show source/application links, without claiming automatic eligibility. Exact eligibility should be rechecked against the pension portal before implementing a match rule.

Reviewed sources: Ghaziabad district Old Age Pension page and Mau district Old Age Pension page. Interactive click-through remains pending because the app server cannot run in this session (Docker and .NET commands unavailable; Angular production bundling is blocked by the host path sandbox).

Follow-up fix: Added a citizen-facing scheme search that matches English, Hindi, and common Romanized Hindi names/benefits; added a sourced Old Age Pension guide with district-government and application links; kept the remaining cards explicitly labelled DEMO. The guide shows the income figures stated on the Ghaziabad district page, labels that source, and asks users to confirm current eligibility and document rules on the live portal. Executable search inputs returned exactly the pension guide for `old age pension`, `वृद्धावस्था पेंशन`, and `vridhavastha pension`; `spaceship` returned no results. TypeScript and Angular template checks passed. Live click-through remains pending because the app server cannot run in this session (Docker and .NET commands unavailable; Angular production bundling is blocked by the host path sandbox). The current citizen scheme search is a local guide catalogue; the API catalogue has not yet been unified with it.

## Manual user-path audit (December 11, 2026)

Checked the citizen error paths and rural contact path. Fixed a C# controller helper type mismatch that prevented the new `AreaContact` and `GramPanchayatContact` routes from compiling. Rural area selection now gets development-block names from the same UP Panchayati Raj roster used for Gram Panchayat contacts, instead of trying to match development blocks against LGD tehsil names. The UI also loads the published district Panchayati Raj phone as a clearly labelled backup contact. Error messages only offer Retry for network/list failures; retrying block, Gram Panchayat, or town lists keeps the citizen on the relevant step. District-list errors are now visible on Home. The app shows an area-list loading message and disables step-advance buttons while that list is loading. The Saathi speaker now reads the full scheme guide, including documents and next steps; district-selector accessibility text and municipal-body labels follow the selected language.

Verification: TypeScript and Angular template checks passed. Scheme search input/output checks passed for English, Hindi, transliterated Hindi, and an expected no-result query. A live backend/Compose run and .NET build could not be run here: neither `dotnet` nor `docker` is available in this session. Install the .NET SDK with `winget install -e --id Microsoft.DotNet.SDK.10` and Docker Desktop with `winget install -e --id Docker.DockerDesktop`. After the SDK is available, run `dotnet build api/JanSaathi.csproj -c Release`; then rebuild and smoke-test Compose on port 18080. Official roster block/Gram Panchayat retrieval has not yet been exercised through the API.

## Area contacts and dependent selections (December 11, 2026)

Fixed the district-selection cascade so a slow/failing tehsil or contacts request cannot prevent the kasba list from loading. Added retry messaging when an official town list is empty. Rural selection now uses district → block/tehsil → Gram Panchayat from the UP Panchayati Raj representative roster; the selected record shows published Pradhan and Panchayat Secretary numbers as tap-to-call and the source roster's ward-member counts. It explicitly says that individual ward-member numbers and party affiliation are not in that roster. Urban area cards link to the UP State Election Commission ward and 2023 result pages for ward, elected member, phone, and party details; the app labels results 2023 and asks the citizen to confirm they remain current. The town list includes Nagar Nigam, Nagar Palika Parishad, and Nagar Panchayat from e-NagarSewa.

Official sources: [e-NagarSewa town list](https://e-nagarsewaup.gov.in/ulbappsmain/showUlbList?type=NN), [UP Panchayati Raj GP representative roster](https://panchayatiraj.up.nic.in/pblc_pg/Reports/PB2FormReport?District=FATEHPUR&ReportType=Filled), [State Election Commission urban ward list](https://sec.up.nic.in/site/ULBWard2017.aspx), [2023 ULB elected-candidate result list with ward, party and mobile](https://sec.up.nic.in/site/NewWinnerList2023.aspx).

Verification: TypeScript and Angular template checks passed after the UI changes. Docker is not available in this session, so the updated API/UI are not live on port 18080 yet. The rural roster has not been smoke-tested through the app. Urban ward/member data is not loaded into JanSaathi's own dropdown at this stage.

## Sandila municipal label correction (December 11, 2026)

Fixed the misleading municipal card: it now says “Nagar Palika Parishad Sandila” and labels Hardoi separately as the district. Removed the unrelated District Planning Committee result URL (`ZYCResults2023.aspx`); it was not the ULB ward-winner list. The card now links to SEC UP's actual 2023 ULB declared-results page, which lists ward, winner, party, and mobile. Added a spoken explanation that councillors depend on the user's ward and that 2023 results may be outdated. Verified via the live directory that Sandila is a Nagar Palika Parishad in Hardoi, distinct from Hardoi Nagar Palika.

Sandila ward lookup is now in-app: after selecting Sandila and an issue, users can choose among the 23 member entries returned by the SEC 2023 filter and see the elected name, party, and published phone number, with click-to-call. The result is clearly dated 2023 and carries a currentness note. The official filtered SEC pages showed 23 Sandila member rows across their pages, so the app does not invent rows for wards absent from that source. Other municipal bodies still show the correct body name and a municipal contact link; their in-app elected-member lookup remains pending.

Source check: [SEC UP 2023 ULB declared results](https://sec.up.nic.in/site/NewWinnerList2023.aspx), [SEC UP 2023 ULB election landing page](https://sec.up.nic.in/site/ULBElection2023.html), [e-NagarSewa urban body list](https://e-nagarsewaup.gov.in/ulbappsmain/showUlbList?type=NPP).

Verification: `tsc --noEmit -p ui/tsconfig.json`, `ngc --noEmit -p ui/tsconfig.json`, and Angular production build passed. Tested the local UI against the live Compose API: Hardoi → town → Sandila → issue → Ward 1 displayed Rahul, Independent, and 9793324014 from the official 2023 result data. The preview is open at `http://localhost:18082/`. Compose at port 18080 was not rebuilt because Docker CLI is absent from this shell; the visible Compose app still serves its earlier image. The corrected source can be previewed at 18082.

## Low-literacy usability pass (December 11, 2026)

Removed the scheme “Who needs help?” student/farmer/senior filter. Added a one-question-at-a-time local help path: district is shown once in the header, then choose town/village, exact town or block, Gram Panchayat where applicable, and issue. Replaced the issue dropdown with large icon + label choices and added step count, back/next controls, inline validation, visible keyboard focus, and audio prompts on Home, each local step, and scheme details. Selecting a scheme or issue reads a short explanation; rural contact audio reads the published Pradhan and Secretary names/numbers. Hindi/English toggle and no-microphone operation remain.

Verification: `tsc --noEmit -p ui/tsconfig.json` and `ngc --noEmit -p ui/tsconfig.json` passed after the accessibility changes. `ng serve` could not bundle because the restricted session denies traversal to `C:\Users` from Angular's esbuild process. Docker is still unavailable, so no phone-sized live app smoke test/rebuild was possible. `PROGRESS.md` and README now describe the new flow.

## Follow-up small UI fix (December 11, 2026)

When English/Hindi is toggled to Hindi, town and block selectors now use the API's Hindi name when it exists; municipal body type labels are translated too. English remains the fallback when the official source does not provide a Hindi name.

Citizen-flow review found one related output mismatch: after choosing a town in Hindi, the final local-contact card still showed its English name. It now displays the same localized name the citizen selected.

Verification: TypeScript (`tsc --noEmit`) and Angular template (`ngc --noEmit`) checks passed. A production Angular build was retried, but esbuild cannot traverse the host's protected `C:\Users` parent directory in this session; this is an execution sandbox limitation, not a compiler diagnostic. Docker, .NET, and npm are not available as commands here, so the live app/SQL smoke test cannot be repeated in this session. Next useful check: rebuild and exercise town/village selectors in the live Compose app on port 18080 when a local Docker engine is exposed.

## Natural-language scheme search and suggestions (December 11, 2026)

The scheme finder now handles common English, Hindi, and Romanized Hindi descriptions, basic English typos/transposed letters, and phrases such as “my father needs monthly pension help.” While typing, it shows up to five matching guide suggestions; mouse/touch selection and Arrow Up/Down, Enter, and Escape are supported. Devanagari combining marks are preserved during normalization to avoid unrelated results. The pension guide remains linked to the district source, and sample schemes retain their demo labels.

Verification: TypeScript and Angular template checks passed. Executed catalogue search checks: `old age pension`, typo `old age pensoin`, `my father needs monthly pension help`, `वृद्धावस्था पेंशन`, `vridhavastha pension`, and `मेरे पिता को पेंशन चाहिए` each return only the Old Age Pension guide; `spaceship` returns no results. Browser/mobile interaction has not been exercised in this session. Search matching is a local synonym and typo-tolerance approach for this small catalogue, not an open-ended AI chatbot.

## UX and accessibility review (December 11, 2026)

Reviewed the citizen flow against UMANG's multi-channel citizen-service approach, W3C's autocomplete combobox pattern, and plain-language/mobile form guidance. Improved the scheme search accessibility: it now exposes combobox/listbox state and the active suggestion for screen readers; no-result feedback is announced; clearing search returns focus to the search box. The Saathi panel now has an accessible title and named controls, announces its message, and closes with Escape. Bottom navigation has an accessible name and current-page state. Added larger language/navigation touch targets, safe-area spacing for phones, and reduced-motion support.

Verification: TypeScript and Angular template checks passed; `git diff --check` passed. Tried `ng serve` for a live UI review, but this session's filesystem sandbox denies esbuild access to the protected `C:\Users` parent path, so a browser-level/mobile visual check could not be completed here. Manual real-device testing with a citizen remains valuable.

## Preview build and mobile visual check (December 11, 2026)

Resolved the earlier browser-check blocker by running Angular's build and dev server outside the restricted filesystem sandbox. Root cause: esbuild was denied access to the protected `C:\Users` parent while searching/resolving modules. The app builds successfully; the local preview is available at `http://127.0.0.1:4300/`.

Visually checked at 360 × 800 CSS pixels: Home fits without horizontal clipping; scheme search accepts “my father needs monthly pension help”; the suggestion appears; Enter opens the National Old Age Pension detail with its three sections visible and readable. The district list error is expected in this UI-only preview because the API backend is not running; area selection needs the Compose/API app for an end-to-end check. Viewport returned to its default size.

Live Compose and SQL Server smoke test passed on port 18080 at 2026-12-11 17:54 +05:30 using project 'jansaathi-smoke-0c5c7f27'. SQL health, EF migration and seed, SPA fallback, Swagger, citizen authentication, scheme matching, admin scheme CRUD, and grievance status were verified.

## District selection issue report (December 11, 2026)

The user's open `:4300` page was the Angular-only preview, whose API proxy target (`localhost:5080`) had no backend running; this caused the district request to fail and left the list empty. Verified the full Compose app at `http://localhost:18080/`: district API returns 75 official UP districts. Changed district to Lucknow and confirmed its dependent town list loaded 11 entries, including Lucknow Nagar Nigam; selected it successfully. The working Compose app is left open in the browser.

Smoke testing also exposed two maintenance issues and they are fixed: the smoke runner now uses a fresh Compose project/SQL volume per run (its old randomized password could not authenticate against the reused SQL volume), and it allows a caller-provided app port. The API scheme matcher now includes statewide schemes (blank district) when a citizen selected a district. Full Compose + SQL Server smoke passed on port 18081; the citizen profile matched statewide CM-YUVA, plus auth, official catalogue, SPA fallback, Swagger, admin CRUD, and grievance checks passed. Port 18080 remains occupied by the first working app stack.

## Saathi chat and local-help flow refinement (December 11, 2026)

Replaced the “Talk to your Saathi” prompt-only sheet with a chat-style helper. Citizens can type common needs in English, Hindi, or Romanized Hindi; local matching routes scheme requests to the existing guide and street/water/cleaning/light issues to the local-contact flow. Quick action buttons and text-to-speech remain. Replies use the app's built-in catalogue and intent patterns; messages stay in the browser and are not sent to a service.

The local-help town path now asks for ward before issue selection; Sandila exposes its available 2023 wards at that point. Removed the “Step x of y” counter and the “Official UP town list” label. Village results identify the Gram Pradhan (not a ward member) and state that Gram Panchayat elections are non-party based.

Verification: `tsc --noEmit -p ui/tsconfig.json` and `ngc --noEmit -p ui/tsconfig.json` pass. Angular production build was attempted but esbuild is blocked by Windows filesystem access to the parent `C:\Users` directory; no compiler error was reported. Docker/live Compose is not part of this UI change. Browser verified at `http://localhost:18082/`: chat question “old age pension for my mother” opened the National Old Age Pension guide; Hardoi → Sandila → Ward 1 → Street light displayed Rahul, Independent, and the SEC-listed number. The live preview shows the ward member card without clipping in the inspected viewport.

## Pension guide district mismatch fix (December 11, 2026)

Removed Ghaziabad-specific eligibility, income limits, documents, and amount from the shared Old Age Pension guide. The guide now clearly directs citizens to verify current eligibility, required documents, amount, and schedule on the official UP pension portal. Its source button follows the selected district: Hardoi shows Hardoi district's Integrated Pension Portal page, which itself points to SSPY; other districts go to the statewide SSPY portal. No Hardoi-specific eligibility conditions are asserted without a current official source.

Verified in the browser with Hardoi selected: the pension guide contains no Ghaziabad content, the Hardoi district source opens `hardoi.nic.in/service/integrated-pension-portal/`, and the separate application button opens SSPY. TypeScript and Angular template checks pass.

## District list and Hardoi village smoke check (12 December 2026)

Started the existing Compose SQL and app containers on port 18080. Angular serve now loads proxy.json by default and forwards /api requests to that backend. Start the Compose backend on 18080 before running the UI preview on 18082.

Verified 75 districts. In the Hindi browser UI both Local help and Saathi chat returned the same published Pradhan name and telephone link for Hardoi / AHIRORI / AHIRI. The upstream roster returned a 503 once and succeeded on retry.

## Statewide ward, pension and Gram Pradhan lookup · 13 December 2026

Published 13,802 historical 2023 ward results from the UP State Election Commission across all 75 district selections. The manual and chat flows use the same district, municipality, ward winner and party. Phone buttons use the number in that record when available. Pension links identify the selected district and the statewide application portal. Pradhan lookup uses the district Panchayati Raj roster for both typed questions and manual block selection.

Chrome checks passed for the ward and pension screens in Hardoi (Sandila ward 1, Rahul) and Lucknow (ward 1, Chandawati) on the final Compose build. Earlier end-to-end checks in Agra and Gorakhpur also matched manual and chat Pradhan names and published phones for Abhaudopura and Ammarpur. These are directory matches, not confirmation that someone currently holds office or answers the listed phone.

Run the app at http://localhost:18080/ or the Angular preview at http://localhost:18082/. Both returned HTTP 200 and the deployed API health check passed. The data import can resume with PowerShell 7 via ./scripts/refresh-wards.ps1. Use -Refresh for a fresh retrieval before rebuilding the app. District coverage was checked for all 75. Individual ward phones and rural records were not independently verified statewide.

## Mobile dashboard cleanup · 13 December 2026

Removed the home tagline, repeated district panel and promotional strip. Simplified the scheme and local contact headings and the chat entry. Checked the deployed home, schemes, local contacts and chat in Chrome at 360 CSS pixels in English and Hindi. All four opened without horizontal page overflow.

## Scheme updates, departmental contacts and voter help · 13 December 2026

Removed fictional scheme cards from the citizen catalogue. The header bell opens dated KAMAL and Ujjwala notices, with additional UP scheme coverage from Akashvani on demand. Pension and KAMAL details include published criteria and contact routes. KAMAL's 1076 link is a general departmental referral. District-directory lookups show a published officer number or explain the fallback. Voter help includes roll search, tracking, Forms 6/7/8 and 1950.

On the production Compose build, Chrome at 360px passed the bell, KAMAL details, officer contact and voter address-correction chat checks for Hardoi in English and Lucknow in Hindi. Both language news endpoints returned records and /health returned 200. Notices are sourced coverage rather than an exhaustive register of every government order.

## Four statewide scheme guides · 13 December 2026

Added PM-KISAN, PM-USP CSSS college scholarship, PM Ujjwala and Ayushman Vay Vandana (70+). Each bilingual guide shares eligibility, application steps, official portal and helpdesk across manual lookup and chat. Fixed full Hindi scheme names containing “प्रधानमंत्री” being routed to the village Pradhan lookup.

Rebuilt the Compose app on port 18080. Chrome at 360px checked all four schemes through manual search and typed chat in Hardoi (English) and Lucknow (Hindi). All eight pairs matched on eligibility text, application steps, portal and telephone link. Checks did not place calls or submit applications.

## UP pre-matric and post-matric scholarships · 13 December 2026

Added statewide guides for Classes 9–10, Classes 11–12 and eligible higher courses. Manual class/category selectors and typed chat use the same eligibility, application route and departmental contacts for General, SC, ST, OBC and minority applicants. The ST contact is the state Tribal Welfare office; the UP scholarship contact page lists an officer without a direct scholarship number.

Verified the deployed app in Chrome at 360px for Hardoi in English and Lucknow in Hindi. In each district, five cases covered Class 9 OBC, Class 10 SC, Class 11 minority, Class 12 General and post-intermediate ST. All ten manual/chat comparisons matched on eligibility, application instructions, portal and phone link. No calls or applications were submitted.

## Scholarship application windows and tracking · 13 December 2026

Class/category results show the dated 2026–27 Fresh and Renewal window assessment and the two matching student-login links. Read the official portal’s Pre and Post tables and login menu. School dates in the portal table differ from the reported October amendment, so both are attributed in the UI. The higher-study dates also match the 12 October ICAR-IVRI circular. The assessment is dated, not a live extension feed.

Chrome at 360px compared manual and chat deadlines and both status URLs for Hardoi in English and Lucknow in Hindi: class 9 OBC, class 12 SC and higher-study minority in each. All six comparisons passed. No student account was accessed.

## Automatic scholarship timetable checks · 14 December 2026

The background worker polls the official 2026–27 school and higher-study tables every 30 minutes, retries failures after five minutes, and stores the last successful dates and changes in SQL Server. Bell, manual lookup and new chat replies share one schedule. Newly listed timetable PDFs link to the source; dates appearing only inside a PDF require confirmation before applying them to a category.

The live poll returned 30 class/category/application-type records and zero changes. Chrome at 360px verified Hardoi and Lucknow using the actual closed dates and an isolated simulated Class 11 SC Fresh reopening. Both views showed the same dates and the bell displayed the simulated change. No test dates were written to the live database. The targeted .NET parser test passed.

## Docker submission · 14 December 2026

Prepared the Linux amd64 release tagged shreyashk101/jansaathi:2026.12.14. Updated the local demo on port 18080 to the release image and checked /health. A separate Compose run with generated credentials and a fresh SQL Server volume returned HTTP 200 at / and /health and served 13,802 ward records. Removed an unrelated village ward-count paragraph and corrected the spoken town-ward instructions. JanSaathi-Docker.zip contains Compose, the Windows launcher, an empty environment template and setup instructions. JanSaathi-Docker-With-Image.zip additionally includes the exported application image for manual import.
Docker Hub publication completed. Anonymous registry manifest verification returned HTTP 200 for tag 2026.12.14, digest sha256:97385b1e1bb5e8d1176c80bbc74df00b6ba2b8f896ba795ff31b1ea69d675b7e.
