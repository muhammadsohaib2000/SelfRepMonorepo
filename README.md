# SelfRep Monorepo — Angular 14 UI + ASP.NET Core (ABP) Backend

This repository is a monorepo that contains both the Angular frontend and the ASP.NET Core backend of the SelfRep application. It follows the ABP (ASP.NET Boilerplate) architecture on the server and Angular CLI on the client.

The solution includes optional modules such as a chat module, Stripe connector, and Redis integration.

---

## Repository Layout

- `selfrep-angular-main/`
  - Angular 14 application (`SelfRep`) built with Angular CLI.
  - Uses ABP JavaScript resources and AdminLTE-based theme assets.
  - Dev script exposes `ng serve` on port 4200.
  - Environments configured for `production`, `staging`, and `uat` (see `src/environments/*`).

- `selfrep-dotnet-main/`
  - ASP.NET Core backend built on ABP with multiple projects:
    - `SelfRep.Web.Host` — web host (startup API/web project).
    - `SelfRep.Web.Core`, `SelfRep.Core`, `SelfRep.Application`, `SelfRep.EntityFrameworkCore` — core layers and EF Core integration.
    - `SelfRep.Migrator` — database migration/seed runner.
    - `SelfRep.ChatModule` — chat-related functionality.
    - `SelfRep.Stripe.Connector` — Stripe integration module.
    - `ISUCore.Redis` — Redis integration.
  - Solution file: `selfrep-dotnet-main/SelfRep.sln`.
  - Docker example: `selfrep-dotnet-main/docker/ng/docker-compose.yml` (maps host: `9901` for backend, `9902` for Angular image in a sample setup).

---

## Tech Stack

- **Frontend:** Angular 14, Angular Material, Bootstrap 4, AdminLTE styles, Toastr, Chart.js, SignalR clients
- **Backend:** ASP.NET Core (ABP), Entity Framework Core
- **Integrations/Modules:** Stripe connector, Chat module, Redis
- **Tooling:** Angular CLI, .NET SDK, Protractor/Karma (legacy), TSLint (legacy), Docker (optional)

---

## Quickstart

### 1) Backend (ASP.NET Core / ABP)

- Open `selfrep-dotnet-main/SelfRep.sln` in Visual Studio 2022 (or use `dotnet` CLI with a modern .NET SDK).
- Configure application settings (e.g., connection strings, keys) in the host project's configuration files (e.g., `SelfRep.Web.Host` appsettings).
- Initialize the database:
  - Set `SelfRep.Migrator` as the startup project and run it to create/update the database.
- Run the API:
  - Set `SelfRep.Web.Host` as the startup project and run.

Notes:
- Exact .NET SDK version depends on the project files; use Visual Studio 2022 or a recent `dotnet` SDK compatible with the solution.

### 2) Frontend (Angular)

From `selfrep-angular-main/`:

```bash
npm install
npm start
```

- Default dev server: http://localhost:4200
- Build targets and environments are configured in `selfrep-angular-main/angular.json`.

### 3) Docker (optional)

A sample compose file is available at `selfrep-dotnet-main/docker/ng/docker-compose.yml`.

```bash
# From: selfrep-dotnet-main/docker/ng
docker compose up -d
```

- Exposes backend on `9901` and Angular image on `9902` (as defined in the sample file).

---

## Scripts (Frontend)

From `selfrep-angular-main/package.json`:

- `npm start` — `ng serve --host 0.0.0.0 --port 4200 --open`
- `npm run start:hmr` — Hot Module Replacement serve
- `npm test` — Unit tests via Karma
- `npm run e2e` — E2E tests via Protractor (legacy)
- `npm run lint` — TSLint (legacy)

---

## Environments

- Angular environments: `src/environments/environment.ts`, `environment.prod.ts`, `environment.staging.ts`, `environment.uat.ts`.
- Backend environments are configured via appsettings and ASP.NET Core environment variables.

---

## Notes on Modules

- `SelfRep.ChatModule/` — Contains chat-related server-side logic.
- `SelfRep.Stripe.Connector/` — Provides Stripe-related server-side integration; ensure keys are configured securely.
- `ISUCore.Redis/` — Redis-related components; configure connection as needed.

---

## Licensing

- Frontend `package.json` lists `MIT` for the Angular project.
- Upstream framework licenses (e.g., ASP.NET Boilerplate/ABP) are included in `AspNetBoilerplate_License.md` under both frontend and backend directories.
- Verify licenses of any additional dependencies before distribution.

---

## Contributing

- Keep changes scoped to either `selfrep-angular-main/` (frontend) or `selfrep-dotnet-main/` (backend) when possible.
- Follow Angular and ASP.NET Core best practices and respect existing project conventions.

---

## Where to Learn More

- Angular CLI: https://angular.io/cli
- ASP.NET Boilerplate (ABP): https://aspnetboilerplate.com/
- Entity Framework Core: https://learn.microsoft.com/ef/core/
- Stripe: https://stripe.com/docs
- Redis: https://redis.io/docs
