//=============================================================================
//apps\mobile\src\features\company\employee\hooks\useEmployeeOverviewSummary.ts
//=============================================================================
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { fetchMyAttendance } from '../attendance/services/attendance.service';
import { getStartOfUtcMonth, getUtcDateOnly } from '../attendance/utils/attendance.utils';
import { fetchMyEmployeeRequests } from '../requests/services/employee-request.service';
import { normalizeRequestStatus } from '../requests/utils/employee-request.utils';

export function useEmployeeOverviewSummary() {
  const { token } = useAuth();
  const [summary, setSummary] = useState({ attendanceStatus: '—', attendanceDays: 0, pendingRequests: 0, approvedRequests: 0 });
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    const [todayResult, monthResult, requestResult] = await Promise.allSettled([
      fetchMyAttendance(token, { date: getUtcDateOnly() }),
      fetchMyAttendance(token, { from: getStartOfUtcMonth(), to: getUtcDateOnly() }),
      fetchMyEmployeeRequests(token),
    ]);
    const todayRecord = todayResult.status === 'fulfilled' ? todayResult.value[0] : null;
    const attendanceDays = monthResult.status === 'fulfilled' ? monthResult.value.length : 0;
    const requests = requestResult.status === 'fulfilled' ? requestResult.value : [];
    setSummary({
      attendanceStatus: todayRecord ? todayRecord.jam_pulang ? 'Selesai' : 'Masuk' : 'Belum masuk',
      attendanceDays,
      pendingRequests: requests.filter((item) => normalizeRequestStatus(item.approval_status) === 'PENDING').length,
      approvedRequests: requests.filter((item) => normalizeRequestStatus(item.approval_status) === 'APPROVED').length,
    });
    setLoading(false);
  }, [token]);

  useEffect(() => { void reload(); }, [reload]);
  return { ...summary, loading, reload };
}
