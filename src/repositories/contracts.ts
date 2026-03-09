import {
  CustomerDetail,
  CustomerSummary,
  ListResult,
  PlanDetail,
  PlanSummary,
  TaskDetail,
  TaskSummary,
  VisitDetail,
  VisitSummary,
} from '../queries/dataModels';

// Lightweight repository contracts for future API integration.
// Not wired into UI yet.

export interface CustomersRepository {
  getList(params: { userId: string; role: 'SALE' | 'SUP'; page: number; pageSize: number; search?: string }): Promise<ListResult<CustomerSummary>>;
  getDetail(customerId: string): Promise<CustomerDetail>;
}

export interface TasksRepository {
  getList(params: { saleId: string; page: number; pageSize: number; status?: string }): Promise<ListResult<TaskSummary>>;
  getDetail(taskId: string): Promise<TaskDetail>;
}

export interface VisitsRepository {
  getByCustomer(params: { saleId: string; customerId: string; page: number; pageSize: number }): Promise<ListResult<VisitSummary>>;
  getDetail(visitId: string): Promise<VisitDetail>;
}

export interface PlansRepository {
  getList(params: { saleId: string; page: number; pageSize: number; from?: string; to?: string }): Promise<ListResult<PlanSummary>>;
  getDetail(planId: string): Promise<PlanDetail>;
}

export type ScreenBoundary = 'page' | 'section' | 'tab';

export type LoadPolicy = {
  boundary: ScreenBoundary;
  emptyMessageKey: string;
  retryable: boolean;
};

export const loadPolicies: Record<string, LoadPolicy> = {
  home_page: { boundary: 'page', emptyMessageKey: 'common.empty', retryable: true },
  customer_list_page: { boundary: 'page', emptyMessageKey: 'customer.noResults', retryable: true },
  customer_detail_tabs: { boundary: 'tab', emptyMessageKey: 'common.empty', retryable: true },
  today_page: { boundary: 'section', emptyMessageKey: 'today.noCustomers', retryable: true },
  tasks_page: { boundary: 'section', emptyMessageKey: 'tasks.noTasks', retryable: true },
  plan_page: { boundary: 'section', emptyMessageKey: 'plan.noPlans', retryable: true },
  sup_monitor_page: { boundary: 'page', emptyMessageKey: 'monitor.noPlan', retryable: true },
  sup_reports_page: { boundary: 'section', emptyMessageKey: 'common.empty', retryable: true },
};
