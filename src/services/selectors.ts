import { Customer, KPISaleMonth, OrderRequest, Plan, SpecialPriceRequest, User } from '../types';

export function getVisibleCustomers(customers: Customer[], user: User): Customer[] {
  if (user.role === 'SALE') {
    return customers.filter((customer) => customer.owner_sale_id === user.id && customer.status === 'Active');
  }
  if (user.role === 'SUP') {
    return customers.filter(
      (customer) => user.provinces.includes(customer.province) && customer.status === 'Active',
    );
  }
  return [];
}

export function getRequestsForUser(
  requests: SpecialPriceRequest[],
  customers: Customer[],
  user: User,
): SpecialPriceRequest[] {
  if (user.role === 'SALE') {
    return requests.filter((request) => request.sale_id === user.id);
  }
  if (user.role === 'SUP') {
    const visibleCustomerIds = new Set(
      customers
        .filter((customer) => user.provinces.includes(customer.province))
        .map((customer) => customer.id),
    );
    return requests.filter((request) => visibleCustomerIds.has(request.customer_id));
  }
  return [];
}

export function getVisibleOrders(
  orders: OrderRequest[],
  customers: Customer[],
  user: User,
): OrderRequest[] {
  if (user.role === 'SALE') {
    return orders.filter((order) => order.sale_id === user.id);
  }
  if (user.role === 'SUP') {
    const visibleCustomerIds = new Set(
      customers
        .filter((customer) => user.provinces.includes(customer.province))
        .map((customer) => customer.id),
    );
    return orders.filter((order) => visibleCustomerIds.has(order.customer_id));
  }
  return [];
}

export function getVisibleVisitPlans(plans: Plan[], user: User): Plan[] {
  if (user.role === 'SALE') {
    return plans.filter((plan) => plan.sale_id === user.id);
  }
  if (user.role === 'SUP') {
    return plans.filter((plan) => !plan.province || user.provinces.includes(plan.province));
  }
  return [];
}

export function aggregateRevenueByDay(
  orders: OrderRequest[],
): Array<{ date: string; revenue: number }> {
  const map = new Map<string, number>();
  orders.forEach((order) => {
    const date = order.requested_time.slice(0, 10);
    map.set(date, (map.get(date) || 0) + order.total_amount);
  });
  return Array.from(map.entries())
    .map(([date, revenue]) => ({ date, revenue }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getKpiForMonth(kpis: KPISaleMonth[], saleId: string, month: string): KPISaleMonth | undefined {
  return kpis.find((kpi) => kpi.sale_id === saleId && kpi.month === month);
}

