## Why

The planning workspace currently has no persisted business facts. Without a
workspace and project model, the Portfolio view cannot support real ownership,
authorization, reporting, or later capacity and allocation workflows.

## What Changes

- Add a server-only Prisma package with PostgreSQL schema and first migration
  for `Workspace`, `Membership`, and `Project`.
- Define project statuses, ownership, timestamps, and workspace-scoped unique
  project names as data invariants.
- Add shared Zod contracts for listing, creating, and updating projects.
- Add public API module commands/queries and Hono routes for project list,
  creation, and status/archive updates.
- Establish a temporary explicit local identity boundary for development and
  tests; it MUST NOT be treated as production authentication.
- Replace the Portfolio empty state with a Chinese project list and creation
  workflow backed by the API, including loading, validation, authorization,
  conflict, and unavailable states.

## Capabilities

### New Capabilities

- `workspace-projects`: Defines workspace membership authorization and the
  project lifecycle exposed through contracts, Hono, and the Web UI.

### Modified Capabilities

None.

## Impact

This change adds `packages/db`, Prisma dependencies, PostgreSQL migration
artifacts, API project modules/routes, Web project data access, and a real
Portfolio route. Local development now requires a PostgreSQL connection for
project workflows, while the API health endpoint remains database-independent.
