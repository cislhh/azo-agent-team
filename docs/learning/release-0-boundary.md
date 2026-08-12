# Release 0 Boundary

This change establishes an explicit runtime and data boundary before product
modules are introduced.

## Request flow

`Browser -> Next.js Web -> Hono API -> Domain module -> Data`

- Browser code renders UI and calls public HTTP contracts.
- `apps/web` owns routes, layouts, and server-side page composition.
- `apps/api` owns HTTP parsing, request correlation, and safe error mapping.
- Future domain modules own authorization, invariants, and transactions.
- A future server-only database package owns persistence facts and migrations.

## Foundation contract

`GET /health` proves API process liveness only. It returns `status: "ok"`,
`service: "api"`, an ISO timestamp, and a UUID request ID. It does not require
Prisma, PostgreSQL, authentication, or any secret.

Expected failures have a stable code and safe message. Unknown failures retain
the request ID but never expose stack traces, paths, environment values, tokens,
or dependency details to the client.

## Deliberate deferrals

Prisma, Supabase Auth, memberships, resource-planning entities, queues, and
Agent execution are introduced by later OpenSpec changes with their own
authorization, transaction, retry, and test requirements.
