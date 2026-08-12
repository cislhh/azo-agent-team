## ADDED Requirements

### Requirement: Durable workspace and project records
The system SHALL persist `Workspace`, `Membership`, and `Project` records in
PostgreSQL through Prisma Migrate. A project SHALL belong to one workspace, have
a non-empty name, an `ACTIVE` or `ARCHIVED` status, UTC timestamps, and an
optimistic integer version. Project names SHALL be unique within a workspace.

#### Scenario: A project is created
- **WHEN** an authorized actor submits a valid unique project name for a
  workspace
- **THEN** the system persists an active project with version 1 and returns its
  stable identifier and timestamps

#### Scenario: A duplicate project name is submitted
- **WHEN** an actor submits a name already used in the same workspace
- **THEN** the system returns a stable conflict error and creates no duplicate
  record

### Requirement: Workspace membership authorization
The project module SHALL require an active workspace membership for every
project read or write. Any active member MAY list projects. Only `OWNER` or
`ADMIN` MAY create, archive, or reactivate a project. UI visibility MUST NOT be
treated as authorization.

#### Scenario: A member lists projects
- **WHEN** an active member requests the workspace project list
- **THEN** the system returns only projects belonging to that workspace

#### Scenario: A non-member accesses projects
- **WHEN** an actor without an active membership requests or mutates projects
- **THEN** the system returns a safe authorization error without revealing
  project existence

### Requirement: Project API uses Hono and shared contracts
The API SHALL expose project operations through Hono routes using shared Zod
request/response contracts:
`GET /v1/workspaces/:workspaceId/projects`,
`POST /v1/workspaces/:workspaceId/projects`, and
`PATCH /v1/projects/:projectId`.

#### Scenario: A client lists projects
- **WHEN** a valid actor calls the workspace project list route
- **THEN** Hono validates the route parameters, invokes the public project
  query, and returns a contract-valid list response

#### Scenario: A client creates a project
- **WHEN** an authorized actor posts a valid name
- **THEN** Hono validates the body, invokes the project command, and returns a
  contract-valid project response

### Requirement: Optimistic project transitions
Project status updates SHALL require an expected version. A stale version,
unknown transition, or archived project update SHALL return a safe conflict or
validation error and MUST NOT silently overwrite another request.

#### Scenario: Two clients update the same project
- **WHEN** the second update uses a version older than the persisted project
- **THEN** the system returns a conflict response and leaves the newer state
  unchanged

### Requirement: Chinese Portfolio workflow
The Web Portfolio route SHALL render project records from the Hono API, provide
an authorized creation workflow, and display loading, empty, validation,
authorization, conflict, unavailable, and success states in Simplified Chinese.

#### Scenario: A user opens Portfolio with no projects
- **WHEN** the API returns an empty project list
- **THEN** the page renders a Chinese empty state and a create-project action

#### Scenario: A user creates a project
- **WHEN** the user submits a valid project name and the API accepts it
- **THEN** the new project appears in the list without inserting client-only
  mock data
