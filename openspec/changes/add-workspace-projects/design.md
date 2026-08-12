## Context

The current Web shell has truthful zero states but no business data source.
This change introduces the first durable domain slice: workspaces establish an
authorization scope and projects become the first owned planning records.

## Goals / Non-Goals

**Goals:**

- Use Prisma Migrate and PostgreSQL as the source of truth for workspace,
  membership, and project facts.
- Expose a small public project module interface behind Hono routes.
- Enforce membership and role rules in the domain module, not in UI controls.
- Make create and status transitions safe under retries and concurrent updates.
- Replace the Portfolio empty state with a real Chinese project workflow.

**Non-Goals:**

- Production authentication or Supabase integration; identity is an explicit
  local/test adapter in this slice.
- Team capacity, work allocation, invitations, billing, or Agent behavior.
- Direct browser access to Prisma or database credentials.

## Decisions

### 1. Prisma is a server-only data boundary

`packages/db` owns `schema.prisma`, migrations, and a singleton Prisma client.
The API domain module receives this client through its public factory, allowing
unit tests to use an in-memory/fake repository while PostgreSQL integration
tests exercise real constraints. Web imports only contracts.

### 2. Workspace authorization precedes project access

Every project command/query requires a workspace ID and actor identity. A
`Membership` with role `OWNER` or `ADMIN` may create/archive projects; any
active membership may list and read them. The domain module checks membership
before querying or mutating projects to avoid leaking existence.

### 3. Project lifecycle uses optimistic versions

Projects have `status` (`ACTIVE` or `ARCHIVED`) and integer `version`. Updates
require the expected version; a mismatch maps to a conflict error and does not
write. Creation enforces a workspace-scoped unique name in PostgreSQL and maps
duplicate names to a stable conflict code.

### 4. Local identity is explicit and replaceable

Until the authentication change lands, development uses a configured
`DEV_ACTOR_ID` and tests inject an actor. The adapter is named and isolated so
no caller mistakes it for authentication or authorization; production startup
fails when the development identity mode is enabled.

### 5. Hono routes remain thin

Routes parse Zod input, obtain actor context, invoke the project module, and map
typed failures. Comments identify the project feature ownership and the
authorization/conflict behavior. Transactions stay in the domain/data layer.

## Risks / Trade-offs

- **[Local identity is not secure authentication]** -> Keep it unavailable in
  production and make the future auth adapter a separate change.
- **[PostgreSQL increases setup burden]** -> Document `DATABASE_URL`, provide a
  migration command, and keep `/health` independent of the database.
- **[Version conflicts can surprise clients]** -> Return the current stable
  error code and require an explicit refetch before retrying.
- **[Fake repositories can diverge from Prisma]** -> Keep integration tests on
  PostgreSQL as a required gate for authorization and uniqueness behavior.

## Migration Plan

1. Add the Prisma package, schema, and first migration.
2. Add shared project contracts and API module routes.
3. Add local identity configuration and integration test setup.
4. Replace Portfolio empty state with the real list/create/archive flow.
5. Run migration, lint, type, unit, integration, E2E, and build checks.

Rollback removes the new routes and UI entry points; the migration is additive
and can be rolled back with a separately reviewed Prisma migration.

## Open Questions

None for this slice. Supabase identity mapping and invitation workflows belong
to a later authentication change.
