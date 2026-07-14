# The Book Nook 📚

A production-quality mobile bookstore app built with Expo and React Native. Customers can browse and search the store's inventory, view book details, manage a shopping cart, and check out with a mock payment flow.

> Built as a technical assessment. The emphasis is on engineering judgment: architecture, state management, performance, testing, and developer experience — not on library count.

## Features

- 📖 Browse books — 2-column grid, infinite scrolling, pull-to-refresh, skeleton loading ✅
- 🔍 Debounced search across titles and authors, with empty + error states ✅
- 📄 Book details — prefetched on tap, skeleton loading, error + retry, reviews, deep-linkable ✅
- 🛒 Persistent cart — quantity stepper, line totals, live header badge, survives restarts ✅
- 💳 Checkout — validated form (Luhn, expiry, email), mock payment with success + decline flows ✅
- ✨ Animations — cover flies into the cart, badge pop, quantity transitions, cart rows glide on removal ✅

## Getting Started

### Prerequisites

- **Node.js ≥ 22.13** (Expo SDK 57 requirement). An `.nvmrc` is included — run `nvm use`.
- iOS Simulator (Xcode) or Android Emulator, or a device with Expo Go.

### Install & Run

```bash
nvm use            # picks up Node 22 from .nvmrc
npm install
npx expo start
```

Press `i` for iOS simulator, `a` for Android emulator, or scan the QR code with Expo Go.

### Scripts

| Script              | Purpose                         |
| ------------------- | ------------------------------- |
| `npm start`         | Start the Metro dev server      |
| `npm test`          | Run the Jest test suite         |
| `npm run lint`      | ESLint over the project         |
| `npm run typecheck` | TypeScript `--noEmit` check     |
| `npm run format`    | Prettier write over the project |

## Architecture

The project uses a **feature-based architecture**: code is grouped by business domain (books, cart, checkout), not by technical role. Each feature owns its API calls, components, hooks, and types. Cross-cutting concerns live in `src/shared`.

```
src/
  app/            # Expo Router routes — thin route files only; screens live in features
  features/       # One folder per business domain
    books/        #   api/ components/ hooks/ types/
    cart/         #   store/ components/ hooks/
    checkout/     #   components/ hooks/ schema/
  shared/         # Cross-cutting, feature-agnostic code
    components/   #   UI primitives (design system)
    hooks/        #   Generic hooks
    services/     #   HTTP client, storage adapters
    theme/        #   Colors, spacing, typography tokens
    utils/        #   Pure utilities
    constants/    #   App-wide constants
```

**Why feature-based?** Screens change together with their data and state logic. Grouping by domain keeps related code close (high cohesion), makes features deletable/movable as units, and scales to a growing team without merge collisions in giant shared folders. Route files under `src/app` stay thin (import + export a screen) so navigation structure and business UI remain decoupled — see [DECISIONS.md](./DECISIONS.md).

## Tech Stack

| Dependency              | Why                                                                                                         |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- |
| Expo SDK 57             | Managed workflow, OTA-ready, best-in-class RN DX                                                            |
| TypeScript (strict)     | Catch errors at compile time; `noUncheckedIndexedAccess` for safer data                                     |
| Expo Router             | File-based, typed routes; deep linking for free                                                             |
| axios                   | Interceptors for error normalization + the adapter seam that powers the mock backend (ADR-007)              |
| TanStack Query v5       | Server-state caching, request deduping, retries, infinite pagination (ADR-008)                              |
| @shopify/flash-list     | Cell recycling instead of unmount/remount — built for large image-heavy lists (ADR-009)                     |
| expo-image              | Memory+disk caching, blurhash placeholders, `recyclingKey` for recycled cells (ADR-009)                     |
| zustand                 | Client-state store for the cart — minimal API, selector-based subscriptions (ADR-008, ADR-011)              |
| react-native-mmkv       | Fast synchronous persistence in dev builds; auto-falls back to AsyncStorage in Expo Go (ADR-011)            |
| @expo/vector-icons      | Cart / trash / stepper iconography; bundled with Expo Go                                                    |
| react-hook-form         | Uncontrolled-input form state (no re-render per keystroke); validation via pure, tested functions (ADR-012) |
| react-native-reanimated | UI-thread animations: fly-to-cart overlay, badge spring, layout transitions (ADR-013)                       |

_(This table grows as phases add dependencies — every addition is justified here and in DECISIONS.md.)_

## API Layer

There is no real backend — and that's a feature. The app issues **genuine HTTP requests** through axios (`GET /books?page=2&search=…` with query params, abort signals, status codes); a custom **axios adapter plays the server**:

- Deterministic catalogue of **120 books** (30 titles × 4 editions) generated with a seeded PRNG — identical on every launch, in every test, offline.
- Server-side **pagination** and **search** in the route handlers.
- Simulated **latency** (200–600ms) and an **8% failure rate** so loading, error, and retry states are real, demonstrable UX — not dead code. Tests zero both via `configureMockApi`.
- Every failure is normalized to a typed `ApiError` (`NETWORK`/`TIMEOUT`/`NOT_FOUND`/`SERVER`/…) carrying a user-presentable message; the retry policy only retries transient codes.

Going live later means pointing `baseURL` at a real service and deleting one `adapter:` line.

### On the `useEffect` requirement

The assessment asks for "proper use of `useEffect`" on the Book Details screen. This app's position (ADR-010): `useQuery` **is** the proper modern implementation of that lifecycle — fetch on mount, loading/error/success state machine, retries, and abort-signal cancellation on unmount, without the race conditions a hand-rolled `useEffect` fetch invites. Genuine effects (with correct cleanup) live where effects belong: the `Skeleton` animation loop and the `useDebouncedValue` timer.

## State Management

Two kinds of state, two tools (ADR-008):

- **Server state** (books) — TanStack Query: caching, deduping, retries, infinite pagination, prefetching.
- **Client state** (cart) — Zustand: `items` + actions in the store, **all derived values in selectors** (`selectItemCount`, `selectSubtotalMinor`) so totals recompute from source-of-truth items and components only re-render when their subscribed primitive changes.

The cart persists through a **storage seam** (ADR-011): MMKV when the native module exists (dev builds), AsyncStorage otherwise (**Expo Go — so the app runs for reviewers without a native build**), chosen at runtime in one 30-line file. Money stays in integer cents from API to subtotal (ADR-006).

## Design System

`src/shared/theme` holds semantic tokens (colors, 4pt spacing scale, type ramp, radii); `src/shared/components` holds the primitives that consume them:

- **`Text`** — variant (`heading`/`title`/`body`/`bodySmall`/`caption`/`button`) + color token API; screens never hard-code font sizes or hex values.
- **`Button`** — primary/secondary/ghost variants, loading + disabled states, 48pt minimum touch target, `accessibilityRole`/`State` wired.
- **`Screen`** — safe-area-aware page wrapper.
- **`Skeleton`** — pulsing loading placeholder (core `Animated`, native driver — no extra dependency for a passive opacity loop).
- **`Price`** — the single way money is displayed. Takes **integer minor units** (`amount={1299}` → `$12.99`); float math never touches prices (see ADR-006). Memoized for list rows.

No styling library (NativeWind/Tamagui/styled-components) — plain typed tokens + `StyleSheet` give zero runtime cost and full type safety at this app's scale (see ADR-005).

## Testing

- **Jest** with the `jest-expo` preset, **React Native Testing Library** for component tests.
- Philosophy: test behavior users observe (rendered output, interactions), not implementation details.
- Note: RNTL v14 `render`/`renderHook` are **async** (React 19 concurrent rendering) — always `await render(...)`.
- Run with `npm test`. Coverage focuses on meaningful confidence: store logic, API layer, price math, checkout validation, and state-dependent UI (loading / error / empty / success).

## Code Quality

- ESLint (`eslint-config-expo` flat config) + Prettier, integrated via `eslint-config-prettier`.
- Husky pre-commit hook runs `lint-staged` (ESLint fix + Prettier on staged files only — fast commits).
- Path alias `@/*` → `src/*` to avoid brittle relative imports.

## Documentation

- [CHANGELOG.md](./CHANGELOG.md) — per-phase change history (Conventional Commit style)
- [DECISIONS.md](./DECISIONS.md) — Architecture Decision Records
- [TODO.md](./TODO.md) — intentional backlog (not unfinished requirements)

## Screenshots

_Coming after the UI phases._

| Browse | Details | Cart  | Checkout |
| ------ | ------- | ----- | -------- |
| _TBD_  | _TBD_   | _TBD_ | _TBD_    |
