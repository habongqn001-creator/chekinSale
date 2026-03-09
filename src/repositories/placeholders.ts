import { db } from '../data';
import { CustomersRepository, PlansRepository, TasksRepository, VisitsRepository } from './contracts';

// Placeholder local repositories for transition phase.
// These wrap current local datastore and preserve existing behavior when adopted incrementally.

export const localCustomersRepository: CustomersRepository = {
  async getList({ userId, role, page, pageSize, search = '' }) {
    const user = db.getUsers().find((u) => u.id === userId);
    const visible = user ? db.getVisibleCustomers(user) : [];
    const filtered = search
      ? visible.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search))
      : visible;
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);
    return {
      items,
      meta: {
        page,
        pageSize,
        total: filtered.length,
        hasNext: start + pageSize < filtered.length,
      },
    };
  },
  async getDetail(customerId) {
    const customer = db.getCustomerById(customerId);
    if (!customer) throw new Error('Customer not found');
    return customer;
  },
};

export const localTasksRepository: TasksRepository = {
  async getList({ saleId, page, pageSize, status }) {
    const all = db.getTasksBySale(saleId);
    const filtered = status && status !== 'ALL' ? all.filter((t) => t.status === status) : all;
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);
    return {
      items,
      meta: {
        page,
        pageSize,
        total: filtered.length,
        hasNext: start + pageSize < filtered.length,
      },
    };
  },
  async getDetail(taskId) {
    const task = db.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error('Task not found');
    return task;
  },
};

export const localVisitsRepository: VisitsRepository = {
  async getByCustomer({ saleId, customerId, page, pageSize }) {
    const all = db.getVisitsByCustomer(saleId, customerId);
    const start = (page - 1) * pageSize;
    const items = all.slice(start, start + pageSize);
    return {
      items,
      meta: {
        page,
        pageSize,
        total: all.length,
        hasNext: start + pageSize < all.length,
      },
    };
  },
  async getDetail(visitId) {
    const visit = db.visits.find((v) => v.id === visitId);
    if (!visit) throw new Error('Visit not found');
    return visit;
  },
};

export const localPlansRepository: PlansRepository = {
  async getList({ saleId, page, pageSize, from, to }) {
    const all = db
      .getPlansBySale(saleId)
      .filter((p) => (from ? p.plan_date >= from : true))
      .filter((p) => (to ? p.plan_date <= to : true));
    const start = (page - 1) * pageSize;
    const items = all.slice(start, start + pageSize);
    return {
      items,
      meta: {
        page,
        pageSize,
        total: all.length,
        hasNext: start + pageSize < all.length,
      },
    };
  },
  async getDetail(planId) {
    const plan = db.visitPlans.find((p) => p.id === planId);
    if (!plan) throw new Error('Plan not found');
    return plan;
  },
};
