## ADDED Requirements

### Requirement: Explicit Web and API runtime boundary
The system SHALL organize the generated Next.js application as `apps/web` and
the Hono application as `apps/api` in a pnpm workspace. The API SHALL run in a
Node.js process independent of the Web development process. Browser code MUST
NOT import server infrastructure, database access, or service credentials.

#### Scenario: A developer starts the foundation locally
- **WHEN** the documented root development command is run with valid local
  environment configuration
- **THEN** it starts the Web and API processes and reports a usable local URL
  for each process or a clear process-specific failure

#### Scenario: A browser-facing module needs server data
- **WHEN** a Web module needs API data
- **THEN** it uses the API contract and does not import API internals or future
  database modules

### Requirement: Correlated API liveness contract
The API SHALL expose `GET /health` as a liveness endpoint. A successful response
MUST have status 200 and a body containing `status: "ok"`, `service: "api"`,
an ISO-8601 `timestamp`, and a UUID `requestId`. The response header
`X-Request-ID` MUST equal the body request ID. The endpoint MUST NOT require a
database connection or disclose configuration values.

#### Scenario: API creates a correlation ID
- **WHEN** a client calls `GET /health` without a valid `X-Request-ID` header
- **THEN** the API generates a UUID and returns it in both the response body and
  `X-Request-ID` response header

#### Scenario: API preserves a valid correlation ID
- **WHEN** a client calls `GET /health` with a valid UUID in `X-Request-ID`
- **THEN** the API returns that same UUID in the response body and response
  header

### Requirement: Stable safe error contract
The API SHALL map expected failures to a JSON body containing an application
error `code`, a safe human-readable `message`, and the request `requestId`.
Unknown failures MUST receive a response with a request ID but MUST NOT expose a
stack trace, internal module path, environment value, token, or dependency
connection detail.

#### Scenario: An API handler throws an unexpected error
- **WHEN** an unhandled error reaches the API error boundary
- **THEN** the response contains a safe generic error body with the correlated
  request ID and no internal error detail

### Requirement: Reproducible foundation verification
The repository SHALL document required runtime versions, non-secret environment
variables, package scripts, and local ports. It SHALL provide separate commands
for linting, type checking, unit tests, and a production build. The Web and API
health contract MUST be covered by automated tests before this change is marked
complete.

#### Scenario: A new developer verifies the foundation
- **WHEN** the developer follows the README using only documented non-secret
  configuration
- **THEN** the Web and API start, the health endpoint returns the documented
  contract, and the required quality commands complete successfully
