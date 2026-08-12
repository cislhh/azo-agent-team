## Context

`agent-team` currently contains the unmodified Next.js 16 frontend scaffold at
the repository root. The learner is moving from frontend-focused work toward a
production-shaped AI full-stack system and needs to understand the boundary
between a browser-facing web application and a Node.js API before introducing
database, identity, or domain behavior.

This is the first vertical slice of Release 0. It deliberately establishes an
observable Web/API foundation before the later Release 0 database and
authentication changes. The learner writes the implementation; the artifacts
in this change define and constrain that work.

## Goals / Non-Goals

**Goals:**

- Create a pnpm workspace with a Next.js Web application and an independently
  runnable Node.js Hono API.
- Make the health endpoint and expected error response testable through shared
  contracts and correlated request IDs.
- Establish a narrow local quality baseline and safe environment configuration.
- Preserve a clear path for a future server-only Prisma package without adding
  database or business behavior prematurely.

**Non-Goals:**

- Implement PostgreSQL, Prisma, Supabase Auth, Membership, or any product
  entity.
- Use a health endpoint to verify database connectivity or secret validity.
- Build API versioning, a generic HTTP framework, retries, queues, caching, or
  an Agent tool.
- Expose any service credential or direct database access to browser code.

## Decisions

### 1. Convert the root project into a small pnpm workspace

The generated Next.js application moves to `apps/web`. A new `apps/api`
package owns Hono and runs as a separate Node.js process. `packages/contracts`
owns the small shared health and error schemas. Root scripts orchestrate member
scripts without hiding which process failed.

This makes the runtime boundary visible on the first day. Keeping Next.js at
the root and adding an API directory later has a lower initial move cost, but
leaves package ownership and import direction ambiguous. A large monorepo tool
is not introduced because three packages do not justify it.

### 2. Hono is an HTTP adapter, not a domain layer

`apps/api` exposes `GET /health` through Hono middleware and route handlers.
It returns only the public contract and does not read a database. Later routes
will parse input and request context, call public domain-module interfaces, and
map known errors; they will not own business rules or transactions.

Using Next.js Route Handlers for all API behavior would be simpler in the short
term but would erase the course's explicit Node.js/Hono process boundary.

### 3. Correlation starts at the API boundary

API middleware accepts a syntactically valid incoming `X-Request-ID`; otherwise
it creates a new UUID. The selected ID is attached to the request context,
returned in the response header and body, and used in safe logs. Web server
calls to the API forward the header when one already exists.

This lets a learner trace one request without treating a correlation ID as an
identity or authorization mechanism. Trusting arbitrary unbounded header text
would permit log pollution, while generating unrelated IDs in each layer would
break correlation.

### 4. Contracts distinguish healthy, expected failure, and unknown failure

The shared health response contains `status`, `service`, `timestamp`, and
`requestId`. Expected failures use a shared error body containing stable
`code`, safe `message`, and `requestId`. Unknown failures never return stack
traces, environment values, tokens, or dependency details.

Zod validates the contract at HTTP boundaries but does not replace future
authorization or domain-invariant checks. A successful HTTP response only
proves the defined endpoint behavior, not the health of future dependencies.

### 5. Configuration and quality are explicit from the start

Environment variables are validated before a process begins serving requests.
The initial baseline adds separate scripts for linting, type checking, unit
tests, and production builds. Unit tests cover the contract and Hono handler;
browser E2E and PostgreSQL integration tests enter their own later changes.

Delaying all tests until business features exist would make the API contract
harder to change safely. Adding Docker, Supabase, or a test database now would
increase setup burden without testing any database behavior.

## Risks / Trade-offs

- **[Two local processes increase setup steps]** → Root scripts and README
  state each process, port, and failure mode explicitly.
- **[Health endpoint gives false operational confidence]** → Its contract says
  it reports API process liveness only; dependency readiness is a later,
  separately designed endpoint.
- **[Workspace migration breaks generated imports or scripts]** → Move the
  generated app first, run its existing lint and build checks, then add the API.
- **[Request IDs become accidental sensitive data]** → Generate opaque UUIDs,
  validate forwarded IDs, and forbid user or credential data in the value.

## Migration Plan

1. Record the learner's boundary design and select exact Node.js and pnpm
   versions compatible with the installed Next.js release.
2. Create the workspace layout and move the generated Web application without
   changing its user-facing behavior.
3. Add the contracts and Hono API, then verify the health contract in isolation.
4. Add root scripts, environment examples, and the initial test/type/lint/build
   checks.
5. Validate the OpenSpec change before considering the slice complete. If a
   move fails, restore the Web package to the previous known-working layout;
   no data migration or production state exists in this slice.

## Open Questions

- None. Exact versions are selected during implementation from the installed
  package engine constraints and then pinned in repository files.
