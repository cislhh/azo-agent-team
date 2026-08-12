## 1. Product Language and Shell

- [x] 1.1 Extract the current header, navigation, system status, content frame, and shared responsive padding into `apps/web/modules/app-shell`.
- [x] 1.2 Translate the visible workspace copy, page metadata, and README usage examples into Simplified Chinese while preserving API identifiers.
- [x] 1.3 Add a shell rendering check that verifies consistent frame structure and no horizontal overflow at desktop and mobile sizes.

## 2. Boundary and Review Conventions

- [x] 2.1 Add concise ownership and failure-behavior comments to the existing Hono route, shared health query, and error boundary where the logic is non-trivial.
- [x] 2.2 Add a convention review checklist to the next module's OpenSpec tasks and verify Web code imports only shared contracts at the API boundary.

## 3. Handoff

- [x] 3.1 Run lint, type-check, tests, build, and strict OpenSpec validation for the convention change.

### Next-module review checklist

- All user-facing copy is Simplified Chinese; stable API identifiers remain unchanged.
- The route renders inside `apps/web/modules/app-shell` and uses its shared padding.
- Web data access imports only shared contracts and calls a public Hono endpoint.
- Non-trivial Hono/query/error code has an ownership and failure-behavior comment.
- Tests cover success, empty, unavailable, authorization, and conflict states.
