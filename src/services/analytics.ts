import { Customer, OrderRequest, RevenueFact, SpecialPriceRequest, User, Visit } from '../types';

const ALL_FILTER = 'ALL';

export type SupFactFilters = {
  from: string;
  to: string;
  province: string;
  saleId: string;
  managedSaleIds?: string[];
};

export type ChartSeries = {
  labels: string[];
  values: number[];
};

function toDateOnly(value: string): string {
  return value.slice(0, 10);
}

function ddMm(date: string): string {
  if (date.length < 10) return date;
  return `${date.slice(8, 10)}/${date.slice(5, 7)}`;
}

export function getSupScopeSales(
  currentUser: User,
  users: User[],
  relations?: Record<string, string[]>,
): User[] {
  if (currentUser.role !== 'SUP') return [];

  const explicitSaleIds = relations?.[currentUser.id];
  if (explicitSaleIds && explicitSaleIds.length > 0) {
    const idSet = new Set(explicitSaleIds);
    return users.filter((user) => user.role === 'SALE' && idSet.has(user.id));
  }

  return users.filter((user) => {
    if (user.role !== 'SALE') return false;
    return user.provinces.some((province) => currentUser.provinces.includes(province));
  });
}

export function buildRevenueFacts(input: {
  orders: OrderRequest[];
  visits: Visit[];
  requests: SpecialPriceRequest[];
  customers: Customer[];
  users: User[];
}): RevenueFact[] {
  const { orders, visits, requests, customers, users } = input;

  const customerById = new Map(customers.map((customer) => [customer.id, customer]));
  const saleById = new Map(users.filter((user) => user.role === 'SALE').map((user) => [user.id, user]));

  const revenueByKey = new Map<string, number>();
  const visitsByKey = new Map<string, number>();
  const pendingByKey = new Map<string, number>();
  const allKeys = new Set<string>();

  orders.forEach((order) => {
    if (String(order.status).toLowerCase() === 'rejected') return;
    const date = toDateOnly(order.requested_time);
    const key = `${date}|${order.sale_id}|${order.customer_id}`;
    revenueByKey.set(key, (revenueByKey.get(key) || 0) + order.total_amount);
    allKeys.add(key);
  });

  visits.forEach((visit) => {
    if (visit.status !== 'Completed') return;
    const date = toDateOnly(visit.checkin_time);
    const key = `${date}|${visit.sale_id}|${visit.customer_id}`;
    visitsByKey.set(key, (visitsByKey.get(key) || 0) + 1);
    allKeys.add(key);
  });

  requests.forEach((request) => {
    if (request.status !== 'Pending') return;
    const date = toDateOnly(request.requested_time);
    const key = `${date}|${request.sale_id}|${request.customer_id}`;
    pendingByKey.set(key, (pendingByKey.get(key) || 0) + 1);
    allKeys.add(key);
  });

  return Array.from(allKeys)
    .map((key) => {
      const [date, saleId, customerId] = key.split('|');
      const customer = customerById.get(customerId);
      if (!customer) return null;

      const sale = saleById.get(saleId);
      return {
        id: `rf-${date}-${saleId}-${customerId}`,
        date,
        province: customer.province,
        sale_id: saleId,
        sale_name: sale?.name || saleId,
        customer_id: customerId,
        revenue: revenueByKey.get(key) || 0,
        visits_completed: visitsByKey.get(key) || 0,
        pending_requests: pendingByKey.get(key) || 0,
        active_customers: customer.status === 'Active' ? 1 : 0,
      } satisfies RevenueFact;
    })
    .filter((fact): fact is RevenueFact => Boolean(fact))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function filterRevenueFacts(
  facts: RevenueFact[],
  currentUser: User,
  filters: SupFactFilters,
): RevenueFact[] {
  if (currentUser.role !== 'SUP') return [];

  const managedSaleIds = new Set(filters.managedSaleIds || []);

  return facts.filter((fact) => {
    if (!currentUser.provinces.includes(fact.province)) return false;
    if (managedSaleIds.size > 0 && !managedSaleIds.has(fact.sale_id)) return false;
    if (fact.date < filters.from || fact.date > filters.to) return false;
    if (filters.province !== ALL_FILTER && fact.province !== filters.province) return false;
    if (filters.saleId !== ALL_FILTER && fact.sale_id !== filters.saleId) return false;
    return true;
  });
}

export function aggregateRevenueByDay(facts: RevenueFact[]): ChartSeries {
  const map = new Map<string, number>();

  facts.forEach((fact) => {
    map.set(fact.date, (map.get(fact.date) || 0) + fact.revenue);
  });

  const rows = Array.from(map.entries())
    .map(([date, revenue]) => ({ date, revenue }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    labels: rows.map((row) => ddMm(row.date)),
    values: rows.map((row) => row.revenue),
  };
}

export function aggregateRevenueBySale(facts: RevenueFact[]): ChartSeries {
  const map = new Map<string, number>();

  facts.forEach((fact) => {
    map.set(fact.sale_name, (map.get(fact.sale_name) || 0) + fact.revenue);
  });

  const rows = Array.from(map.entries())
    .map(([saleName, revenue]) => ({ saleName, revenue }))
    .sort((a, b) => b.revenue - a.revenue);

  return {
    labels: rows.map((row) => row.saleName),
    values: rows.map((row) => row.revenue),
  };
}

export function aggregateRevenueByProvince(facts: RevenueFact[]): ChartSeries {
  const map = new Map<string, number>();

  facts.forEach((fact) => {
    map.set(fact.province, (map.get(fact.province) || 0) + fact.revenue);
  });

  const rows = Array.from(map.entries())
    .map(([province, revenue]) => ({ province, revenue }))
    .sort((a, b) => b.revenue - a.revenue);

  return {
    labels: rows.map((row) => row.province),
    values: rows.map((row) => row.revenue),
  };
}

export function calculateSupKpis(facts: RevenueFact[]): {
  totalRevenue: number;
  totalVisitsCompleted: number;
  totalPendingRequests: number;
  totalActiveCustomers: number;
} {
  const activeCustomerIds = new Set<string>();

  const totals = facts.reduce(
    (acc, fact) => {
      acc.totalRevenue += fact.revenue;
      acc.totalVisitsCompleted += fact.visits_completed;
      acc.totalPendingRequests += fact.pending_requests;
      if (fact.active_customers > 0) {
        activeCustomerIds.add(fact.customer_id);
      }
      return acc;
    },
    {
      totalRevenue: 0,
      totalVisitsCompleted: 0,
      totalPendingRequests: 0,
    },
  );

  return {
    totalRevenue: totals.totalRevenue,
    totalVisitsCompleted: totals.totalVisitsCompleted,
    totalPendingRequests: totals.totalPendingRequests,
    totalActiveCustomers: activeCustomerIds.size,
  };
}

