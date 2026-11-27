//==============================================================================
//apps\mobile\src\features\company\employee\attendance\types\attendance.types.ts
//==============================================================================
export type EmployeeAttendanceRecord = {
  id: string;
  tanggal: string;
  jam_masuk?: string | null;
  jam_pulang?: string | null;
  status?: string | null;
  keterangan?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  foto_selfie?: string | null;
  checkout_latitude?: number | string | null;
  checkout_longitude?: number | string | null;
  foto_selfie_checkout?: string | null;
  lembur_menit?: number | null;
  lembur_status?: string | null;
  created_at?: string | null;
};

export type AttendanceLocation = { latitude: number; longitude: number };

export type AttendanceResponse = { data?: EmployeeAttendanceRecord[] } | EmployeeAttendanceRecord[];
