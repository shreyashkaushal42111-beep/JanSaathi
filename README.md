# JanSaathi

JanSaathi is an independent Uttar Pradesh scheme information and citizen-support app. The catalogue starts with three guides based on state government department pages and orders. Every guide links to its source and application portal. JanSaathi does not submit applications or make official eligibility decisions.

## Run locally

Install Docker Desktop with Linux containers. On Windows with WinGet, run `winget install -e --id Docker.DockerDesktop`. If WSL is missing, run `wsl --install` in an elevated PowerShell and restart Windows as prompted. Open Docker Desktop and wait for its engine.

```powershell
Copy-Item .env.example .env
# Fill in every value in .env, then run:
docker compose up --build
```

Use a strong SQL password with uppercase, lowercase, digits and punctuation such as `!` or `_`. Use a random JWT key of at least 32 bytes and an admin password of 10–128 characters. The first startup applies migrations and seeds the administrator and source-backed scheme guides. SQL Server keeps data in the Compose volume.

Open [JanSaathi](http://localhost:8080), [Swagger](http://localhost:8080/swagger), or [health](http://localhost:8080/health).

If port 8080 is in use, set `APP_PORT=18080` in `.env` and use port 18080 in the browser.

1. Browse scheme summaries without an account. Open an official source and application portal for current instructions.
2. Register to save applicant details, see possible profile matches, and build a saved-scheme shortlist.
3. Use the citizen dashboard to review possible matches, saved schemes, and support-request counts. Support requests have a reference number and status timeline.
4. For a complaint to a government department, use the official [Uttar Pradesh Jansunwai portal](https://jansunwai.up.nic.in/?language=en_US) to register and track it.

## Official catalogue sources

- [Mukhyamantri Kanya Sumangala Yojana process and document guide](https://mksy.up.gov.in/women_welfare/pdf/MKSY-Citizen-Process.pdf) · [application portal](https://mksy.up.gov.in/)
- [CM-YUVA scheme page](https://msme1connect.up.gov.in/scheme-list/-mukhyamantri-yuva-udyami-vikas-abhiyan-yojana-%28cm-yuva%29) · [application portal](https://diupmsme.upsdc.gov.in/)
- [Widow Pension Scheme government order, May 2025](https://mahilakalyan.up.nic.in/GOupload/bd9e230072025110758.pdf) · [application portal](https://sspy-up.gov.in/)

## Location lists

The issue form uses dependent, searchable place lists. Select one of the 75 Uttar Pradesh districts; then choose either a town/city from the [UP Urban Local Bodies Directorate's e-NagarSewa district lists](https://localbodies.up.nic.in/ulbdetails.html), or a tehsil/block and village from the [Local Government Directory (LGD)](https://panchayat.gov.in/lgd/) hierarchy. The village API is a read-only community mirror of LGD data. Results are cached by the API for 24 hours; if a source is unavailable, the form offers retry instead of asking the citizen to guess a place name.

Town/city entries are taken from e-NagarSewa's Nagar Nigam, Nagar Palika Parishad, and Nagar Panchayat lists. The city list is district-linked, while the rural list is tehsil-linked. These lists are used for selecting a demo report location; submitting the report still saves it only in this device's local storage.

## Voice-guided Saathi helper

The home screen's Saathi button opens a choice-based chat that guides people to scheme examples, a preselected local issue form, or complaint lookup. The helper reads instructions aloud in the selected English or Hindi interface language using the browser's built-in speech synthesis. It needs no account, API key, typed chat, or microphone; choices stay on the device. This is a guided prototype, not a generative AI service. If the browser has no speech voice installed, the same large on-screen choices remain usable.

## Develop

For native builds on Windows, install the .NET and Node LTS toolchains with `winget install -e --id Microsoft.DotNet.SDK.10` and `winget install -e --id OpenJS.NodeJS.LTS`. Node 24 includes npm. Use a reachable SQL Server database and set `SQL_CONNECTION`, `JWT_KEY`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the API process environment.

```text
dotnet run --project api --urls http://localhost:5080
npm ci && npm start   # run from ui in another terminal
npm run build         # run from ui for the production bundle
```

See [DEPLOY.md](DEPLOY.md) for Azure and [PROGRESS.md](PROGRESS.md) for verification status.
