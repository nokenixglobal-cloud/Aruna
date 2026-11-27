//======================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\jam-kerja\types\workSchedule.ts
//======================================================================================
export const WORK_DAYS = [
  { key: 'MONDAY', label: 'Senin' },
  { key: 'TUESDAY', label: 'Selasa' },
  { key: 'WEDNESDAY', label: 'Rabu' },
  { key: 'THURSDAY', label: 'Kamis' },
  { key: 'FRIDAY', label: 'Jumat' },
  { key: 'SATURDAY', label: 'Sabtu' },
  { key: 'SUNDAY', label: 'Minggu' },
] as const;

export type WorkDayKey = (typeof WORK_DAYS)[number]['key'];
export type WorkDaySchedule = { day: WorkDayKey; enabled: boolean; start_time: string; end_time: string };
export type WorkShiftKey = 'SHIFT_1' | 'SHIFT_2' | 'SHIFT_3';
export type WorkShift = { key: WorkShiftKey; name: string; days: WorkDaySchedule[] };
export type WorkSchedule = { grace_period_minutes: number; shifts: WorkShift[] };
export type CompanyUnitOption = { unit_uuid: string; unit_name: string };
export type WorkScheduleUnit = CompanyUnitOption & { configured: boolean; inherits_company: boolean; schedule: WorkSchedule };
export type WorkScheduleResponse = { company_name: string; company_schedule: WorkSchedule; company_configured: boolean; units: WorkScheduleUnit[] };
