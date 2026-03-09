import { dvGetAll } from './httpClient';

export type CrdfdEmployeeRow = {
  crdfd_employeeid?: string;
  crdfd_loaihinhnhanvien?: string | number;
  'crdfd_loaihinhnhanvien@OData.Community.Display.V1.FormattedValue'?: string;
  crdfd_ngaybatau?: string;
  cr1bb_ngaychinhthuc?: string;
  crdfd_name?: string;
  crdfd_tinhthanhcal?: string;
  cr1bb_departmenteng?: string;
  cr1bb_chucvutext?: string;
  _crdfd_quanlytructiep_value?: string;
  cr1bb_emailcal?: string;
};

const EMPLOYEE_COLUMNS = [
  'crdfd_employeeid',
  'crdfd_loaihinhnhanvien',
  'crdfd_ngaybatau',
  'cr1bb_ngaychinhthuc',
  'crdfd_name',
  'crdfd_tinhthanhcal',
  'cr1bb_departmenteng',
  'cr1bb_chucvutext',
  '_crdfd_quanlytructiep_value',
  'cr1bb_emailcal',
].join(',');

let cachedEmployees: CrdfdEmployeeRow[] | null = null;
let inFlightRequest: Promise<CrdfdEmployeeRow[]> | null = null;

function buildEmployeesQuery(): string {
  const params = new URLSearchParams({
    $select: EMPLOYEE_COLUMNS,
    $filter: 'statecode eq 0',
  });
  return `crdfd_employees?${params.toString()}`;
}

export async function fetchCrdfdEmployees(forceRefresh = false): Promise<CrdfdEmployeeRow[]> {
  if (!forceRefresh && cachedEmployees) {
    return cachedEmployees;
  }
  if (!forceRefresh && inFlightRequest) {
    return inFlightRequest;
  }

  const query = buildEmployeesQuery();
  const request = dvGetAll<CrdfdEmployeeRow>(query)
    .then((rows) => {
      cachedEmployees = rows;
      return rows;
    })
    .finally(() => {
      inFlightRequest = null;
    });

  inFlightRequest = request;
  return request;
}
