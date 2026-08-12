## ADDED Requirements

### Requirement: Simplified Chinese product language
The product SHALL use Simplified Chinese for user-facing navigation, headings,
labels, empty states, status messages, metadata, and README usage examples.
Stable code identifiers, URLs, schema keys, and machine-readable error codes
MAY remain English.

#### Scenario: A user reads the primary workspace
- **WHEN** the user opens a product route
- **THEN** visible product copy is Simplified Chinese and contains no English
  starter-product messaging

### Requirement: Shared application shell
The Web application SHALL provide one shared shell that owns the header,
navigation, system status area, content layout, and responsive horizontal
padding. Feature routes MUST render inside this shell instead of duplicating
their own global frame.

#### Scenario: A user navigates between product routes
- **WHEN** two product routes are rendered
- **THEN** their header, navigation, content alignment, and horizontal padding
  follow the same shell structure

### Requirement: Hono API boundary
Browser-facing server behavior SHALL call a Hono HTTP route through a shared
contract. Web modules MUST NOT import Hono internals, Prisma clients, or API
implementation modules.

#### Scenario: A feature needs server data
- **WHEN** a Web feature reads or mutates server state
- **THEN** it calls the public Hono endpoint and validates the shared response
  contract before rendering or acting on the result

### Requirement: Explainable non-trivial code
Non-trivial Hono routes, server queries, state transitions, and error boundaries
SHALL include concise comments explaining feature ownership, boundary purpose,
and intentional failure behavior.

#### Scenario: A reviewer inspects a feature boundary
- **WHEN** the reviewer opens a non-trivial route or server query
- **THEN** a nearby comment explains which feature owns it, why the boundary
  exists, and how expected failures are handled
