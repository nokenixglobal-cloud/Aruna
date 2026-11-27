//======================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\jam-kerja\utils\workSchedule.ts
//======================================================================================
import { WORK_DAYS, type WorkDayKey, type WorkSchedule, type WorkShift } from '../types/workSchedule';

function createShift(index: number, enabledByDefault = false): WorkShift {
  return {
    key: `SHIFT_${index + 1}` as WorkShift['key'],
    name: `Shift ${index + 1}`,
    days: WORK_DAYS.map(({ key }) => ({
      day: key,
      enabled: enabledByDefault && index === 0 && ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'].includes(key),
      start_time: index === 0 ? '08:00' : '',
      end_time: index === 0 ? '17:00' : '',
    })),
  };
}

export function createDefaultWorkSchedule(): WorkSchedule {
  return {
    grace_period_minutes: 0,
    shifts: [createShift(0, true)],
  };
}

export function copyWorkSchedule(schedule?: WorkSchedule | null): WorkSchedule {
  const source = (schedule ?? createDefaultWorkSchedule()) as WorkSchedule & { days?: WorkSchedule['shifts'][number]['days'] };
  const sourceShifts = Array.isArray(source.shifts)
    ? source.shifts
    : Array.isArray(source.days)
      ? [{ key: 'SHIFT_1' as const, name: 'Shift 1', days: source.days }]
      : createDefaultWorkSchedule().shifts;
  return {
    grace_period_minutes: Number(source.grace_period_minutes ?? 0),
    shifts: sourceShifts.slice(0, 3).map((shift, index) => ({
      key: `SHIFT_${index + 1}` as WorkShift['key'],
      name: `Shift ${index + 1}`,
      days: WORK_DAYS.map(({ key }) => {
        const day = shift.days?.find((item) => item.day === key);
        return { day: key as WorkDayKey, enabled: day?.enabled ?? false, start_time: day?.start_time ?? '', end_time: day?.end_time ?? '' };
      }),
    })),
  };
}

export function scheduleDayCount(schedule: WorkSchedule) {
  return schedule.shifts.reduce((total, shift) => total + shift.days.filter((day) => day.enabled).length, 0);
}

export function scheduleHours(schedule: WorkSchedule) {
  const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };
  return schedule.shifts.reduce((total, shift) => total + shift.days.reduce((shiftTotal, day) => {
    if (!day.enabled || !isValidClockTime(day.start_time) || !isValidClockTime(day.end_time)) return shiftTotal;
    const start = toMinutes(day.start_time);
    const end = toMinutes(day.end_time);
    return shiftTotal + (end > start ? end - start : 1440 - start + end);
  }, 0), 0) / 60;
}

export function isValidClockTime(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  return Boolean(match && Number(match[1]) <= 23 && Number(match[2]) <= 59);
}

export function isWorkScheduleValid(schedule: WorkSchedule) {
  return schedule.shifts.length > 0 && schedule.shifts.every((shift) => {
    const activeDays = shift.days.filter((day) => day.enabled);
    return activeDays.length > 0 && activeDays.every((day) => isValidClockTime(day.start_time) && isValidClockTime(day.end_time) && day.start_time !== day.end_time);
  });
}

export function appendWorkShift(schedule: WorkSchedule): WorkSchedule {
  if (schedule.shifts.length >= 3) return schedule;
  const nextIndex = schedule.shifts.length;
  const next = createShift(nextIndex);
  return { ...schedule, shifts: [...schedule.shifts, next] };
}

export function removeWorkShift(schedule: WorkSchedule, key: WorkShift['key']): WorkSchedule {
  const shifts = schedule.shifts.filter((shift) => shift.key !== key).map((shift, index) => ({
    ...shift,
    key: `SHIFT_${index + 1}` as WorkShift['key'],
    name: `Shift ${index + 1}`,
  }));
  return { ...schedule, shifts };
}
