## Context

The product currently has one visible workspace page and a separate Hono API.
The page owns most of its shell markup, while product copy is English. This is
acceptable for a visual spike but creates drift as projects, people, capacity,
and allocation routes are added.

## Goals / Non-Goals

**Goals:**

- Make Simplified Chinese the stable default for user-facing product text.
- Extract a shared Web application shell that owns header, navigation, content
  frame, and horizontal spacing.
- Keep Hono as the only API HTTP boundary and preserve shared contracts.
- Make comments explain ownership and failure behavior for non-trivial code.

**Non-Goals:**

- Translate external dependency names, TypeScript identifiers, URLs, or stable
  machine-readable error codes.
- Add a localization framework before a second language is required.
- Move domain rules into Hono routes or add business functionality.

## Decisions

### 1. Chinese copy first, identifiers remain stable

All visible labels, empty states, status messages, metadata, and README usage
examples will use Simplified Chinese. Code identifiers, API paths, schema keys,
and error codes remain English for interoperability and predictable contracts.
An i18n framework is deferred because there is only one supported language.

### 2. One shell owns the page frame

`apps/web/modules/app-shell` will own the fixed header, navigation, system
status area, and content wrapper. Route pages provide content slots and use the
same responsive horizontal padding token. Per-page headers and menus are
prohibited unless they are explicitly nested content controls.

### 3. Hono remains the HTTP adapter

Every browser-facing server query or mutation calls an `apps/api` Hono route
through a shared contract. Hono handlers parse inputs, establish context, call
public module interfaces, and map errors. They do not contain domain rules,
Prisma calls, or UI concerns.

### 4. Comments explain ownership, not syntax

Comments are required before non-obvious route, query, transition, or error
boundary blocks. Each comment states which feature owns the code, why the
boundary exists, and what failure behavior is intentional. Obvious variable
assignments do not receive comments.

## Risks / Trade-offs

- **[Chinese-only copy blocks future locales]** -> Keep stable identifiers and
  isolate visible copy in feature modules so an i18n layer can be added later.
- **[Shared shell becomes a dumping ground]** -> Keep domain data and rules out
  of the shell; accept only layout-level concerns.
- **[Comments become stale]** -> Review comments alongside behavior and prefer
  short ownership statements over duplicated implementation details.

## Migration Plan

1. Extract the existing workspace frame into the shared shell.
2. Translate the current visible copy and preserve API contract identifiers.
3. Add the convention review checklist to the next module's tasks.
4. Apply the shell to every new route before adding feature content.

## Open Questions

None for the next module. The next feature decision is the project/workspace
model, which should be designed as a separate OpenSpec change.
