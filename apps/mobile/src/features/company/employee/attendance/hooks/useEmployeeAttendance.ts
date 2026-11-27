//===================================================================================
//apps\mobile\src\features\company\employee\attendance\hooks\useEmployeeAttendance.ts
//===================================================================================
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { fetchMyAttendance, submitCheckIn, submitCheckOut } from '../services/attendance.service';
import type { AttendanceLocation, EmployeeAttendanceRecord } from '../types/attendance.types';
import { getStartOfUtcMonth, getUtcDateOnly } from '../utils/attendance.utils';
import { fetchMyEmployeeRequests } from '../../requests/services/employee-request.service';
import { normalizeRequestStatus } from '../../requests/utils/employee-request.utils';

export function useEmployeeAttendance() {
  const { token } = useAuth();
  const [today, setToday] = useState<EmployeeAttendanceRecord | null>(null);
  const [history, setHistory] = useState<EmployeeAttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaveStatusReady, setLeaveStatusReady] = useState(false);
  const [leaveStatusError, setLeaveStatusError] = useState<string | null>(null);
  const [hasApprovedLeaveToday, setHasApprovedLeaveToday] = useState(false);

  const reload = useCallback(async (asRefresh = false) => {
    if (!token) return;
    asRefresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    setLeaveStatusReady(false);
    setLeaveStatusError(null);
    try {
      const [todayResult, historyResult, requestsResult] = await Promise.allSettled([
        fetchMyAttendance(token, { date: getUtcDateOnly() }),
        fetchMyAttendance(token, { from: getStartOfUtcMonth(), to: getUtcDateOnly() }),
        fetchMyEmployeeRequests(token),
      ]);
      if (todayResult.status === 'rejected') throw todayResult.reason;
      if (historyResult.status === 'rejected') throw historyResult.reason;
      setToday(todayResult.value[0] ?? null);
      setHistory(historyResult.value);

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
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Absensi belum dapat dimuat.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => { void reload(); }, [reload]);

  const checkIn = useCallback(async (location: AttendanceLocation, fotoSelfie: string) => {
    if (!token) throw new Error('Sesi login tidak tersedia.');
    setSaving(true);
    try {
      await submitCheckIn(token, location, fotoSelfie);
      await reload();
    } finally { setSaving(false); }
  }, [reload, token]);

  const checkOut = useCallback(async (location: AttendanceLocation, fotoSelfie: string) => {
    if (!token) throw new Error('Sesi login tidak tersedia.');
    setSaving(true);
    try {
      await submitCheckOut(token, location, fotoSelfie);
      await reload();
    } finally { setSaving(false); }
  }, [reload, token]);

  return { today, history, loading, refreshing, saving, error, leaveStatusReady, leaveStatusError, hasApprovedLeaveToday, reload, checkIn, checkOut };
}
