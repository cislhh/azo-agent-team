## Why

The repository currently contains only a generated Next.js frontend. Before
adding product features, the learner needs a reproducible local foundation that
makes the browser, Next.js web application, Node.js API, and future database
boundaries explicit and observable.

## What Changes

- Convert the generated frontend into the `apps/web` member of a pnpm workspace.
- Add a Node.js Hono API in `apps/api` with a versioned health endpoint.
- Define a shared health and error contract, including request correlation IDs.
- Establish environment validation, development commands, and the initial
  lint, type, test, and build quality baseline.
- Document the deliberate deferral of Prisma, Supabase, Redis, Worker, and
  business modules until their Release 0 tasks begin.

## Capabilities

### New Capabilities

- `engineering-foundation`: Defines the workspace layout, Web/API boundary,
  correlated health contract, local startup, and quality checks required before
  product behavior is introduced.

### Modified Capabilities

- None.

## Impact

The repository structure, pnpm scripts, Next.js application location, and new
Hono API will change. This adds shared contracts and development tooling but no
database, authentication, authorization, or domain behavior.
