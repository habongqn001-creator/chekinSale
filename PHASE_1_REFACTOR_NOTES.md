# PHASE 1 Refactor Notes

## Scope
Structural refactor only. No feature, flow, UI, or business-logic changes were introduced.

## Components Split / Restructured

### `src/components/Sale/SalePlan.tsx`
- Extracted reusable UI sections:
  - `PlanCreateButton`
  - `PlanListItem`
  - `getPlanStatusClass` (status style mapper)
- Replaced inline repeated blocks with shared primitives (`AppCard`, `StatusBadge`, `EmptyState`, `PageSection`) where safe.
- Existing view routing (`LIST` / `DETAIL` / `CREATE` / `CUSTOMER_DETAIL`) and handlers were kept unchanged.

### `src/components/Sale/SaleCustomers.tsx`
- Extracted customer card block into:
  - `CustomerListItem`
- Kept add-customer form logic and modal behavior unchanged.
- Replaced inline empty text block with shared `EmptyState`.

### `src/components/Sup/SupPlan.tsx`
- Replaced repeated card containers with `AppCard`.
- Replaced empty-state text section with `EmptyState` while preserving existing icon and copy.
- No changes to filtering, create flow, detail flow, or save/update behavior.

## New Reusable UI Primitives

Added `src/shared/components/uiPrimitives.tsx`:
- `AppCard`
- `PageSection`
- `StatusBadge`
- `EmptyState`
- `ErrorState`
- `ListSkeleton`
- `DetailSkeleton`
- `TabPanel`

Updated export barrel:
- `src/shared/components/index.ts` now exports primitives.

## Files Reorganized / Utility Organization
- Added a dedicated primitive UI module:
  - `src/shared/components/uiPrimitives.tsx`
- Centralized plan status visual class mapping in `SalePlan` (`getPlanStatusClass`) to reduce duplicated inline conditionals.

## Areas Intentionally Left Unchanged
- `src/components/Sale/CustomerVisitDetail.tsx` and `src/components/Shared/CustomerDetail.tsx` tab/business blocks were not deeply moved in this pass to avoid high-risk behavior drift in large stateful files.
- No data layer logic, permissions logic, or navigation logic was changed.
- No API/backend integration was introduced.

## Verification
- `npm run lint` passed.
- `npm run build` passed.

## Recommendations for Phase 2
1. Split `CustomerVisitDetail` into focused files by tab (`VisitTab`, `TaskTab`, `ProductTab`, etc.) under a dedicated subfolder while keeping exact props/behavior.
2. Extract shared contact/location helpers (`toTelHref`, `toZaloHref`, map-link helpers) into a small utility module used by Sale/Sup detail screens.
3. Introduce memoized presentational wrappers for heavy list rows in visit/order histories to reduce avoidable re-rendering before backend integration.
