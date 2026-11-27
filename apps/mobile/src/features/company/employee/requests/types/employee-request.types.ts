//==================================================================================
//apps\mobile\src\features\company\employee\requests\types\employee-request.types.ts
//==================================================================================
export type EmployeeRequestType = 'OVERTIME' | 'IZIN' | 'CUTI';
export type EmployeeRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type EmployeeRequest = {
  id: string;
  request_type: EmployeeRequestType | string;
  request_date: string;
  reason?: string | null;
  approval_status?: EmployeeRequestStatus | string | null;
  created_at?: string | null;
};

export type CreateEmployeeRequestPayload = {
  request_type: EmployeeRequestType;
  request_date: string;
  reason: string;
  overtime_start?: string;
  overtime_end?: string;
};
