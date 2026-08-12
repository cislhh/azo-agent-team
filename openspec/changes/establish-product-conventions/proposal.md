## Why

The first visible workspace established the product direction, but its copy is
still English and its shell rules are implicit in one page. Future modules
will drift unless the product language, fixed application layout, and Hono
boundary are recorded as explicit engineering requirements now.

## What Changes

- Define Simplified Chinese as the default user-facing language for product
  navigation, labels, states, errors, metadata, and documentation examples.
- Define one shared application shell with fixed header, navigation, content
  layout, and consistent horizontal padding across routes.
- Require browser-facing API behavior to cross the Hono HTTP boundary and use
  shared contracts; UI code MUST NOT import Hono internals.
- Require non-trivial Hono routes and domain-facing code to include concise
  comments explaining ownership, purpose, and important failure behavior.
- Add a review checklist for these conventions before each module is marked
  complete.

## Capabilities

### New Capabilities

- `product-conventions`: Defines the product language, application shell,
  Hono boundary, and code-explanation requirements for future modules.

### Modified Capabilities

None.

## Impact

This is a cross-cutting convention change affecting future `apps/web` routes,
Web modules, `apps/api` Hono routes, shared contracts, and OpenSpec reviews.
It requires follow-up UI localization and shell extraction work before the
next product module is implemented.
