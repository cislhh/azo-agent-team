## Why

The repository now has a working Web/API foundation, but the browser still
shows the generated Next.js starter page. A developer or reviewer cannot see
the resource-planning product, understand its operating model, or verify the
Web-to-API boundary from the primary application route.

## What Changes

- Replace the generated home page with a responsive resource-planning
  workspace shell designed for repeated operational use.
- Present the real current state: no projects, members, allocations, or
  capacity records exist until their backend changes are implemented.
- Query the Hono liveness endpoint from the Web server through the shared
  contract and render explicit online and unavailable states.
- Add focused tests for health parsing and failure handling.
- Remove remote font dependencies and starter-product messaging from the
  visible application.

## Capabilities

### New Capabilities

- `planning-workspace-shell`: Defines the visible resource-planning workspace,
  truthful empty states, responsive navigation, and API availability status.

### Modified Capabilities

None.

## Impact

The change affects `apps/web`, adds a Web dependency on the existing shared
contracts package and an icon library, and updates local environment and README
documentation. It does not add database tables, authentication, mock business
records, mutations, or new API endpoints.
