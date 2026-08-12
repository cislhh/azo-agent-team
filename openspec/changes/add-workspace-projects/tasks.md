## 1. Database and Contracts

- [x] 1.1 Add server-only `packages/db` with Prisma schema, PostgreSQL datasource, Workspace/Membership/Project models, indexes, and first migration.
- [x] 1.2 Add validated `DATABASE_URL` and explicit development identity configuration; reject development identity mode in production.
- [x] 1.3 Add shared Zod contracts for project summaries, list responses, create requests, update requests, and safe project errors.

## 2. Project Domain and Hono API

- [x] 2.1 Implement the public project repository/module interface with membership authorization, name uniqueness, status transitions, and optimistic version checks.
- [x] 2.2 Add Hono routes for project list, create, and update with Chinese-safe error mapping, request context, and ownership comments.
- [x] 2.3 Add unit tests and a PostgreSQL integration test suite for membership isolation, unique names, and concurrent version conflicts; the integration suite runs when `DATABASE_URL` is available.

## 3. Chinese Portfolio Workflow

- [x] 3.1 Add a server Web query and mutation client that calls the public Hono project routes through shared contracts.
- [x] 3.2 Replace the Portfolio empty state with a Chinese project list/create/archive workflow using the shared App Shell.
- [x] 3.3 Render loading, empty, validation, authorization, conflict, unavailable, and success states without client-only mock records.
- [ ] 3.4 Add Web/API tests and a browser E2E scenario for creating and seeing a persisted project.

## 4. Verification and Handoff

- [x] 4.1 Add migration and local PostgreSQL setup documentation without exposing secrets.
- [ ] 4.2 Run the convention checklist, lint, type-check, unit/integration/E2E tests, production build, and desktop/mobile checks. Lint, type-check, unit tests, and production build pass; PostgreSQL integration, browser persistence E2E, and live viewport checks remain pending because `localhost:5432` is not listening.
- [x] 4.3 Strictly validate the `add-workspace-projects` OpenSpec change; environment-gated tasks remain explicitly unchecked until PostgreSQL and browser E2E verification are available.
