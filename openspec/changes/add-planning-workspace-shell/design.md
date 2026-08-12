## Context

`release-0-foundation` established a separate Next.js Web process, Hono API,
and shared health/error contracts while deliberately preserving the generated
page. The first browser route therefore does not communicate the product or
exercise the runtime boundary. No database, identity, membership, project, or
allocation module exists yet, so the UI must not invent persisted records.

## Goals / Non-Goals

**Goals:**

- Make the root route recognizably belong to a resource-planning product.
- Provide a dense, responsive operational workspace with truthful zero and
  empty states.
- Read API liveness on the Web server and validate it with the shared contract.
- Degrade to an explicit unavailable state without exposing fetch failures.
- Keep route composition in `app/` and behavior in an owning Web module.

**Non-Goals:**

- Create projects, people, allocations, capacity records, or persisted demo
  data.
- Add authentication, authorization, Prisma, or a new API endpoint.
- Add a client-side state framework or turn the page into a Client Component.

## Decisions

### 1. Render an operational shell with truthful empty states

The page will show the product navigation, capacity summary, planning horizon,
and an empty planning table with zero counts. It will not use hard-coded sample
projects or people. This produces a real product surface without creating a
mock production data source.

### 2. Query health from a server-only module

`apps/web/modules/foundation` will own a small query that calls
`GET /health`, applies a short timeout, and parses the payload through
`@agent-team/contracts`. `app/page.tsx` will only await request-time rendering
and compose the module view. Browser code will not know the API origin.

A direct browser fetch was rejected because it would expose deployment
topology and require a CORS policy before any browser-owned API workflow exists.

### 3. Treat API availability as status, not page failure

Network failures, non-200 responses, and malformed payloads map to an
`unavailable` result. The rest of the workspace remains usable and does not
render internal error details. A successful result exposes only the safe
service name, timestamp, and request ID already defined by the shared contract.

### 4. Use server components and responsive CSS

The initial shell remains a Server Component because it has no interactive
business workflow. Lucide React provides consistent interface icons. Tailwind
utilities provide a compact desktop workspace that collapses navigation and
table columns on narrow screens.

## Risks / Trade-offs

- **[The shell can look more complete than the backend]** -> Zero values,
  unavailable actions, and empty states reflect only persisted capabilities.
- **[API startup order causes a temporary unavailable state]** -> The page
  remains functional and a reload rechecks health at request time.
- **[Server health fetch slows page rendering]** -> Use a short timeout and no
  retries for this non-critical status signal.
- **[New UI becomes a premature design system]** -> Keep components local to
  the workspace module until another page creates a real reuse case.

## Migration Plan

1. Add the Web dependencies and server health query.
2. Replace the generated page with the workspace composition.
3. Add query tests and run the full foundation quality suite.
4. Roll back by restoring the previous page and removing the Web-only module;
   no data or API migration is involved.

## Open Questions

None. Product mutations and their navigation destinations require later
OpenSpec changes backed by real domain and data modules.
