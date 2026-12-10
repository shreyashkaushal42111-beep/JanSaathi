# JanSaathi progress

| Stage | State |
|---|---|
| Backend | Release build passed with warnings treated as errors |
| Angular UI | Production build passed |
| Docker and Compose | Publish layout and Compose configuration verified. Live smoke test blocked until Windows restarts. |
| xUnit | 14 eligibility and authentication tests passed |
| Docs and CI | Runbooks written and workflow passed actionlint |

For the API, set SQL_CONNECTION, JWT_KEY (at least 32 UTF-8 bytes), ADMIN_EMAIL and ADMIN_PASSWORD (10–128 characters) in the environment. Start SQL Server and run `dotnet run --project api --urls http://localhost:5080`. Open /swagger or /health. The initial migration creates the tables and five fictional examples.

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
