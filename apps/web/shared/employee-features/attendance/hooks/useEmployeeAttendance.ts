"use client";

import { useCallback, useEffect, useState } from 'react';
import { fetchMyAttendance, submitCheckIn, submitCheckOut } from '../services/attendance.service';
import type { AttendanceLocation, EmployeeAttendanceRecord } from '../types/attendance';
import { getStartOfUtcMonth, getUtcDateOnly } from '../utils/attendance.utils';
import { fetchMyEmployeeRequests } from '../../requests/services/employee-request.service';
import { normalizeRequestStatus } from '../../requests/utils/employee-request.utils';

export function useEmployeeAttendance() {
  const [today, setToday] = useState<EmployeeAttendanceRecord | null>(null);
  const [history, setHistory] = useState<EmployeeAttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaveStatusReady, setLeaveStatusReady] = useState(false);
  const [leaveStatusError, setLeaveStatusError] = useState<string | null>(null);
  const [hasApprovedLeaveToday, setHasApprovedLeaveToday] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      setLeaveStatusReady(false);
      setLeaveStatusError(null);
      const [todayResult, monthResult, requestsResult] = await Promise.allSettled([
        fetchMyAttendance({ date: getUtcDateOnly() }),
        fetchMyAttendance({ from: getStartOfUtcMonth(), to: getUtcDateOnly() }),
        fetchMyEmployeeRequests(),
      ]);
      if (todayResult.status === 'rejected') throw todayResult.reason;
      if (monthResult.status === 'rejected') throw monthResult.reason;
      setToday(todayResult.value[0] ?? null);
      setHistory(monthResult.value);

      if (requestsResult.status === 'fulfilled') {
        const today = getUtcDateOnly();
        setHasApprovedLeaveToday(requestsResult.value.some((request) =>
          ['IZIN', 'CUTI'].includes(request.request_type.toUpperCase()) &&
          request.request_date.slice(0, 10) === today &&
          normalizeRequestStatus(request.approval_status) === 'APPROVED'
        ));
        setLeaveStatusReady(true);
        setLeaveStatusError(null);
      } else {
        setLeaveStatusReady(false);
        setLeaveStatusError(requestsResult.reason instanceof Error ? requestsResult.reason.message : 'Status izin/cuti belum dapat diperiksa.');
      }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Absensi belum dapat dimuat.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const checkIn = useCallback(async (location: AttendanceLocation, fotoSelfie: string) => {
    setSaving(true);
    try { await submitCheckIn(location, fotoSelfie); await reload(); }
    finally { setSaving(false); }
  }, [reload]);

  const checkOut = useCallback(async (location: AttendanceLocation, fotoSelfie: string) => {
    setSaving(true);
    try { await submitCheckOut(location, fotoSelfie); await reload(); }
    finally { setSaving(false); }
  }, [reload]);

  return { today, history, loading, saving, error, leaveStatusReady, leaveStatusError, hasApprovedLeaveToday, reload, checkIn, checkOut };
}
