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
