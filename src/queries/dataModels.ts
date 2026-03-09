import { Customer, OrderRequest, Plan, SpecialPriceRequest, Task, Visit } from '../types';

// Summary/detail boundaries for future API payload design.
export type CustomerSummary = Pick<
  Customer,
  'id' | 'name' | 'phone' | 'province' | 'district' | 'address' | 'tier' | 'transaction_status' | 'owner_sale_id' | 'status'
>;

export type CustomerDetail = Customer;

export type TaskSummary = Pick<Task, 'id' | 'title' | 'due_date' | 'priority' | 'status' | 'customer_id' | 'sale_id'>;
export type TaskDetail = Task;

export type VisitSummary = Pick<Visit, 'id' | 'sale_id' | 'customer_id' | 'checkin_time' | 'status' | 'meet_result' | 'visit_stage'>;
export type VisitDetail = Visit;

export type PlanSummary = Pick<Plan, 'id' | 'sale_id' | 'plan_date' | 'district' | 'province' | 'status'>;
export type PlanDetail = Plan;

export type OrderSummary = Pick<OrderRequest, 'id' | 'sale_id' | 'customer_id' | 'status' | 'total_amount' | 'requested_time'>;
export type OrderDetail = OrderRequest;

export type RequestSummary = Pick<SpecialPriceRequest, 'id' | 'sale_id' | 'customer_id' | 'status' | 'requested_time'>;
export type RequestDetail = SpecialPriceRequest;

export type ListMeta = {
  page: number;
  pageSize: number;
  total: number;
  hasNext: boolean;
};

export type ListResult<T> = {
  items: T[];
  meta: ListMeta;
};

export type QueryStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export type QueryState<T> = {
  status: QueryStatus;
  data: T | null;
  error: string | null;
};
