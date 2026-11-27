export type HrDashboardEmployee = {
  id: string;
  nama: string;
  status: string;
  employment_status: string;
};

export type HrDashboardRequest = {
  id: string;
  request_type: string;
  request_date: string;
  approval_status: string;
};

export type HrDashboardMutation = {
  id: string;
  status: string;
  created_at: string;
};

export type HrDashboardPayrollSummary = {
  employee_count: number;
  ready_count: number;
  attendance_days: number;
  gross_total: number;
  employees: HrDashboardPayrollEmployee[];
};

export type HrDashboardPayrollEmployee = {
  manpower_id: string;
  employee_name: string;
  placement_name: string;
  attendance_days: number;
  approved_overtime_minutes: number;
  gross_amount: number;
};

export type HrDashboardContractSummary = {
  total: number;
  active: number;
  scheduled: number;
  expiring: number;
  expired: number;
  drafts: number;
  terminated: number;
};

export type HrDashboardData = {
  employees: HrDashboardEmployee[];
  requests: HrDashboardRequest[];
  mutations: HrDashboardMutation[];
  payroll: HrDashboardPayrollSummary | null;
  contracts: HrDashboardContractSummary | null;
  errors: string[];
};

export type HrDashboardSummary = {
  totalEmployees: number;
  activeEmployees: number;
  attendanceDays: number;
  pendingRequests: number;
  estimatedGross: number;
};
