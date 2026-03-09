import { APP_MODE, DUAL_MODE_EMAIL, type AppMode } from '../constants/appModes';
import {
  type EmployeeProfileRecord,
  findEmployeeByLoginEmail,
  getEmailCandidates,
  isAllowedEmployeeForLogin,
  isRetailSalesJobTitle,
  isSupervisorJobTitle,
  normalizeEmail,
} from './employeeProfileService';

export type LoginAccessResult = {
  allowed: boolean;
  mode: AppMode;
  reason: string;
  employee?: EmployeeProfileRecord;
};

export type CustomerScope = 'own' | 'subordinates' | 'all' | 'denied';

function containsDualModeEmail(loginEmail: string | string[]): boolean {
  const identifiers = getEmailCandidates(loginEmail);
  const normalizedDualEmail = normalizeEmail(DUAL_MODE_EMAIL);
  return identifiers.includes(normalizedDualEmail);
}

export function resolveAppModeByJobTitle(jobTitle: string): AppMode {
  if (isRetailSalesJobTitle(jobTitle)) return APP_MODE.sale;
  if (isSupervisorJobTitle(jobTitle)) return APP_MODE.supervisor;
  return APP_MODE.denied;
}

export function resolveCustomerScope(
  loginEmail: string | string[],
  employee: EmployeeProfileRecord | undefined,
  mode: AppMode,
): CustomerScope {
  if (containsDualModeEmail(loginEmail)) {
    return 'all';
  }

  if (!employee) {
    return 'denied';
  }

  if (mode === APP_MODE.sale) return 'own';
  if (mode === APP_MODE.supervisor) return 'subordinates';
  return 'denied';
}

export function resolveLoginAccess(
  loginEmail: string | string[],
  employees: EmployeeProfileRecord[],
): LoginAccessResult {
  if (containsDualModeEmail(loginEmail)) {
    return {
      allowed: true,
      mode: APP_MODE.dual,
      reason: 'special-dual-mode',
      employee: findEmployeeByLoginEmail(loginEmail, employees),
    };
  }

  const employee = findEmployeeByLoginEmail(loginEmail, employees);
  if (!employee) {
    return { allowed: false, mode: APP_MODE.denied, reason: 'employee-not-found' };
  }

  if (!isAllowedEmployeeForLogin(employee)) {
    return { allowed: false, mode: APP_MODE.denied, reason: 'employee-not-allowed', employee };
  }

  const mode = resolveAppModeByJobTitle(employee.job_title);
  if (mode === APP_MODE.denied) {
    return { allowed: false, mode, reason: 'mode-not-allowed', employee };
  }

  return {
    allowed: true,
    mode,
    reason: 'ok',
    employee,
  };
}

export function appModeToUserRole(mode: AppMode): 'SALE' | 'SUP' | null {
  if (mode === APP_MODE.sale) return 'SALE';
  if (mode === APP_MODE.supervisor) return 'SUP';
  return null;
}
