import { Customer, Plan, Task, User } from '../types';
import { isEditablePlanStatus } from '../i18n';

export function canViewCustomer(user: User, customer: Customer): boolean {
  if (customer.status !== 'Active') return false;
  if (user.role === 'SALE') return customer.owner_sale_id === user.id;
  if (user.role === 'SUP') return user.provinces.includes(customer.province);
  return false;
}

export function canEditTask(user: User, task: Task): boolean {
  return user.role === 'SALE' && task.sale_id === user.id;
}

export function canEditPlan(user: User, plan: Plan, todayDateString: string): boolean {
  if (user.role !== 'SALE') return false;
  if (plan.sale_id !== user.id) return false;
  if (plan.plan_date < todayDateString) return false;
  if (!plan.status) return true;
  return isEditablePlanStatus(plan.status);
}

export function canSubmitPlan(user: User, plan: Plan, todayDateString: string): boolean {
  return canEditPlan(user, plan, todayDateString);
}

export function canCreateRequest(user: User): boolean {
  return user.role === 'SALE' || user.role === 'SUP';
}

export function canCreateCustomer(user: User): boolean {
  return user.role === 'SALE' || user.role === 'SUP';
}

export function canCreatePlan(user: User): boolean {
  return user.role === 'SALE';
}
