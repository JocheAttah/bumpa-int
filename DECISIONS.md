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

---

## ADR-007: In-repo mock backend implemented as an axios adapter

**Date:** 2026-07-13 · **Status:** Accepted

### Context

The assessment requires a "working React Native app using mock APIs" with realistic loading, error, retry, and pagination behavior — and it must demo reliably on a reviewer's machine.

### Options considered

1. **Live public API (Google Books)** — real network feel, but nondeterministic results, rate limits, no control over failures, breaks offline. A flaky demo is the worst outcome for an assessment.
2. **MSW (Mock Service Worker)** — purpose-built, but needs a polyfill layer on React Native and adds a dependency to do what an axios adapter does natively.
3. **Plain fake `Promise` services (`setTimeout` + resolve)** — simplest, but bypasses HTTP semantics entirely: no URLs, no status codes, no interceptors — the "API layer" would be fiction.
4. **Custom axios adapter** — the app issues genuine requests (`GET /books?page=2&search=…` with query params, abort signals, status codes); the adapter plays the server with a route table, latency jitter, and an injectable failure rate.

### Decision

Option 4. The catalogue (120 books = 30 titles × 4 editions) is generated deterministically with a seeded PRNG — identical on every launch and in CI. Latency (200–600ms) and failures (8%) are configurable via `configureMockApi`; tests zero them out. Going live later = pointing `baseURL` at a real service and deleting the `adapter` line.

### Tradeoffs

- The adapter mimics axios error semantics (`AxiosError` codes, reject on 4xx/5xx) — ~60 lines of infrastructure that a live API wouldn't need, but it is exactly what makes error-state UX testable.
- The 8% failure rate means a reviewer may occasionally see the error/retry UI — intentional: that UI is an assessment requirement, and TanStack Query's silent retries absorb most occurrences.

---

## ADR-008: TanStack Query for server state; store client state separately

**Date:** 2026-07-13 · **Status:** Accepted

### Context

The app has two fundamentally different kinds of state: **server state** (books — owned by the backend, cacheable, refetchable, shared across screens) and **client state** (cart — owned by the device, mutated locally, persisted).

### Options considered

1. **One global store for everything (Zustand/Redux)** — hand-rolls caching, deduping, retries, staleness, and pagination; this is exactly the boilerplate TanStack Query eliminates.
2. **TanStack Query for server state + Zustand for cart** — each tool does the one job it is built for.

### Decision

Option 2. Query config: `staleTime` 60s (book data changes rarely; avoids refetch storms on navigation), `gcTime` 5min, retry only errors flagged retryable by the HTTP layer (`NETWORK`/`TIMEOUT`/`SERVER`, never 404s) up to 2 attempts.

Query definitions live in `features/books/api/queries.ts` using `queryOptions`/`infiniteQueryOptions` plus a query-key factory — screens consume definitions, never invent keys, so invalidation and prefetching stay consistent by construction.

### Tradeoffs

Two state libraries instead of one — justified because the alternative is reimplementing half of one library inside the other. The boundary is crisp: if the backend owns it, it's a query; if the device owns it, it's the store.

---

## ADR-009: FlashList + expo-image for the catalogue grid

**Date:** 2026-07-13 · **Status:** Accepted

### Context

The assessment explicitly calls out large datasets ("the bookstore's API may return large sets of book data") and image-heavy rows. The catalogue is 120 items today and unbounded by design.

### Options considered

1. **FlatList + RN `Image`** — works, but FlatList unmounts/remounts cells while scrolling (blank-cell flashes, GC churn) and core `Image` has no disk cache on Android without extra config.
2. **FlashList + expo-image** — FlashList _recycles_ cells instead of recreating them; expo-image brings memory+disk caching, blurhash placeholders, fade-in transitions, and `recyclingKey` (purpose-built to reset state in recycled cells).

### Decision

Option 2. Supporting choices:

- `BookCard` is memoized — when a new page appends, the data array identity changes but existing rows' props don't, so recycled cells skip re-render.
- Search is debounced 300ms before it becomes a query key: keystrokes never hit the network, and each settled term is its own cache entry (returning to a previous term renders instantly from cache).
- `onEndReached` is guarded (`hasNextPage && !isFetchingNextPage`) because FlashList fires it repeatedly while the footer is visible.
- A failed _next-page_ fetch shows an inline footer retry rather than blowing away the list the user already has — pagination errors and initial-load errors are different UX problems.

### Tradeoffs

- Two dependencies added — both are the de-facto standard for exactly this problem, and both are Expo-SDK-pinned via `npx expo install`.
- FlashList's web support is younger than native; the web preview is a development convenience, not a target platform.

---

## ADR-010: Fetch-on-mount lifecycle via useQuery, not hand-rolled useEffect

**Date:** 2026-07-13 · **Status:** Accepted

### Context

The assessment asks for a Book Details screen that fetches on mount with loading/error/success states, and evaluates "proper use of `useEffect`."

### Options considered

1. **Hand-rolled `useEffect` + axios + `useState`** — the literal reading. Correctly written it needs: a cancellation guard against out-of-order responses when `id` changes, cleanup to avoid setting state after unmount, manual retry state, and it re-fetches on every mount with no caching.
2. **TanStack Query's `useQuery`** — the same lifecycle, declaratively: fetch on mount, `isPending`/`isError`/`data` state machine, retry with backoff, request cancellation via abort signal on unmount/param change, and caching so back-navigation is instant.

### Decision

Option 2 — `useQuery` _is_ the proper modern handling of this effect; it is built on the same `useEffect` contract but with the race conditions, cancellation, caching, and retries solved once, correctly. Hand-rolling `useEffect` fetching in an app that already ships TanStack Query would be a deliberate regression.

Where the codebase needs _genuine_ effects, it uses `useEffect` directly and correctly with cleanup functions: the `Skeleton` animation loop (start on mount, `pulse.stop()` on unmount) and `useDebouncedValue` (timer set + `clearTimeout` cleanup).

Supporting decision: the list screen **prefetches** a book's details (`queryClient.prefetchQuery`) the moment its card is pressed — fire-and-forget, so navigation never blocks, and the details screen usually paints from cache with zero spinner.

### Tradeoffs

A reviewer looking for the literal `useEffect(fetch)` pattern must read this ADR to see the reasoning — an acceptable cost; explaining _why not_ is the point of the exercise.

---

## ADR-011: Zustand cart with an MMKV → AsyncStorage persistence seam

**Date:** 2026-07-13 · **Status:** Accepted

### Context

The cart is client-owned state (ADR-008) that must survive app restarts. The project brief specifies Zustand + MMKV — but `react-native-mmkv` is a native module that **does not exist inside Expo Go**, and Expo Go is exactly how this assessment will most likely be run by a reviewer. Hard-wiring MMKV would crash the app for the people grading it.

### Options considered

1. **MMKV only** — fastest storage, but requires a dev build (`npx expo run:ios`); Expo Go crashes at runtime.
2. **AsyncStorage only** — works everywhere, but forgoes MMKV's synchronous reads and speed in dev builds, and ignores the brief.
3. **A storage seam** — the store depends on zustand's `StateStorage` contract; a factory tries MMKV at runtime and falls back to AsyncStorage when the native module is missing (the pattern react-native-mmkv's own docs recommend for Expo Go).

### Decision

Option 3 (`src/shared/services/storage/appStorage.ts`). Dev builds get MMKV; Expo Go, web, and Jest get AsyncStorage; the cart store cannot tell the difference. Supporting decisions:

- **Store shape:** an array of `{ book, quantity }` keyed by book id — preserves insertion order for rendering; `addItem` snapshots a _slim_ `BookSummary` (never descriptions/reviews) so the persisted payload stays lean and carts survive catalogue changes.
- **Derived state lives in selectors** (`selectItemCount`, `selectSubtotalMinor`) — totals are computed from items on read and can never drift; components subscribe to primitives so a quantity change re-renders only the consumers of that value. Subtotals stay in integer cents (ADR-006).
- **Decrement clamps at 1** — removing an item is an explicit, separately-labeled action, never an accidental fifth tap.
- **`createCartStore(storage)` factory + app singleton** — tests build isolated stores with in-memory storage and assert real persistence/rehydration; the app imports one shared instance.

### Tradeoffs

- `react-native-mmkv` ships in `package.json` but is dead weight under Expo Go (a few KB of never-executed JS) — the price of being fast in dev builds _and_ runnable in Expo Go.
- The try/require seam is a small piece of runtime cleverness; it is confined to one 30-line file with a comment explaining why it exists.

---

## ADR-012: Checkout — React Hook Form with pure validators, no schema library

**Date:** 2026-07-13 · **Status:** Accepted

### Context

Checkout needs a validated form (name, email, card, expiry, CVC) with loading / success / failure states. The common pairing is RHF + zod via `@hookform/resolvers`.

### Options considered

1. **RHF + zod** — schema as single source of truth and inferred types; two extra dependencies for a five-field form.
2. **RHF + pure validator functions** — Luhn check, expiry parsing, email pattern as plain functions in `checkout/utils/validation.ts`; RHF `validate` rules call them.

### Decision

Option 2. The validators are the actual complexity (Luhn checksum, "card expires at end of printed month", input masks) and as pure functions they are unit-tested directly — 20+ cases without rendering a single component. zod would wrap, not replace, that logic. If the app grew to many forms, revisit.

Supporting decisions:

- **Payment is a real POST** through the mock adapter (`POST /checkout`) driven by `useMutation` — loading (`isPending`), failure (`isError`), success states come from the mutation, not hand-rolled flags. HTTP 402 maps to a typed `PAYMENT_DECLINED` error (non-retryable, user-presentable message).
- **Stripe-convention test cards**: any Luhn-valid number pays; numbers ending `0002` decline. The form hints this, making the failure state deliberately demonstrable.
- **The screen owns the mutation, not the form.** Success clears the cart, which unmounts the form; React Query drops `mutate`-level callbacks on unmount, so success state held in the form would be lost. Caught by the screen-level test; fixed by lifting ownership. The cart clears only on confirmed success — a declined card never eats the basket.
- Input masks (`4242 4242…`, `MM/YY`) are pure formatters applied in `onChangeText` — also directly unit-tested.

### Tradeoffs

Five `rules` objects inline in the form instead of one schema — acceptable at this size, and the domain logic already lives in one named, tested module.

---

## ADR-013: Animation architecture — Reanimated 4, decorative and never load-bearing

**Date:** 2026-07-14 · **Status:** Accepted

### Context

The assessment explicitly requires a fly-to-cart animation and values subtle, polished motion. The app already uses core `Animated` for the passive skeleton pulse (ADR-005 territory); interactive, gesture-grade motion needs Reanimated.

### Options considered

1. **Core `Animated` everywhere** — fine for opacity loops, but layout transitions, springs driven by state changes, and UI-thread interpolation across screens get clumsy fast.
2. **Reanimated 4 (+ worklets)** — UI-thread animations, layout transitions (`itemLayoutAnimation`), entering/exiting primitives; ships inside Expo Go, so no dev-build requirement.

### Decision

Reanimated 4 for the four interactive animations; core `Animated` stays in `Skeleton` (a passive loop doesn't justify migration).

- **Fly-to-cart**: a `FlyToCartProvider` renders an overlay portal above the navigator. The details screen measures its cover (`measureInWindow`) and launches; `CartButton` registers a _lazy_ target measurer so the destination is measured fresh at flight time (header positions differ per screen). Center-to-center interpolation with scale 1→0.12 and a late fade.
- **Badge pop**: spring sequence (1 → 1.35 → 1) keyed off item-count changes, skipping first mount.
- **Quantity transition**: `key`-remount + `FadeInDown` on the stepper digit.
- **Cart list settling**: `Animated.FlatList` with `itemLayoutAnimation` so remaining rows glide up on removal.
- Screen transitions stay native-stack defaults — the platform's own motion is the polished choice.

**Load-bearing rule:** animations are decorative. `addItem` fires immediately; the flight is fire-and-forget and silently skips if no cart button is on screen (context default is a no-op, so components need no provider in tests). State never waits for motion.

### Tradeoffs

- Two animation systems coexist (core `Animated` in Skeleton, Reanimated elsewhere) — accepted; each is the smallest tool for its job, and the seam is one component.
- Jest runs the real Reanimated via `react-native-worklets/jest/resolver.js` (routes worklets imports to non-native implementations) rather than the mock — the mock still transitively initialized the native TurboModule under v4.
- Multiple `CartButton` instances exist (one per stacked header); the most recently mounted registers as target. Back-navigation can momentarily leave no target — the flight silently skips, which is acceptable for a flourish.

---

## ADR-014: Production-hardening extras — error boundary, haptics, reduced motion, analytics seam

**Date:** 2026-07-14 · **Status:** Accepted

### Context

Assessment requirements were complete after Phase 8; the brief invites a small number of high-impact, low-complexity enhancements that demonstrate judgment rather than feature count.

### Decision

Four were built; three were deliberately rejected:

- **Root `ErrorBoundary`** — a render error anywhere shows a recovery screen ("Your cart is safe" — true, it's persisted) with a working reset, instead of a white screen. Includes the crash-reporting seam.
- **Haptics** (`expo-haptics`) — light impact on add-to-cart, success notification on payment; fire-and-forget, no-op on web, wrapped so a failed buzz can never surface as an error.
- **Reduced motion** — `useReducedMotion` gates the fly-to-cart flight entirely; the badge still confirms the add. Motion respect is accessibility, not decoration.
- **Analytics seam** — screens emit strongly-typed domain events (`book_viewed`, `added_to_cart`, `checkout_started`, `order_completed`) to a swappable transport (dev transport logs to Metro). `track` is wrapped so a broken transport can never crash the app. Also gives `useEffect` its textbook use: synchronizing with an external system on data arrival.

**Rejected:** network-status banner (the mock API is on-device — an offline banner would be demo theater), toast system (redundant with the button-morph + badge feedback), dark mode (real value, wrong scope for 3 days; the token architecture keeps it cheap later — see TODO).

### Tradeoffs

Four small cross-cutting touchpoints added to feature code (one line each at add/checkout/success/view). Accepted: they are exactly the seams a production app needs on day one.
