//=============================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\gaji-karyawan\types\payrollSettings.ts
//=============================================================================================
export type PayrollPosition = { id: string; name: string };

export type PayrollFixedComponent = {
  id: string;
  name: string;
  amount: number;
};

export type PayrollVariableAllowance = {
  enabled: boolean;
  attendance_daily_rate: number;
  overtime_hourly_rate: number;
};

export type PayrollSalaryStructure = {
  jabatan_id: string;
  base_salary: number;
  components: PayrollFixedComponent[];
  variable_allowance: PayrollVariableAllowance;
  taxable: boolean;
};

export type PayrollSettings = {
  salary_structures: PayrollSalaryStructure[];
};

export type PayrollSettingsResponse = {
  company_name: string;
  settings: PayrollSettings;
  configured: boolean;
  positions: PayrollPosition[];
};
