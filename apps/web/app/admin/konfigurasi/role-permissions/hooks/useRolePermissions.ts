//===========================================================================
//apps\web\app\admin\konfigurasi\role-permissions\hooks\useRolePermissions.ts
//===========================================================================
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  assignPermission,
  getPermissionTree,
  getRolePermissions,
  removePermission,
} from "../services/rolePermissions.service";
import type { PermissionFeature, PermissionGroup } from "../types/rolePermissions.types";

export function getGroupPermissionIds(group: PermissionGroup) {
  const ids = new Set(group.actions.map(({ id }) => id));

  function collect(features: PermissionFeature[]) {
    for (const feature of features) {
      feature.actions.forEach(({ id }) => ids.add(id));
      collect(feature.children ?? []);
    }
  }

  collect(group.children);
  return [...ids];
}

export function getGroupStandardPermissionIds(group: PermissionGroup) {
  const ids = new Set(group.actions.filter(({ action, is_active }) => action !== "manage" && is_active).map(({ id }) => id));

  function collect(features: PermissionFeature[]) {
    for (const feature of features) {
      feature.actions.filter(({ action, is_active }) => action !== "manage" && is_active).forEach(({ id }) => ids.add(id));
      collect(feature.children ?? []);
    }
  }

  collect(group.children);
  return [...ids];
}

export default function useRolePermissions(roleId: string) {
  const [groups, setGroups] = useState<PermissionGroup[]>([]);
  const [assigned, setAssigned] = useState<Set<number>>(new Set());
  const [saved, setSaved] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const savingRef = useRef(false);

  useEffect(() => {
    let current = true;

    Promise.all([getPermissionTree(), getRolePermissions(roleId)])
      .then(([tree, permissions]) => {
        if (!current) return;

        const ids = new Set(permissions.map(({ permission_id }) => Number(permission_id)));
        setGroups(tree);
        setAssigned(ids);
        setSaved(ids);
      })
      .catch(() => {
        if (current) setLoadError(true);
      })
      .finally(() => {
        if (current) setLoading(false);
      });

    return () => {
      current = false;
    };
  }, [roleId, loadAttempt]);

  const availableIds = useMemo(
    () => [...new Set(groups.flatMap(getGroupPermissionIds))],
    [groups],
  );
  const assignedCount = availableIds.filter((id) => assigned.has(id)).length;
  const additions = [...assigned].filter((id) => !saved.has(id));
  const removals = [...saved].filter((id) => !assigned.has(id));

  function retryLoad() {
    setLoading(true);
    setLoadError(false);
    setLoadAttempt((attempt) => attempt + 1);
  }

  function setPermissions(ids: readonly number[], checked: boolean) {
    if (loading || loadError || savingRef.current) return;

    setAssigned((current) => {
      const next = new Set(current);
      for (const id of ids) {
        const permission = findPermission(groups, id);
        if (checked && !saved.has(id) && (permission?.action === "manage" || !permission?.is_active)) continue;
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  async function saveConfiguration() {
    if (loading || loadError || savingRef.current || (!additions.length && !removals.length)) {
      return false;
    }

    savingRef.current = true;
    setSaving(true);
    setSaveError("");

    try {
      const changes = [
        ...additions.map((id) => ({ id, grant: true })),
        ...removals.map((id) => ({ id, grant: false })),
      ];
      const results = await Promise.allSettled(changes.map(async ({ id, grant }) => {
        if (grant) await assignPermission(roleId, id);
        else await removePermission(roleId, id);
      }));

      // Use the known successful changes if reading the server state also fails.
      const confirmed = new Set(saved);
      results.forEach((result, index) => {
        if (result.status !== "fulfilled") return;

        const { id, grant } = changes[index];
        if (grant) confirmed.add(id);
        else confirmed.delete(id);
      });

      if (results.some((result) => result.status === "rejected")) {
        try {
          const permissions = await getRolePermissions(roleId);
          const serverIds = new Set(permissions.map(({ permission_id }) => Number(permission_id)));
          for (const { id } of changes) {
            if (serverIds.has(id)) confirmed.add(id);
            else confirmed.delete(id);
          }
        } catch {
          // Keep the confirmed results when the server state cannot be read.
        }

        if (changes.some(({ id, grant }) => confirmed.has(id) !== grant)) {
          setSaved(confirmed);
          setSaveError("Perubahan hak akses belum tersimpan sepenuhnya. Periksa pilihan, lalu coba simpan lagi.");
          return false;
        }
      }

      setSaved(confirmed);
      return true;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return {
    groups,
    assigned,
    assignedCount,
    totalCount: availableIds.length,
    addedCount: additions.length,
    removedCount: removals.length,
    loading,
    loadError,
    saving,
    saveError,
    retryLoad,
    setPermissions,
    saveConfiguration,
  };
}

function findPermission(groups: PermissionGroup[], permissionId: number) {
  for (const group of groups) {
    const direct = group.actions.find(({ id }) => id === permissionId);
    if (direct) return direct;

    const findInFeatures = (features: PermissionFeature[]): PermissionFeature["actions"][number] | undefined => {
      for (const feature of features) {
        const match = feature.actions.find(({ id }) => id === permissionId);
        if (match) return match;
        const nested = findInFeatures(feature.children ?? []);
        if (nested) return nested;
      }
      return undefined;
    };

    const nested = findInFeatures(group.children);
    if (nested) return nested;
  }
  return undefined;
}
