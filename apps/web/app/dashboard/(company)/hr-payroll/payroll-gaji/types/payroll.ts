export type PayrollPreviewItem = {
  manpower_id: string;
  employee_name: string;
  jabatan_id: string | null;
  jabatan_name: string;
  placement_name: string;
  ready: boolean;
  issue: string | null;
  base_salary: number;
  fixed_components: { id: string; name: string; amount: number }[];
  fixed_total: number;
  attendance_days: number;
  attendance_daily_rate: number;
  attendance_amount: number;
  approved_overtime_minutes: number;
  overtime_hourly_rate: number;
  overtime_amount: number;
  taxable: boolean;
  gross_amount: number;
};

export type PayrollPreview = {
  period: string;
  period_start: string;
  period_end: string;
  existing_run: { id: string; status: string } | null;
  employees: PayrollPreviewItem[];
  summary: {
    employee_count: number;
    ready_count: number;
    needs_configuration_count: number;
    attendance_days: number;
    approved_overtime_minutes: number;
    gross_total: number;
  };
};

export type PayrollPreviewResponse = { data: PayrollPreview };

export type PayrollRunItem = Omit<PayrollPreviewItem, 'ready' | 'issue' | 'fixed_total'> & {
  id: string;
};

export type PayrollRun = {
  id: string;
  period_start: string;
  period_end: string;
  status: string;
  employee_count: number;
  gross_total: number | string;
  created_at: string;
  items: PayrollRunItem[];
};

export type PayrollRunResponse = { data: PayrollRun };
