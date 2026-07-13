# Architecture Decision Records

Each record captures a significant technical decision, the alternatives considered, and the tradeoffs accepted. Newest records are appended at the bottom.

---

## ADR-001: Feature-based folder structure

**Date:** 2026-07-12 · **Status:** Accepted

### Context

The app has three clear business domains (books, cart, checkout) that will each accumulate components, hooks, API calls, state, and tests. We need a structure that stays navigable as the codebase grows.

### Options considered

1. **Layer-based** (`components/`, `hooks/`, `screens/`, `api/` at the top level) — familiar, but related code scatters across four+ folders; changing one feature touches the whole tree, and shared folders become dumping grounds.
2. **Feature-based** (`features/books`, `features/cart`, …) with a `shared/` layer for cross-cutting code.
3. **Atomic design** — organizes UI well but says nothing about state/API/business logic.

### Decision

Feature-based (option 2). Each feature owns its `api/`, `components/`, `hooks/`, `types/`. `shared/` holds only genuinely feature-agnostic code (design-system primitives, HTTP client, storage, theme). Route files under `src/app` are thin re-exports so navigation is decoupled from screen implementation.

### Tradeoffs

- Occasional judgment calls about whether something is "shared" — mitigated with a rule: it moves to `shared/` only when a second feature needs it.
- Slightly more folders up front; pays off from the second feature onward.

---

## ADR-002: Expo Router for navigation

**Date:** 2026-07-12 · **Status:** Accepted

### Context

The app needs stack navigation (list → details → cart → checkout), and the assessment values production readiness (deep linking, typed navigation).

### Options considered

1. **React Navigation directly** — the underlying library; fully imperative setup, no file-system conventions.
2. **Expo Router** — file-based routing built on React Navigation; typed routes, deep linking out of the box, the default for new Expo apps since SDK 50.

### Decision

Expo Router. It is React Navigation under the hood (same performance characteristics), removes navigator boilerplate, gives compile-time route typing (`experiments.typedRoutes`), and makes every screen deep-linkable by default — free production readiness.

### Tradeoffs

- File-system conventions (`_layout.tsx`, group folders) have a small learning curve.
- Route files must stay thin to keep business UI testable outside the router; enforced by keeping screens in `features/*/components` and coverage config that excludes `src/app`.

---

## ADR-003: Tooling — strict TypeScript, ESLint flat config, Prettier, Husky + lint-staged

**Date:** 2026-07-12 · **Status:** Accepted

### Context

Assessment explicitly evaluates code quality and consistency. Tooling should enforce standards mechanically rather than by discipline.

### Decision

- **TypeScript `strict`** plus `noUncheckedIndexedAccess` (indexing returns `T | undefined` — forces handling missing data, valuable for API/pagination code) and `noImplicitOverride`.
- **ESLint** with `eslint-config-expo` (flat config, the SDK 57 default) + `@typescript-eslint/no-explicit-any` as an error (assessment requirement: no `any`).
- **Prettier** for formatting, connected via `eslint-config-prettier` so the linter never fights the formatter.
- **Husky + lint-staged**: pre-commit runs ESLint fix + Prettier on staged files only, keeping commits fast while guaranteeing the repo never contains unformatted/unlinted code.

### Tradeoffs

`noUncheckedIndexedAccess` adds occasional non-null handling noise, accepted for the safety it buys in list/pagination code.

---

## ADR-004: Node version pinned via .nvmrc

**Date:** 2026-07-12 · **Status:** Accepted

### Context

Expo SDK 57 requires Node ≥ 22.13. The machine default was Node 20.5, which npm 11 does not even support — a subtle way for a reviewer's install to fail.

### Decision

Commit `.nvmrc` (`22.23.0`) and document `nvm use` as the first setup step in the README. This makes the requirement discoverable and one command to satisfy, instead of a cryptic install failure.

---

## ADR-005: Token-based design system, no styling library

**Date:** 2026-07-12 · **Status:** Accepted

### Context

Screens need consistent colors, spacing, and typography. The ecosystem offers NativeWind, Tamagui, styled-components, or plain `StyleSheet` + tokens.

### Options considered

1. **NativeWind / Tamagui** — powerful theming and DX, but each adds a compiler/babel layer, a learning curve for reviewers, and non-trivial config risk on a brand-new SDK release.
2. **styled-components** — runtime style computation on every render; the RN community has largely moved away from it for performance reasons.
3. **Plain typed tokens + `StyleSheet`** — zero dependencies, zero runtime cost, full type safety (`ColorToken`, `SpacingToken` unions), trivially testable.

### Decision

Option 3. Semantic tokens (`colors.text`, not `#1C1917`) live in `src/shared/theme`; primitives (`Text`, `Button`, `Screen`, `Skeleton`, `Price`) consume them. Screens compose primitives and never hard-code style values.

### Tradeoffs

- No built-in dark mode switching — but semantic naming means dark mode later is a token-layer change, not a component rewrite.
- Slightly more verbose than utility classes; acceptable at this app's size, and it keeps the dependency graph honest for an assessment about judgment.

---

## ADR-006: Money as integer minor units (cents)

**Date:** 2026-07-12 · **Status:** Accepted

### Context

Prices flow from API → cart math (quantity × price, cart totals) → display. IEEE-754 floats famously corrupt decimal arithmetic (`0.1 + 0.2 !== 0.3`).

### Decision

All money is an integer number of minor units (`1299` = $12.99) from the API layer through cart totals. Conversion to a decimal happens exactly once, inside `formatCurrency`, using `Intl.NumberFormat` (fully supported by Hermes on RN 0.86). `formatCurrency` throws on non-integer input, so any float leaking into money math fails loudly in development and tests rather than rounding silently at checkout.

### Tradeoffs

- Mock data must be authored in cents — a one-time mental adjustment, documented on the `Price` prop.
- Formatter instances are cached per currency because `Intl.NumberFormat` construction is expensive and `Price` renders in every list row.
