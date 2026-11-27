//=================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\absensi-cuti\types\employeeRequest.ts
//=================================================================================
export type EmployeeRequestStatus = "pending" | "approved" | "rejected" | string;

export type EmployeeRequest = {
  id: string;
  manpower_id: string;
  nama: string;
  email?: string | null;
  jabatan_name?: string | null;
  penempatan_name?: string | null;
  request_type: "OVERTIME" | "IZIN" | "CUTI" | string;
  request_date: string;
  reason?: string | null;
  overtime_start?: string | null;
  overtime_end?: string | null;
  overtime_minutes?: number | null;
  created_at: string;
  approval_status: EmployeeRequestStatus;
};

export type EmployeeRequestsResponse = { data?: EmployeeRequest[]; message?: string };
