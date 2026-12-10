# JanSaathi

JanSaathi is a hackathon MVP for exploring five fictional Uttar Pradesh schemes, understanding profile matches, and tracking grievances. Every scheme is labelled as sample data.

## Run locally

Install Docker Desktop with Linux containers. On Windows with WinGet, run `winget install -e --id Docker.DockerDesktop`. If WSL is missing, run `wsl --install` in an elevated PowerShell and restart Windows as prompted. Open Docker Desktop and wait for its engine.

```powershell
Copy-Item .env.example .env
# Fill in every value in .env, then run:
docker compose up --build
```

Use a strong SQL password with uppercase, lowercase, digits and punctuation such as `!` or `_`. Use a random JWT key of at least 32 bytes and an admin password of 10–128 characters. The first startup applies the migration and seeds the sample catalogue and administrator. SQL Server keeps data in the Compose volume.

Open [JanSaathi](http://localhost:8080), [Swagger](http://localhost:8080/swagger), or [health](http://localhost:8080/health).

If port 8080 is in use, set `APP_PORT=18080` in `.env` and use port 18080 in the browser.

1. Register a citizen and save a profile with age 22, annual income ₹120,000, category General, occupation Student and district Lucknow.
2. Review the matching reasons, required documents and next steps. Search by name or description and filter by scheme district.
3. File a grievance. Sign in as the seeded administrator to manage schemes and update the grievance status, then return as the citizen to check the update.

## Develop and test

For native builds on Windows, install the .NET and Node LTS toolchains with `winget install -e --id Microsoft.DotNet.SDK.10` and `winget install -e --id OpenJS.NodeJS.LTS`. Node 24 includes npm. Use a reachable SQL Server database and set `SQL_CONNECTION`, `JWT_KEY`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the API process environment.

```text
dotnet run --project api --urls http://localhost:5080
dotnet test tests -c Release
```

In another terminal, run `npm ci` and `npm start` from `ui`. The dev server proxies API requests to port 5080. Run `npm run build` for the production bundle.

See [DEPLOY.md](DEPLOY.md) for Azure and [PROGRESS.md](PROGRESS.md) for verification status.
