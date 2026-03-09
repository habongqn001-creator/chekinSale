// Query key conventions for future caching layer (React Query / SWR compatible).
// Keep deterministic keys: [domain, scope, paramsObject]

export const queryKeys = {
  auth: {
    me: () => ['auth', 'me'] as const,
  },
  home: {
    saleSummary: (saleId: string, from: string, to: string) => ['home', 'sale', 'summary', { saleId, from, to }] as const,
    supSummary: (supId: string, from: string, to: string, province?: string, saleId?: string) =>
      ['home', 'sup', 'summary', { supId, from, to, province: province || 'ALL', saleId: saleId || 'ALL' }] as const,
  },
  today: {
    saleRoute: (saleId: string, date: string) => ['today', 'sale', 'route', { saleId, date }] as const,
    supSchedule: (supId: string, date: string) => ['today', 'sup', 'schedule', { supId, date }] as const,
  },
  customers: {
    list: (userId: string, role: string, page: number, search = '') =>
      ['customers', 'list', { userId, role, page, search }] as const,
    summary: (customerId: string) => ['customers', 'summary', { customerId }] as const,
    detail: (customerId: string) => ['customers', 'detail', { customerId }] as const,
  },
  tasks: {
    list: (saleId: string, status = 'ALL', page = 1) => ['tasks', 'list', { saleId, status, page }] as const,
    detail: (taskId: string) => ['tasks', 'detail', { taskId }] as const,
  },
  visits: {
    byCustomer: (saleId: string, customerId: string, page = 1) => ['visits', 'customer', { saleId, customerId, page }] as const,
    detail: (visitId: string) => ['visits', 'detail', { visitId }] as const,
  },
  plans: {
    list: (saleId: string, dateFrom?: string, dateTo?: string) => ['plans', 'list', { saleId, dateFrom, dateTo }] as const,
    detail: (planId: string) => ['plans', 'detail', { planId }] as const,
    lines: (planId: string) => ['plans', 'lines', { planId }] as const,
  },
  sup: {
    monitor: (supId: string, saleId: string, date: string) => ['sup', 'monitor', { supId, saleId, date }] as const,
    reports: (supId: string, from: string, to: string, province?: string, saleId?: string) =>
      ['sup', 'reports', { supId, from, to, province: province || 'ALL', saleId: saleId || 'ALL' }] as const,
  },
} as const;
