import {
  ACCESS_ALLOWED_JOB_TITLES,
  JOB_TITLE_RETAIL_SALES,
  SUPERVISOR_JOB_TITLES,
} from '../constants/jobTitles';
import type { CrdfdEmployeeRow } from './dataverse/employees';

const DASH = '---';
const EMAIL_REGEX = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g;

export type EmployeeProfileRecord = {
  employee_id: string;
  employee_name: string;
  email: string;
  employee_type: string;
  trial_start_date: string;
  official_date: string;
  department: string;
  job_title: string;
  province: string;
  manager_id: string;
};

export type EmployeeProfileView = {
  name: string;
  email: string;
  startDate: string;
  department: string;
  market: string;
  jobTitle: string;
};

function asText(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

function stripDiacritics(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function collapseSpaces(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function stripInvisible(value: string): string {
  return value.replace(/[\u200B-\u200D\uFEFF]/g, '');
}

export function normalizeName(value?: string | null): string {
  const input = stripInvisible(asText(value));
  return collapseSpaces(stripDiacritics(input).toLowerCase());
}

export function normalizeEmail(value?: string | null): string {
  const input = stripInvisible(asText(value)).toLowerCase();
  return input.replace(/\s+/g, '').trim();
}

export function normalizeGuid(value?: string | null): string {
  return asText(value).replace(/[{}]/g, '').toLowerCase();
}

function normalizeJobTitle(value?: string | null): string {
  return normalizeName(value);
}

function normalizeDepartment(value?: string | null): string {
  return normalizeName(value);
}

function displayOrDash(value: string): string {
  return value || DASH;
}

const NORMALIZED_ALLOWED_JOB_TITLES = new Set(
  ACCESS_ALLOWED_JOB_TITLES.map((title) => normalizeJobTitle(title)),
);
const NORMALIZED_SUPERVISOR_JOB_TITLES = new Set(
  SUPERVISOR_JOB_TITLES.map((title) => normalizeJobTitle(title)),
);
const NORMALIZED_BD_DEPARTMENT = normalizeDepartment('Business Development');
const NORMALIZED_PROBATION_TYPE = normalizeName('thu viec');

function uniqueStrings(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean)));
}

function normalizeEmailCandidate(value: string): string {
  return normalizeEmail(value.replace(/^(smtp:|mailto:)+/g, ''));
}

function extractEmailCandidates(input: string): string[] {
  const raw = normalizeEmail(input);
  if (!raw) return [];

  const withoutPrefix = normalizeEmailCandidate(raw);
  const splitTokens = withoutPrefix.split(/[;, ]+/).map(normalizeEmailCandidate);
  const matches = withoutPrefix.match(EMAIL_REGEX) || [];
  const candidates = [raw, withoutPrefix, ...splitTokens, ...matches];

  return uniqueStrings(candidates.map(normalizeEmailCandidate));
}

export function getEmailCandidates(input: string | string[]): string[] {
  const identifiers = Array.isArray(input) ? input : [input];
  return uniqueStrings(identifiers.flatMap((item) => extractEmailCandidates(item)));
}

function normalizeEmailLocalPart(value: string): string {
  const normalized = normalizeEmail(value);
  const [localPart] = normalized.split('@');
  if (!localPart) return '';
  return localPart.split('+')[0] || '';
}

export function normalizeEmployeeProfiles(rows: CrdfdEmployeeRow[]): EmployeeProfileRecord[] {
  return rows
    .map((row): EmployeeProfileRecord => {
      const employeeTypeRaw =
        row['crdfd_loaihinhnhanvien@OData.Community.Display.V1.FormattedValue'] ??
        (typeof row.crdfd_loaihinhnhanvien === 'string' ||
        typeof row.crdfd_loaihinhnhanvien === 'number'
          ? String(row.crdfd_loaihinhnhanvien)
          : '');
      const emailCandidates = getEmailCandidates(asText(row.cr1bb_emailcal));

      return {
        employee_id: normalizeGuid(row.crdfd_employeeid),
        employee_name: asText(row.crdfd_name),
        email: emailCandidates[0] || '',
        employee_type: asText(employeeTypeRaw),
        trial_start_date: asText(row.crdfd_ngaybatau),
        official_date: asText(row.cr1bb_ngaychinhthuc),
        department: asText(row.cr1bb_departmenteng),
        job_title: asText(row.cr1bb_chucvutext),
        province: asText(row.crdfd_tinhthanhcal),
        manager_id: normalizeGuid(row._crdfd_quanlytructiep_value),
      };
    })
    .filter((employee) => !!employee.employee_id);
}

export function findEmployeeByLoginEmail(
  loginEmail: string | string[],
  employees: EmployeeProfileRecord[],
): EmployeeProfileRecord | undefined {
  const loginCandidates = getEmailCandidates(loginEmail);
  if (loginCandidates.length === 0) return undefined;

  const loginCandidateSet = new Set(loginCandidates);
  const exactMatch = employees.find((employee) => {
    const employeeCandidates = getEmailCandidates(employee.email);
    return employeeCandidates.some((candidate) => loginCandidateSet.has(candidate));
  });
  if (exactMatch) return exactMatch;

  const loginLocalParts = new Set(loginCandidates.map(normalizeEmailLocalPart).filter(Boolean));
  if (loginLocalParts.size === 0) return undefined;

  const fallbackMatches = employees.filter((employee) => {
    const employeeLocalParts = getEmailCandidates(employee.email)
      .map(normalizeEmailLocalPart)
      .filter(Boolean);
    return employeeLocalParts.some((localPart) => loginLocalParts.has(localPart));
  });

  if (fallbackMatches.length === 1) return fallbackMatches[0];
  return undefined;
}

export function isBusinessDevelopmentEmployee(employee: EmployeeProfileRecord): boolean {
  return normalizeDepartment(employee.department) === NORMALIZED_BD_DEPARTMENT;
}

export function isAllowedAccessJobTitle(jobTitle: string): boolean {
  return NORMALIZED_ALLOWED_JOB_TITLES.has(normalizeJobTitle(jobTitle));
}

export function isRetailSalesJobTitle(jobTitle: string): boolean {
  return normalizeJobTitle(jobTitle) === normalizeJobTitle(JOB_TITLE_RETAIL_SALES);
}

export function isSupervisorJobTitle(jobTitle: string): boolean {
  return NORMALIZED_SUPERVISOR_JOB_TITLES.has(normalizeJobTitle(jobTitle));
}

export function isAllowedEmployeeForLogin(employee: EmployeeProfileRecord): boolean {
  return isBusinessDevelopmentEmployee(employee) && isAllowedAccessJobTitle(employee.job_title);
}

export function getDirectReportEmployees(
  managerEmployeeId: string,
  employees: EmployeeProfileRecord[],
  options?: { retailOnly?: boolean },
): EmployeeProfileRecord[] {
  const managerId = normalizeGuid(managerEmployeeId);
  if (!managerId) return [];

  const directReports = employees.filter((employee) => employee.manager_id === managerId);
  if (!options?.retailOnly) return directReports;
  return directReports.filter((employee) => isRetailSalesJobTitle(employee.job_title));
}

export function buildEmployeeMapByName(
  employees: EmployeeProfileRecord[],
): Map<string, EmployeeProfileRecord> {
  const map = new Map<string, EmployeeProfileRecord>();
  employees.forEach((employee) => {
    const key = normalizeName(employee.employee_name);
    if (!key) return;
    if (!map.has(key)) {
      map.set(key, employee);
      return;
    }

    const existing = map.get(key);
    if (existing && !existing.email && employee.email) {
      map.set(key, employee);
    }
  });
  return map;
}

export function resolveCustomerOwnerBySaleName(
  saleName: string,
  employeesByName: Map<string, EmployeeProfileRecord>,
): { owner_name: string; owner_email: string; owner_employee_id: string } {
  const normalizedSaleName = normalizeName(saleName);
  const matchedEmployee = normalizedSaleName ? employeesByName.get(normalizedSaleName) : undefined;
  if (!matchedEmployee) {
    return {
      owner_name: displayOrDash(asText(saleName)),
      owner_email: DASH,
      owner_employee_id: '',
    };
  }

  return {
    owner_name: displayOrDash(matchedEmployee.employee_name),
    owner_email: displayOrDash(matchedEmployee.email),
    owner_employee_id: matchedEmployee.employee_id,
  };
}

export function getEmployeeStartDate(employee?: EmployeeProfileRecord): string {
  if (!employee) return DASH;
  const employeeType = normalizeName(employee.employee_type);
  const isProbation = employeeType === NORMALIZED_PROBATION_TYPE;
  const startDate = isProbation ? employee.trial_start_date : employee.official_date;
  return displayOrDash(startDate);
}

export function getEmployeeMarket(
  employee: EmployeeProfileRecord | undefined,
  employees: EmployeeProfileRecord[],
): string {
  if (!employee) return DASH;

  if (isRetailSalesJobTitle(employee.job_title)) {
    return displayOrDash(employee.province);
  }

  if (isSupervisorJobTitle(employee.job_title)) {
    const directReports = getDirectReportEmployees(employee.employee_id, employees, { retailOnly: true });
    const provinces = uniqueStrings(directReports.map((item) => asText(item.province)).filter(Boolean));
    return provinces.length > 0 ? provinces.join(', ') : DASH;
  }

  return DASH;
}

export function buildEmployeeProfile(
  loginEmail: string | string[],
  employees: EmployeeProfileRecord[],
): EmployeeProfileView {
  const currentEmployee = findEmployeeByLoginEmail(loginEmail, employees);
  if (!currentEmployee) {
    return {
      name: DASH,
      email: DASH,
      startDate: DASH,
      department: DASH,
      market: DASH,
      jobTitle: DASH,
    };
  }

  return {
    name: displayOrDash(currentEmployee.employee_name),
    email: displayOrDash(currentEmployee.email),
    startDate: getEmployeeStartDate(currentEmployee),
    department: displayOrDash(currentEmployee.department),
    market: getEmployeeMarket(currentEmployee, employees),
    jobTitle: displayOrDash(currentEmployee.job_title),
  };
}
