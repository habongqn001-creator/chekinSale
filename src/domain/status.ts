export const TASK_STATUS = {
  OPEN: 'Open',
  DONE: 'Done',
  IN_PROGRESS: '\u0110ang x\u1eed l\u00fd',
  COMPLETED_VI: 'Ho\u00e0n Th\u00e0nh',
} as const;

export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS];

export const VISIT_STATUS = {
  PENDING: 'Pending',
  IN_PROGRESS: 'InProgress',
  COMPLETED: 'Completed',
  NO_MEET: 'NoMeet',
} as const;

export type VisitStatus = (typeof VISIT_STATUS)[keyof typeof VISIT_STATUS];

export const VISIT_STAGE = {
  NEW: 'NEW',
  CHECKED_IN: 'CHECKED_IN',
  STATUS_SELECTED: 'STATUS_SELECTED',
  COMPLETED: 'COMPLETED',
} as const;

export type VisitStage = (typeof VISIT_STAGE)[keyof typeof VISIT_STAGE];

export const ORDER_STATUS = {
  CREATED: 'Created',
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export const WEEKLY_PLAN_STATUS = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
} as const;

export type WeeklyPlanStatus = (typeof WEEKLY_PLAN_STATUS)[keyof typeof WEEKLY_PLAN_STATUS];

export const PLAN_STATUS = {
  DRAFT_VI: 'Ch\u01b0a duy\u1ec7t',
  SUBMITTED: 'Submitted',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
} as const;

export type PlanStatus = (typeof PLAN_STATUS)[keyof typeof PLAN_STATUS];

export const SPECIAL_PRICE_REQUEST_STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
} as const;

export type SpecialPriceRequestStatus =
  (typeof SPECIAL_PRICE_REQUEST_STATUS)[keyof typeof SPECIAL_PRICE_REQUEST_STATUS];

export const SALE_REQUEST_PROGRESS_STATUS = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  DONE: 'DONE',
} as const;

export type SaleRequestProgressStatus =
  (typeof SALE_REQUEST_PROGRESS_STATUS)[keyof typeof SALE_REQUEST_PROGRESS_STATUS];

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function normalizeTaskStatus(value: unknown): TaskStatus {
  if (typeof value !== 'string') return TASK_STATUS.OPEN;
  const normalized = normalizeText(value);
  if (normalized === 'open') return TASK_STATUS.OPEN;
  if (normalized === 'done' || normalized === 'hoan thanh') return TASK_STATUS.DONE;
  if (normalized === 'dang xu ly' || normalized === 'inprogress') return TASK_STATUS.IN_PROGRESS;
  return TASK_STATUS.OPEN;
}

export function normalizeVisitStatus(value: unknown): VisitStatus {
  if (typeof value !== 'string') return VISIT_STATUS.PENDING;
  const normalized = normalizeText(value);
  if (normalized === 'pending') return VISIT_STATUS.PENDING;
  if (normalized === 'inprogress') return VISIT_STATUS.IN_PROGRESS;
  if (normalized === 'completed') return VISIT_STATUS.COMPLETED;
  if (normalized === 'nomeet') return VISIT_STATUS.NO_MEET;
  return VISIT_STATUS.PENDING;
}

export function normalizeVisitStage(value: unknown): VisitStage {
  if (typeof value !== 'string') return VISIT_STAGE.NEW;
  const v = value.trim().toUpperCase();
  if (v === VISIT_STAGE.CHECKED_IN) return VISIT_STAGE.CHECKED_IN;
  if (v === VISIT_STAGE.STATUS_SELECTED) return VISIT_STAGE.STATUS_SELECTED;
  if (v === VISIT_STAGE.COMPLETED) return VISIT_STAGE.COMPLETED;
  return VISIT_STAGE.NEW;
}

export function normalizeOrderStatus(value: unknown): OrderStatus {
  if (typeof value !== 'string') return ORDER_STATUS.CREATED;
  const normalized = normalizeText(value);
  if (normalized === 'created') return ORDER_STATUS.CREATED;
  if (normalized === 'pending') return ORDER_STATUS.PENDING;
  if (normalized === 'approved') return ORDER_STATUS.APPROVED;
  if (normalized === 'rejected') return ORDER_STATUS.REJECTED;
  return ORDER_STATUS.CREATED;
}

export function normalizeWeeklyPlanStatus(value: unknown): WeeklyPlanStatus {
  if (typeof value !== 'string') return WEEKLY_PLAN_STATUS.DRAFT;
  const normalized = normalizeText(value);
  if (normalized === 'draft' || normalized === 'chua duyet') return WEEKLY_PLAN_STATUS.DRAFT;
  if (normalized === 'submitted') return WEEKLY_PLAN_STATUS.SUBMITTED;
  if (normalized === 'approved') return WEEKLY_PLAN_STATUS.APPROVED;
  if (normalized === 'rejected') return WEEKLY_PLAN_STATUS.REJECTED;
  return WEEKLY_PLAN_STATUS.DRAFT;
}

export function normalizePlanStatus(value: unknown): PlanStatus {
  if (typeof value !== 'string') return PLAN_STATUS.DRAFT_VI;
  const normalized = normalizeText(value);
  if (normalized === 'chua duyet' || normalized === 'draft' || normalized === 'pending') {
    return PLAN_STATUS.DRAFT_VI;
  }
  if (normalized === 'submitted') return PLAN_STATUS.SUBMITTED;
  if (normalized === 'approved') return PLAN_STATUS.APPROVED;
  if (normalized === 'rejected') return PLAN_STATUS.REJECTED;
  return PLAN_STATUS.DRAFT_VI;
}

export function normalizeSpecialPriceRequestStatus(value: unknown): SpecialPriceRequestStatus {
  if (typeof value !== 'string') return SPECIAL_PRICE_REQUEST_STATUS.PENDING;
  const normalized = normalizeText(value);
  if (normalized === 'pending') return SPECIAL_PRICE_REQUEST_STATUS.PENDING;
  if (normalized === 'approved') return SPECIAL_PRICE_REQUEST_STATUS.APPROVED;
  if (normalized === 'rejected') return SPECIAL_PRICE_REQUEST_STATUS.REJECTED;
  return SPECIAL_PRICE_REQUEST_STATUS.PENDING;
}

