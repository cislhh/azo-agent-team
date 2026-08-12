## 1. Boundary Design and Workspace Layout

- [x] 1.1 Write `docs/learning/release-0-boundary.md` and pass the teaching
  review for request flow, correlation, failure handling, and forbidden data
  paths.
- [x] 1.2 Check the installed Next.js engine constraint, select compatible
  exact Node.js and pnpm versions, and pin them in repository version files.
- [x] 1.3 Convert the root package into a pnpm workspace and move the generated
  Next.js application to `apps/web` without changing its visible behavior.
- [x] 1.4 Add explicit root and package scripts that start, lint, type-check,
  test, and build the Web and API packages without masking a failed process.

## 2. Shared Contracts and Hono API

- [x] 2.1 Add `packages/contracts` with Zod schemas and inferred TypeScript
  types for the health response and safe API error response.
- [x] 2.2 Create the Node.js Hono API package with a locally runnable entry
  point and `GET /health` response matching the shared contract.
- [x] 2.3 Add request-ID middleware that validates or generates a UUID, exposes
  it to handlers, and returns the same value in the response body and header.
- [x] 2.4 Add global expected-error and unknown-error mapping that returns the
  safe shared error shape and never exposes implementation details.
- [x] 2.5 Add validated environment loading and an `.env.example` containing
  only non-secret variable names and local defaults.

## 3. Verification and Handoff

- [x] 3.1 Add unit tests for generated and forwarded request IDs, the health
  response contract, and safe unknown-error behavior.
- [x] 3.2 Update the README with prerequisites, package layout, local ports,
  development commands, and a troubleshooting entry for an unavailable API.
- [x] 3.3 Run the required lint, type-check, unit-test, and production-build
  commands; record failures and their fixes in the implementation review.
- [x] 3.4 Validate the `release-0-foundation` OpenSpec change and submit the
  design and verification evidence for review before marking any task complete.
