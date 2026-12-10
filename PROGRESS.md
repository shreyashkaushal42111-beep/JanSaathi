# JanSaathi progress

| Stage | State |
|---|---|
| Backend | Implemented. Build status below. |
| Angular UI | Production build passed |
| Docker and Compose | Pending |
| xUnit | Pending |
| Docs and CI | Pending |

For the API, set SQL_CONNECTION, JWT_KEY (at least 32 UTF-8 bytes), ADMIN_EMAIL and ADMIN_PASSWORD (10–128 characters) in the environment. Start SQL Server and run `dotnet run --project api --urls http://localhost:5080`. Open /swagger or /health. The initial migration creates the tables and five fictional examples.

Backend Release build passed with warnings treated as errors. Database startup verification requires SQL Server.
For frontend development, run npm ci and npm start in ui with the API listening on port 5080. Production output is ui/dist/ui/browser.
