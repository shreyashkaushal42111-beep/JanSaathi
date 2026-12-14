# JanSaathi

JanSaathi helps Uttar Pradesh residents find schemes, check scholarship windows, look up local officers and representatives, and access voter services. The bilingual mobile interface supports manual search, chat and spoken instructions.

## Submission build

The Docker handoff bundle includes the Compose file for the application and SQL Server, a Windows launcher, and setup instructions. Extract [JanSaathi-Docker.zip](JanSaathi-Docker.zip), then run the included launcher. Open http://localhost:18080 once the stack is ready. The image targets Linux on x86-64.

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

1. Search a scheme such as PM-KISAN or UP scholarship. In scholarship details, choose the class and category to see eligibility, the application window, portal links and departmental contacts.
2. Choose a district, then a town/local body or a block/tehsil and Gram Panchayat.
3. Rural areas show Pradhan and Panchayat Secretary phone numbers from the [UP Panchayati Raj roster](https://panchayatiraj.up.nic.in/pblc_pg/Reports/PB2FormReport?District=FATEHPUR&ReportType=Filled). It lists ward-member counts, but not ward-member phone numbers or party details.
4. Urban areas link to the [UP Local Bodies Directorate](https://localbodies.up.nic.in/listnn.htm), [official ward list](https://sec.up.nic.in/site/ULBWard2017.aspx), and [2023 elected member result/contact list](https://sec.up.nic.in/site/ZYCResults2023.aspx). Results are labelled by year so citizens can confirm they remain current.

## Official catalogue sources

- [National Old Age Pension Scheme, Ghaziabad district](https://ghaziabad.nic.in/%E0%A4%B0%E0%A4%BE%E0%A4%B7%E0%A5%8D%E0%A4%9F%E0%A5%8D%E0%A4%B0%E0%A5%80%E0%A4%AF-%E0%A4%B5%E0%A5%83%E0%A4%A6%E0%A5%8D%E0%A4%A7%E0%A4%BE%E0%A4%B5%E0%A4%B8%E0%A5%8D%E0%A4%A5%E0%A4%BE-%E0%A4%AA%E0%A5%87/) · [integrated pension portal](https://sspy-up.gov.in/)
- [Mukhyamantri Kanya Sumangala Yojana process and document guide](https://mksy.up.gov.in/women_welfare/pdf/MKSY-Citizen-Process.pdf) · [application portal](https://mksy.up.gov.in/)
- [CM-YUVA scheme page](https://msme1connect.up.gov.in/scheme-list/-mukhyamantri-yuva-udyami-vikas-abhiyan-yojana-%28cm-yuva%29) · [application portal](https://diupmsme.upsdc.gov.in/)
- [Widow Pension Scheme government order, May 2025](https://mahilakalyan.up.nic.in/GOupload/bd9e230072025110758.pdf) · [application portal](https://sspy-up.gov.in/)

## Location lists

Local help uses dependent place lists. Select one of the 75 Uttar Pradesh districts, then choose a town/city from the [UP Urban Local Bodies Directorate's e-NagarSewa district lists](https://localbodies.up.nic.in/ulbdetails.html), or choose a development block and Gram Panchayat from the [UP Panchayati Raj representative roster](https://panchayatiraj.up.nic.in/pblc_pg/Reports/PB2FormReport?District=FATEHPUR&ReportType=Filled). This keeps block names aligned with the roster that supplies Gram Pradhan and Panchayat Secretary contacts. The separate village hierarchy uses the [Local Government Directory (LGD)](https://panchayat.gov.in/lgd/) mirror. Place results are cached by the API for 12–24 hours.

Town/city entries are taken from e-NagarSewa's Nagar Nigam, Nagar Palika Parishad, and Nagar Panchayat lists. Panchayati Raj district mobile contacts are loaded from the [official department contact list](https://panchayatiraj.up.nic.in/pblc_pg/Contact/ContactUs) and cached for 12 hours. If the source cannot be read, the app links to the directory instead of inventing a number.

## Voice-guided Saathi helper

The home screen's Saathi button opens a choice-based guide to scheme examples or local contacts. The local-help path asks one small question at a time and offers a listen button in English or Hindi. Issue choices use large icon-and-text buttons; contact details can be read aloud, including published rural phone numbers. No account, typed chat, or microphone is needed. This is a guided prototype, not a generative AI service.

## Develop

For native builds on Windows, install the .NET and Node LTS toolchains with `winget install -e --id Microsoft.DotNet.SDK.10` and `winget install -e --id OpenJS.NodeJS.LTS`. Node 24 includes npm. Use a reachable SQL Server database and set `SQL_CONNECTION`, `JWT_KEY`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the API process environment.

```text
dotnet run --project api --urls http://localhost:5080
npm ci && npm start   # run from ui in another terminal
npm run build         # run from ui for the production bundle
```

See [DEPLOY.md](DEPLOY.md) for Azure and [PROGRESS.md](PROGRESS.md) for verification status.
