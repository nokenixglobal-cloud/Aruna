"use client";

import { useCallback, useEffect, useState } from "react";
import { getAccessRules, saveAccessRules } from "../services/access-rules.service";
import type { AccessRulesMode, AccessRulesPayload, AccessRulesPolicy } from "../types/access-rules.types";

export const EMPTY_ACCESS_RULES: AccessRulesPolicy = {
  is_enabled: false,
  restricted_roles: [],
  start_time: "",
  end_time: "",
  allow_mobile: true,
  allow_desktop: true,
  allowed_ips: [],
};

export function useAccessRules(mode: AccessRulesMode, contextId?: string) {
  const [data, setData] = useState<AccessRulesPayload | null>(null);
  const [rules, setRules] = useState<AccessRulesPolicy>(EMPTY_ACCESS_RULES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const payload = await getAccessRules(mode, contextId);
      setData(payload);
      setRules({ ...EMPTY_ACCESS_RULES, ...payload.rules, start_time: payload.rules.start_time || "", end_time: payload.rules.end_time || "" });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Aturan akses gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [mode, contextId]);

  useEffect(() => { void load(); }, [load]);

  const save = useCallback(async () => {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await saveAccessRules(mode, contextId, rules);
      setRules({ ...EMPTY_ACCESS_RULES, ...result.rules, start_time: result.rules.start_time || "", end_time: result.rules.end_time || "" });
      setNotice("Aturan akses berhasil disimpan dan langsung diterapkan.");
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Aturan akses gagal disimpan.");
      return false;
    } finally {
      setSaving(false);
    }
  }, [mode, contextId, rules]);

  return { data, rules, setRules, loading, saving, error, notice, save, reload: load };
}
