export const JOB_TITLE_RETAIL_SALES = 'Nhan vien Kinh doanh ban le';
export const JOB_TITLE_SUPERVISOR = 'Giam sat Khu vuc Kinh doanh ban le';
export const JOB_TITLE_TEAM_LEADER = 'Truong nhom khu vuc Kinh doanh ban le';
export const JOB_TITLE_FIELD_TEAM_MANAGER = 'Quan ly Doi ngu hien truong';
export const JOB_TITLE_REGIONAL_BD_MANAGER = 'Quan ly Phat trien Kinh Doanh vung';

export const ACCESS_ALLOWED_JOB_TITLES = [
  JOB_TITLE_RETAIL_SALES,
  JOB_TITLE_SUPERVISOR,
  JOB_TITLE_TEAM_LEADER,
] as const;

export const SUPERVISOR_JOB_TITLES = [
  JOB_TITLE_SUPERVISOR,
  JOB_TITLE_TEAM_LEADER,
] as const;
