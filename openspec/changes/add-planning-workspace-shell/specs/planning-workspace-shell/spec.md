## ADDED Requirements

### Requirement: Visible resource-planning workspace
The Web root route SHALL render a recognizable resource-planning workspace and
MUST NOT contain generated Next.js starter instructions, deployment calls to
action, or framework branding as the primary experience.

#### Scenario: A user opens the root route
- **WHEN** the user visits `/`
- **THEN** the page presents product navigation, planning summary metrics, a
  planning horizon, and the current allocation workspace

### Requirement: Truthful pre-data state
Before project and capacity modules exist, the workspace SHALL render zero and
empty states and MUST NOT present hard-coded people, projects, allocations, or
utilization as persisted business data.

#### Scenario: No business data source exists
- **WHEN** the workspace renders before database-backed planning capabilities
  are introduced
- **THEN** all business counts are zero and the allocation area states that no
  planning records exist

### Requirement: Server-observed API availability
The Web server SHALL call the configured Hono API health endpoint with caching
disabled, validate a successful response using the shared health contract, and
render the API as online only when validation succeeds.

#### Scenario: API health is valid
- **WHEN** `GET /health` returns status 200 with a body matching the shared
  health schema
- **THEN** the workspace renders an online API status using only safe contract
  fields

#### Scenario: API health is unavailable or invalid
- **WHEN** the health request times out, fails, returns a non-success status, or
  returns a body that does not match the shared schema
- **THEN** the workspace renders an unavailable status and no internal error
  detail

### Requirement: Responsive operational layout
The workspace SHALL remain readable and navigable on mobile and desktop
viewports without overlapping controls, clipped labels, or horizontal page
overflow.

#### Scenario: A user opens the workspace on a narrow viewport
- **WHEN** the viewport is narrower than the desktop workspace layout
- **THEN** navigation, metrics, and allocation content reflow into a compact
  layout while preserving the primary status and empty-state information
