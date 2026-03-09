import type { Customer, User } from '../types';
import type { AppMode } from '../constants/appModes';
import type { CrdfdCustomerRow } from '../services/dataverse/customers';
import { mapCrdfdRowsToCustomers } from '../services/dataverse/customers';
import { resolveCustomerScope } from '../services/permissionService';
import {
  type EmployeeProfileRecord,
  buildEmployeeMapByName,
  getDirectReportEmployees,
  isRetailSalesJobTitle,
  normalizeName,
  resolveCustomerOwnerBySaleName,
} from '../services/employeeProfileService';

export type CustomerViewModel = Customer & {
  owner_name: string;
  owner_email: string;
};

type BuildScopedCustomersParams = {
  rows: CrdfdCustomerRow[];
  currentUser: User;
  currentEmployee?: EmployeeProfileRecord;
  employees: EmployeeProfileRecord[];
  loginIdentifiers: string | string[];
  mode: Extract<AppMode, 'sale' | 'supervisor'>;
  rowsPreScoped?: boolean;
};

function getCustomerOwnerSaleText(row: CrdfdCustomerRow): string {
  return (row.cr1bb_nhanviensaletext || '').trim();
}

function filterCustomerRowsByScope(
  rows: CrdfdCustomerRow[],
  loginIdentifiers: string | string[],
  currentEmployee: EmployeeProfileRecord | undefined,
  employees: EmployeeProfileRecord[],
  mode: Extract<AppMode, 'sale' | 'supervisor'>,
): CrdfdCustomerRow[] {
  const scope = resolveCustomerScope(loginIdentifiers, currentEmployee, mode);
  if (scope === 'all') return rows;
  if (!currentEmployee || scope === 'denied') return [];

  if (scope === 'own') {
    const employeeName = normalizeName(currentEmployee.employee_name);
    return rows.filter((row) => normalizeName(getCustomerOwnerSaleText(row)) === employeeName);
  }

  const directReports = getDirectReportEmployees(currentEmployee.employee_id, employees, { retailOnly: true }).filter(
    (employee) => isRetailSalesJobTitle(employee.job_title),
  );
  const saleNames = new Set(directReports.map((employee) => normalizeName(employee.employee_name)).filter(Boolean));
  if (saleNames.size === 0) return [];

  return rows.filter((row) => saleNames.has(normalizeName(getCustomerOwnerSaleText(row))));
}

export function buildScopedCustomers(params: BuildScopedCustomersParams): CustomerViewModel[] {
  const { rows, currentUser, currentEmployee, employees, loginIdentifiers, mode, rowsPreScoped } = params;

  const scopedRows = rowsPreScoped
    ? rows
    : filterCustomerRowsByScope(rows, loginIdentifiers, currentEmployee, employees, mode);
  const mappedCustomers = mapCrdfdRowsToCustomers(scopedRows, currentUser);
  const employeesByName = buildEmployeeMapByName(employees);

  return mappedCustomers.map((customer, index) => {
    const ownerText = getCustomerOwnerSaleText(scopedRows[index] || {});
    const ownerInfo = resolveCustomerOwnerBySaleName(ownerText, employeesByName);

    return {
      ...customer,
      owner_sale_text: ownerText || customer.owner_sale_text || '',
      owner_sale_id: ownerInfo.owner_employee_id || customer.owner_sale_id,
      owner_name: ownerInfo.owner_name,
      owner_email: ownerInfo.owner_email,
    };
  });
}
