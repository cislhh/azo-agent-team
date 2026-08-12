<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Agent-Team Agent Rules

## Project Purpose

This repository is the learner-owned implementation of an AI-enabled resource
planning platform. The learner writes product code. Agents teach, investigate,
review designs and code, and only make implementation changes when the learner
explicitly requests them.

## Mandatory Command Rule

- Read and follow `/Users/azo/.codex/RTK.md` before working.
- Prefix shell commands with `rtk`, for example `rtk pnpm lint` and
  `rtk openspec status`.

## Specification Source of Truth

- OpenSpec is the only formal source for requirements, designs, and tasks.
  Active work lives in `openspec/changes/`; accepted capabilities live in
  `openspec/specs/`.
- Create a change before new behavior or architecture changes. Do not implement
  until its required artifacts are apply-ready.
- Use the local OpenSpec lifecycle skills in `.agents/skills/` to propose,
  update, apply, sync, or archive a change.
- Do not maintain a parallel product specification in `docs/` or an agent plan.
  Teaching materials explain the work but do not supersede OpenSpec.
- Do not use `superpowers` skills in this repository. Prefer the OpenSpec
  lifecycle and the Matt Pocock skills named by the active change.

## Planned Architecture

- `apps/web` will own Next.js routing, layouts, Server Component page
  composition, and browser-facing UI.
- `apps/api` will own the Hono HTTP boundary and runs on the Node.js runtime.
- `packages/contracts` will own shared Zod request/response schemas and stable
  API error shapes.
- `packages/db` will be introduced with Prisma. It will own the schema,
  migrations, and server-only Prisma client.
- A future worker owns durable asynchronous work. It must not be hidden inside
  a web request.
- Do not create a package or generic abstraction without a current OpenSpec
  task and a real caller.

## Frontend Rules

- Keep `app/` limited to routes, layouts, route parameters, and composition.
  Put product behavior in its owning module.
- Read data and compose pages on the server by default. Use Client Components
  only for browser APIs and interactive leaves; do not turn an entire workspace
  page into a Client Component for convenience.
- UI controls may reflect permissions, but they never enforce permissions.
  Browser code must not access Prisma, service credentials, or business tables.
- Consume shared API contracts rather than recreating request, response, or
  error types in the UI. Render loading, empty, error, retry, and conflict
  states intentionally when the corresponding server behavior exists.
- Shared UI primitives remain presentation-focused. Do not place authorization,
  domain invariants, or data-access logic in them.

## Backend Rules

- A Hono route is an HTTP adapter: parse input, establish request context,
  invoke a public module command/query, and map known failures to the shared
  error contract. It must not contain domain rules or transactions.
- Each domain module exposes a small public interface. Other modules, routes,
  and tests use that interface and never import module internals.
- Validate untrusted input at the entry point with Zod. Zod validates shape;
  domain code must still enforce authorization, ownership, transitions, and
  other business invariants.
- Prisma is server-only and is accessed through the data boundary. The schema
  and Prisma Migrate are the physical database and migration source of truth.
- Put a transaction around one business state transition that must commit or
  roll back together. Keep transactions short; perform network calls, queue
  publication, and long computation outside them unless an explicit reliable
  delivery design exists.
- Treat retries and concurrent requests as normal. Define idempotency,
  optimistic version checks, or a documented conflict response before adding a
  side-effecting endpoint.
- Return stable, safe error codes for expected failures. Unknown errors receive
  a correlation ID, are logged without secrets or sensitive request bodies, and
  return no internal details to clients.

## Data, Security, and Testing

- Supabase Auth establishes identity only. Application `Membership` and
  `ProjectMembership` establish authorization; the browser never receives
  direct business-table access.
- Store work and capacity as integer minutes. Treat workspace calendar dates
  and UTC audit timestamps as distinct concepts.
- Do not use mocks in production modules or silently fall back to them. Mocks
  belong only in tests, local seeds, demonstrations, or an explicit `__dev__/`
  boundary.
- Test behavior through module public interfaces. Add unit tests for pure rules,
  PostgreSQL integration tests for authorization/transactions/concurrency, and
  E2E tests for user-critical workflows as each layer is introduced.
- Run the narrowest relevant check while working, then the change's required
  lint, type, test, and build checks before declaring work complete.

## Change Discipline

Before editing product code, identify the active OpenSpec change and task, the
affected requirement/scenario, the owning module, the data and authorization
truth, failure behavior, and required verification. Keep changes within that
scope. Do not replace evidence with optimistic claims.
