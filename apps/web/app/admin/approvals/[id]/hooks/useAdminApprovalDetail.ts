//=================================================================
//apps\web\app\admin\approvals\[id]\hooks\useAdminApprovalDetail.ts
//=================================================================
import { useCallback, useEffect, useState } from "react";
import type { AdminApprovalDetail } from "../types/types";
import { approveAdminApproval, loadAdminApprovalDetail, rejectAdminApproval } from "../services/admin-approval-detail.service";

export function useAdminApprovalDetail(id: string | undefined) {
  const [record, setRecord] = useState<AdminApprovalDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setRecord(null);
    setError(null);

    if (!id) {
      setError("ID approval tidak ditemukan.");
      setLoading(false);
      return () => { active = false; };
    }

    setLoading(true);
    void loadAdminApprovalDetail(id)
      .then((result) => { if (active) setRecord(result); })
      .catch((cause: unknown) => {
        if (!active) return;
        console.error("LOAD ADMIN APPROVAL DETAIL ERROR", cause);
        setError(cause instanceof Error ? cause.message : "Gagal mengambil detail approval.");
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [id]);

  const approve = useCallback(async () => {
    if (!id || !record || loading) return false;
    setLoading(true);
    setError(null);
    try {
      await approveAdminApproval(id, record);
      return true;
    } catch (cause: unknown) {
      console.error("ADMIN APPROVAL ACTION ERROR", cause);
      setError(cause instanceof Error ? cause.message : "Gagal menyetujui approval.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [id, loading, record]);

  const reject = useCallback(async (reason: string) => {
    if (!id || !record || loading || !reason.trim()) return false;
    setLoading(true);
    setError(null);
    try {
      await rejectAdminApproval(id, record, reason.trim());
      return true;
    } catch (cause: unknown) {
      console.error("ADMIN APPROVAL ACTION ERROR", cause);
      setError(cause instanceof Error ? cause.message : "Gagal menolak approval.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [id, loading, record]);

  return { record, loading, error, approve, reject };
}
