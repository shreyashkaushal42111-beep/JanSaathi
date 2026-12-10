# JanSaathi progress

| Stage | State |
|---|---|
| Backend | Release build passed with warnings treated as errors |
| Angular UI | Production build passed |
| Docker and Compose | Release publish layout and Compose configuration verified. Live container verification pending. |
| xUnit | 14 eligibility and authentication tests passed |
| Docs and CI | Runbooks written and workflow passed actionlint |

For the API, set SQL_CONNECTION, JWT_KEY (at least 32 UTF-8 bytes), ADMIN_EMAIL and ADMIN_PASSWORD (10–128 characters) in the environment. Start SQL Server and run `dotnet run --project api --urls http://localhost:5080`. Open /swagger or /health. The initial migration creates the tables and five fictional examples.

Backend Release build passed with warnings treated as errors. Database startup verification requires SQL Server.
For frontend development, run npm ci and npm start in ui with the API listening on port 5080. Production output is ui/dist/ui/browser.
Copy .env.example to .env, fill in all values, and run docker compose up --build. Open http://localhost:8080. This host has no Docker engine.
Run dotnet test tests -c Release for the unit suite.
Pending verification: run the Compose startup and smoke test with a Docker engine. The GitHub Actions workflow includes this check. Azure deployment instructions are in DEPLOY.md.
