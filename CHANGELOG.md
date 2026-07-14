# Changelog

All notable changes to this project are documented here, grouped by development phase. Entries follow [Conventional Commits](https://www.conventionalcommits.org/) style.

## Phase 10 — Production Hardening (2026-07-14)

### Added

- **feat:** root `ErrorBoundary` — friendly recovery screen with reset instead of a white screen; crash-reporting seam
- **feat:** haptic feedback — light impact on add-to-cart, success notification on payment (no-op on web, failure-proof)
- **feat:** reduced-motion accessibility — fly-to-cart respects the OS setting; badge still confirms the add
- **feat:** analytics seam — typed domain events (`book_viewed`, `added_to_cart`, `checkout_started`, `order_completed`) to a swappable transport; broken transports can never crash the app
- **test:** 5 new tests — analytics delivery + failure isolation, error boundary catch/recover/reset
- **docs:** ADR-014 (what was built and, importantly, what was rejected and why)

## Phase 9 — Testing Depth & Performance Pass (2026-07-14)

### Added

- **test:** 9 new tests closing real gaps — `FlyToCartProvider` (overlay with target, silent skip without, provider-less safety), `BooksListFooter` (spinner/retry/idle), `BooksSearchBar` (clear button), details-screen add-to-cart, all five checkout validation messages
- **docs:** README "Performance Optimizations" table (every optimization + its reason) and testing-strategy table mapping the assessment checklist to suites

### Changed

- coverage: 87% → **94% statements / 95% lines**, 122 tests across 20 suites — driven by behavior gaps, not percentage-chasing

## Phase 8 — Animations (2026-07-14)

### Added

- **feat:** fly-to-cart — book cover flies from the details screen into the header cart button (overlay portal, `measureInWindow` source + lazily-measured target, scale/fade interpolation); purely decorative, never gates state
- **feat:** cart badge pop — spring sequence on item-count change
- **feat:** quantity digit transition (`FadeInDown` on change) in the stepper
- **feat:** cart rows glide up on removal (`Animated.FlatList` + `itemLayoutAnimation`)
- **test:** Jest runs real Reanimated via the official `react-native-worklets/jest/resolver.js` (v4's mock still initializes the native module); all 113 tests green
- **docs:** ADR-013 (animation architecture: decorative, UI-thread, no-op without provider)

### Dependencies

- **chore:** add `react-native-reanimated` 4.5 + `react-native-worklets` (bundled in Expo Go; babel-preset-expo auto-configures the plugin)

## Phase 7 — Checkout (2026-07-13)

### Added

- **feat:** checkout flow — React Hook Form (name, email, card, expiry, CVC) with pure validators (Luhn, end-of-month expiry, email) and input masks; `mode: 'onTouched'`
- **feat:** mock payment — `POST /checkout` through the axios adapter; Stripe-style test cards (any Luhn-valid pays, `…0002` declines with HTTP 402 → typed `PAYMENT_DECLINED`)
- **feat:** `useMutation`-driven states — `Pay $X.XX` button with spinner, error banner on decline (form + cart preserved), order confirmation with order id; cart cleared only on success
- **feat:** empty-cart guard on `/checkout`; keyboard-avoiding scroll layout
- **test:** 30 new tests — validators/formatters, payment API (success + decline taxonomy), full screen flows (guard, summary totals, blocked invalid submit, success clears cart, decline preserves everything)
- **docs:** ADR-012 (RHF + pure validators; screen owns the mutation)

### Fixed

- **fix:** success state lived in the form, which unmounts when the cart clears (React Query drops mutate-callbacks on unmount) — mutation ownership lifted to the screen

## Phase 6 — Shopping Cart (2026-07-13)

### Added

- **feat:** Zustand cart store — add / remove / increment / decrement (clamped at 1) / clear, persisted via `zustand/persist`
- **feat:** persistence seam (`appStorage`) — MMKV in dev builds, automatic AsyncStorage fallback in Expo Go / web / Jest (ADR-011)
- **feat:** derived selectors — `selectItemCount`, `selectSubtotalMinor` (integer cents), `selectQuantityById`; components subscribe to primitives to minimize re-renders
- **feat:** cart UI — `CartScreen` (FlatList — deliberately not FlashList for a handful of rows), `CartItemRow` with line totals, shared `QuantityStepper`, `CartSummary`, header `CartButton` with live badge
- **feat:** `AddToCartControl` on book details — morphs into a stepper once in cart; out-of-stock books get a disabled button
- **feat:** `/cart` route; `/checkout` stub for Phase 7
- **test:** 22 new tests — store actions/selectors/persistence+rehydration (isolated stores via factory), cart screen totals/removal/empty state, add-to-cart morph, badge updates
- **docs:** ADR-011 (persistence seam and cart modeling)

### Dependencies

- **chore:** add `zustand`, `react-native-mmkv`, `@react-native-async-storage/async-storage`, `@expo/vector-icons` (+ `expo-font`/`expo-asset` peers)

## Phase 5 — Book Details (2026-07-13)

### Added

- **feat:** book details screen — cover, title/author/genre, rating, price, stock badge, description, pages/year/ISBN meta card, reviews section; dynamic navigation title from fetched data
- **feat:** details prefetch on card press (`queryClient.prefetchQuery`) — details usually render instantly from cache
- **feat:** `/book/[id]` route wired (deep-linkable); malformed-link guard
- **feat:** `BookDetailsSkeleton`, `ReviewsSection`; loading / error+retry / not-found states via shared components
- **test:** 4 new tests — skeleton→success (full content), error→retry recovery, 404 message, prefetch lands in cache on card press
- **docs:** ADR-010 (useQuery vs hand-rolled useEffect for fetch-on-mount — the assessment's lifecycle requirement, addressed explicitly)

## Phase 4 — Books Listing (2026-07-13)

### Added

- **feat:** books listing screen — 2-column FlashList grid, debounced (300ms) search, infinite scroll with guarded `onEndReached`, pull-to-refresh
- **feat:** `BookCard` (memoized, expo-image cover with blurhash placeholder + `recyclingKey`), `BooksGridSkeleton`, `BooksSearchBar`, `BooksListFooter` (spinner / inline "tap to retry" when a page fails)
- **feat:** reusable `ErrorState` / `EmptyState` shared components; `useDebouncedValue` shared hook; `useBooksList` feature hook (screens stay presentational)
- **feat:** `/book/[id]` route stub (full screen lands in Phase 5)
- **test:** 8 new tests — debounce timing (fake timers), BookCard behavior, full-screen states (skeleton→data, search filter + empty state, error→retry recovery, navigation)
- **docs:** ADR-009 (FlashList + expo-image for list performance)

### Fixed

- **fix:** `Skeleton` crashed on web — react-native-web 0.21 doesn't export `useAnimatedValue`; replaced with a lazy `useState` initializer (portable, lint-clean)
- **chore:** removed stray `bun.lock` that made `npx expo install` silently use bun and leave `package-lock.json` stale

### Dependencies

- **chore:** add `@shopify/flash-list` (cell recycling for large catalogues) and `expo-image` (disk/memory caching, blurhash placeholders, recycling-aware)

## Phase 3 — API Layer (2026-07-13)

### Added

- **feat:** axios HTTP client with response interceptor normalizing all failures to typed `ApiError`s (`NETWORK`/`TIMEOUT`/`NOT_FOUND`/`SERVER`/`CANCELED`/`UNKNOWN`, user-presentable messages)
- **feat:** in-repo mock backend as a custom axios adapter — deterministic 120-book catalogue (seeded PRNG), server-side pagination + search, configurable latency (200–600ms) and failure rate (8%)
- **feat:** TanStack Query v5 wiring — `QueryClientProvider` at the root, 60s staleTime, retry policy driven by `isRetryableError` (never retries 404s)
- **feat:** books API surface — `fetchBooks`/`fetchBook`, query-key factory, colocated `queryOptions`/`infiniteQueryOptions` definitions
- **test:** 26 new tests — API integration through the full axios→adapter→handler stack (pagination math, search, 404 taxonomy, failure simulation, determinism) and error-mapping unit tests
- **docs:** ADR-007 (mock backend as axios adapter), ADR-008 (server/client state split)

### Dependencies

- **chore:** add `axios` (HTTP semantics + interceptors + adapter seam) and `@tanstack/react-query` (server-state caching)

## Phase 2 — Design System (2026-07-12)

### Added

- **feat:** theme tokens — semantic `colors`, 4pt `spacing` scale, `typography` ramp, `radius` (`src/shared/theme`)
- **feat:** UI primitives — `Text` (variant + color token API), `Button` (primary/secondary/ghost, loading, disabled, 48pt touch target, a11y state), `Screen` (safe-area wrapper), `Skeleton` (native-driver pulse via `useAnimatedValue`), `Price` (memoized, minor-units API)
- **feat:** `formatCurrency` util — integer minor units only (throws on floats), cached `Intl.NumberFormat` per currency
- **test:** 17 new tests covering currency formatting, `Price`, `Button` (press/disabled/loading/a11y), `Text` variants
- **docs:** ADR-005 (token-based design system, no styling library), ADR-006 (money in minor units)

### Changed

- **refactor:** home screen now composes design-system primitives (temporary showcase until Phase 4)

## Phase 1 — Foundation (2026-07-12)

### Added

- **chore:** convert project to TypeScript with `strict`, `noUncheckedIndexedAccess`, and `noImplicitOverride`
- **chore:** adopt Expo Router (`expo-router/entry`, typed routes enabled, `booknook` deep-link scheme)
- **chore:** feature-based folder structure under `src/` (`app/`, `features/`, `shared/`)
- **chore:** path alias `@/*` → `src/*` (tsconfig + Jest moduleNameMapper)
- **chore:** ESLint flat config (`eslint-config-expo`) + Prettier + `eslint-config-prettier`
- **chore:** Husky pre-commit hook running `lint-staged` (ESLint fix + Prettier on staged files)
- **test:** Jest wired with `jest-expo` preset and React Native Testing Library; root route smoke test
- **chore:** `.nvmrc` pinning Node 22 (Expo SDK 57 requires ≥ 22.13)
- **docs:** initial README, CHANGELOG, DECISIONS (ADRs 001–004), TODO

### Removed

- **chore:** template `App.js` / `index.js` (replaced by Expo Router entry)
