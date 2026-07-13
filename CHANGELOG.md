# Changelog

All notable changes to this project are documented here, grouped by development phase. Entries follow [Conventional Commits](https://www.conventionalcommits.org/) style.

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
