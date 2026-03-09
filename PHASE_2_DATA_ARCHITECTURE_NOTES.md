# PHASE_2_DATA_ARCHITECTURE_NOTES

## Scope Guardrails
- No UI changes.
- No feature or user-flow changes.
- No business-logic changes.
- No backend API integration in this phase.
- Deliverables are documentation + lightweight scaffolding only.

## 1) Screen Data Need Audit

### Home / Today
- `SaleHome`:
  - Inputs: customers-by-sale, tasks-by-sale, visits-by-sale, orders-by-sale, KPI-by-month.
  - Pattern: summary-only metrics/charts; no heavy per-item detail.
- `SaleToday`:
  - Inputs: current day plan, plan lines, per-customer today visit snapshot.
  - Pattern: route list with lightweight visit status for each customer.
- `SupHome`:
  - Inputs: orders, visits, requests, customers, users (filtered by sup scope).
  - Pattern: KPI + aggregated chart data.
- `SupToday`:
  - Inputs: sup-managed sales + daily planned customer lines + daily visit completion.
  - Pattern: schedule aggregation, section-level lists.

### Customer List
- `SaleCustomers`:
  - Inputs: role-scoped visible customers + location-derived display metadata.
  - Pattern: list card view; summary fields only.

### Customer Detail
- `CustomerVisitDetail` and `Shared/CustomerDetail`:
  - Inputs: customer profile, tasks, visits, products, cart, orders, suggestions, vouchers, debt snapshots.
  - Pattern: tab-heavy, mixed summary/detail; should be progressively loaded per tab in future.

### Tasks
- `SaleTasks`:
  - Inputs: tasks-by-sale, local filtering by status/date/priority.
  - Pattern: list-first; detail/edit per row.

### Plan
- `SalePlan`:
  - Inputs: plans-by-sale, plan lines, customer list for add/remove.
  - Pattern: list + detail + create forms, all scoped to sale.
- `SupPlan`:
  - Inputs: sup plans, sales by province, merged route lines from sales plans.
  - Pattern: list + create + detail.

### Sup Monitor / Reports
- `SupMonitor`:
  - Inputs: sup-scoped sales, plans by date, per-line visit completion.
  - Pattern: monitor page with date/sale filters and progress details.
- `SupReports`:
  - Currently simple; future should consume report summary datasets only (not raw detail payloads).

---

## 2) Summary vs Detail Boundaries

Defined in `src/queries/dataModels.ts`.

### Customer
- `CustomerSummary`: id, name, phone, province, district, address, tier, transaction_status, owner_sale_id, status
- `CustomerDetail`: full `Customer`

### Task
- `TaskSummary`: id, title, due_date, priority, status, customer_id, sale_id
- `TaskDetail`: full `Task`

### Visit
- `VisitSummary`: id, sale_id, customer_id, checkin_time, status, meet_result, visit_stage
- `VisitDetail`: full `Visit`

### Plan
- `PlanSummary`: id, sale_id, plan_date, district, province, status
- `PlanDetail`: full `Plan`

### Other lightweight boundaries
- `OrderSummary` / `OrderDetail`
- `RequestSummary` / `RequestDetail`

Rationale:
- Lists consume summary only.
- Detail views/tabs fetch full payload only when opened.

---

## 3) Query Structure Proposal

Added `src/queries/queryKeys.ts` with deterministic key naming:
- Shape: `[domain, scope, entityOrView, params]`

Examples:
- `queryKeys.home.saleSummary(saleId, from, to)`
- `queryKeys.customers.list(userId, role, page, search)`
- `queryKeys.customers.detail(customerId)`
- `queryKeys.visits.byCustomer(saleId, customerId, page)`
- `queryKeys.sup.monitor(supId, saleId, date)`

Recommended query groups:
- `auth`
- `home`
- `today`
- `customers`
- `tasks`
- `visits`
- `plans`
- `sup`

---

## 4) Loading / Empty / Error Boundary Strategy

Contracts documented in `src/repositories/contracts.ts` via `LoadPolicy` + `loadPolicies`.

### Page-level boundaries
- Home page (sale/sup): one primary page-level loading shell.
- Customer List: page-level initial loading + retry.
- Sup Monitor: page-level boundary for date/sale scoped load.

### Section-level boundaries
- Today route/schedule sections.
- Plan list section and plan detail line section.
- Tasks list section.

### Tab-level boundaries
- Customer detail heavy tabs (`PRODUCT`, `ORDER`, `HISTORY`, `PURCHASES`, `SUGGEST`, etc.)
- Load only when tab is active.

### Empty-state rules
- Use domain-specific empty copy (`customer.noResults`, `tasks.noTasks`, `plan.noPlans`, etc.).
- Distinguish true empty from error (never show empty message on failed load).

### Error-state rules
- Retryable by default for all read operations.
- Keep failed section isolated; do not fail whole page when possible.

---

## 5) Performance-first Fetch Rules

1. No full-app fetch at startup.
2. List screens fetch summary models only.
3. Detail payload fetched only when entering detail screen.
4. Heavy customer tabs are lazy-fetched on first tab open.
5. Pagination required for long lists (customers/tasks/visits/orders/history).
6. Cache list queries by filter/scope key.
7. Refresh only affected keys after mutations (targeted invalidation).
8. Preserve stale data while refreshing to avoid layout flicker.
9. Avoid refetching unchanged sibling sections/tabs.

---

## 6) Lightweight Data Access Structure (Prepared)

Added non-wired scaffolding:
- `src/queries/dataModels.ts` (summary/detail boundaries + query state types)
- `src/queries/queryKeys.ts` (key builders)
- `src/repositories/contracts.ts` (repository interfaces + load policy definitions)
- `src/repositories/placeholders.ts` (local repository placeholders using current datastore)

Notes:
- Current UI still uses existing `db` access directly.
- New files are future-ready scaffolding and do not change current behavior.

---

## Future Fetch Strategy (Home/Today, Customer List, Customer Detail)

### Home / Today
- Step 1: Add `home` + `today` query adapters returning summary DTOs.
- Step 2: Replace direct aggregations with repository-backed summary queries.
- Step 3: Keep route/detail follow-ups section-scoped and date-scoped.

### Customer List
- Step 1: Fetch `CustomerSummary` paged list by role scope.
- Step 2: Server-side search and filter by province/sale.
- Step 3: Keep list cache key by user + filters + page.

### Customer Detail
- Step 1: Fetch base `CustomerDetail` once on entry.
- Step 2: Fetch tab payloads lazily per tab:
  - Tasks tab -> `TaskSummary[]`
  - Visits/History tab -> `VisitSummary[]` page by page
  - Product/Order tabs -> product catalog + cart + order summary
- Step 3: Invalidate only tab-level keys after tab-specific mutations.

---

## Phase-2 Result
- Architecture preparation completed.
- No runtime behavior changes introduced.
- App remains functionally identical.
