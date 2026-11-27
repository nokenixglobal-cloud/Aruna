//=================================================================================
//apps\web\app\admin\konfigurasi\role-permissions\hooks\useRolePermissionSummary.ts
//=================================================================================
"use client";

import { useEffect, useState } from "react";
import { getRolePermissionSummary } from "../services/rolePermissions.service";
import type { RolePermissionSummary } from "../types/rolePermissions.types";

export default function useRolePermissionSummary() {
  const [summary, setSummary] = useState<RolePermissionSummary[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;

    getRolePermissionSummary()
      .then((roles) => {
        if (current) setSummary(roles);
      })
      .catch(() => {
        if (current) setError(true);
      })
      .finally(() => {
        if (current) setLoading(false);
      });

    return () => {
      current = false;
    };
  }, [attempt]);

  function reload() {
    setLoading(true);
    setError(false);
    setAttempt((value) => value + 1);
  }

  const query = search.trim().toLowerCase();
  const filteredSummary = summary.filter((role) =>
    [role.role_name, role.description, role.scope, role.scope_description, role.level]
      .some((value) => String(value ?? "").toLowerCase().includes(query)),
  );

  return { summary, filteredSummary, search, setSearch, loading, error, reload };
}
