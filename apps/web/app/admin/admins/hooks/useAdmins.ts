"use client";

import { useCallback, useEffect, useState } from "react";
import { deleteSystemAdmin, listSystemAdmins, resetSystemAdminPassword } from "../services/admins.service";
import type { SystemAdmin } from "../types/admin.types";

export function useAdmins() {
  const [admins, setAdmins] = useState<SystemAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setAdmins(await listSystemAdmins());
    } catch (cause) {
      setAdmins([]);
      setError(cause instanceof Error ? cause.message : "Gagal memuat administrator.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const remove = useCallback(async (admin: SystemAdmin) => {
    await deleteSystemAdmin(admin.id);
    await reload();
  }, [reload]);

  const resetPassword = useCallback((admin: SystemAdmin) => resetSystemAdminPassword(admin.id), []);

  return { admins, loading, error, reload, remove, resetPassword };
}
