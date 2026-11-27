//====================================================================
// apps\web\app\admin\konfigurasi\konfigurasi-tenant\hooks\useMenus.ts
//====================================================================
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getIcon } from "@/constants/icons";
import { getMasterMenus, getTenantConfiguration, saveTenantConfiguration } from "../services/menu.service";
import type { MenuType, SelectOption, TenantMenuConfig, TenantMenuConfirmAction, UseMenusResult } from "../types/menu.types";

function normalizeConfig(result: unknown): TenantMenuConfig {
  if (Array.isArray(result)) {
    const ids = result.map((item: unknown) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object" && "menu_id" in item && typeof item.menu_id === "string") {
        return item.menu_id;
      }
      return null;
    });
    return { menu_ids: [...new Set(ids.filter((id): id is string => typeof id === "string" && id.length > 0))] };
  }
  if (result && typeof result === "object") {
    if ("menu_ids" in result && Array.isArray(result.menu_ids)) return normalizeConfig(result.menu_ids);
    if ("data" in result) return normalizeConfig(result.data);
  }
  return { menu_ids: [] };
}

/** Membership is significant; array order is not a persisted menu order. */
function hasMenuChanges(currentIds: string[], savedIds: string[]): boolean {
  const current = new Set(currentIds);
  const saved = new Set(savedIds);
  return current.size !== saved.size || [...current].some((id) => !saved.has(id));
}

export function useMenus(): UseMenusResult {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [masterMenus, setMasterMenus] = useState<MenuType[]>([]);
  const [config, setConfig] = useState<TenantMenuConfig>({ menu_ids: [] });
  const [savedConfig, setSavedConfig] = useState<TenantMenuConfig>({ menu_ids: [] });
  const [openNode, setOpenNode] = useState<Record<string, boolean>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<TenantMenuConfirmAction | null>(null);
  const [confirmMenuId, setConfirmMenuId] = useState<string | null>(null);
  const savingRef = useRef(false);
  const loadVersion = useRef(0);

  const loadData = useCallback(async () => {
    if (savingRef.current) return;
    const version = ++loadVersion.current;
    setLoading(true);
    setErrorMessage(null);
    try {
      const [menus, configuration] = await Promise.all([getMasterMenus(), getTenantConfiguration()]);
      if (version !== loadVersion.current) return;
      const normalized = normalizeConfig(configuration);
      setMasterMenus(menus);
      setConfig({ menu_ids: [...normalized.menu_ids] });
      setSavedConfig({ menu_ids: [...normalized.menu_ids] });
      setOpenNode({});
    } catch (error) {
      if (version !== loadVersion.current) return;
      console.error("LOAD TENANT MENU ERROR:", error);
      setErrorMessage("Gagal memuat konfigurasi Menu Tenant. Silakan coba lagi.");
    } finally {
      if (version === loadVersion.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
    return () => { loadVersion.current += 1; };
  }, [loadData]);

  const getChildren = useCallback((parentId: string | null): MenuType[] => (
    masterMenus
      .filter((menu) => (menu.parent_id ?? null) === parentId && config.menu_ids.includes(menu.id))
      .sort((a, b) => a.order_number - b.order_number)
  ), [masterMenus, config.menu_ids]);

  const getAvailableMenus = useCallback((parentId: string | null): SelectOption[] => (
    masterMenus
      .filter((menu) => menu.is_visible !== false)
      .filter((menu) => !config.menu_ids.includes(menu.id))
      .filter((menu) => parentId === null
        ? menu.level === 2 && menu.parent_id === null
        : String(menu.parent_id) === String(parentId))
      .sort((a, b) => a.order_number - b.order_number)
      .map((menu) => ({ value: menu.id, label: `${menu.label} • ${menu.key}`, icon: getIcon(menu.icon) }))
  ), [masterMenus, config.menu_ids]);

  const isDirty = useCallback(() => (
    hasMenuChanges(config.menu_ids, savedConfig.menu_ids)
  ), [config.menu_ids, savedConfig.menu_ids]);

  const addMenu = useCallback((parentId: string | null, menuId: string) => {
    if (loading || savingRef.current) return;
    setConfig((current) => current.menu_ids.includes(menuId)
      ? current
      : { ...current, menu_ids: [...current.menu_ids, menuId] });
    if (parentId !== null) setOpenNode((current) => ({ ...current, [parentId]: true }));
  }, [loading]);

  const removeMenu = useCallback((menuId: string) => {
    if (loading || savingRef.current) return;
    const descendants = new Set<string>([menuId]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const menu of masterMenus) {
        if (menu.parent_id && descendants.has(menu.parent_id) && !descendants.has(menu.id)) {
          descendants.add(menu.id);
          changed = true;
        }
      }
    }
    setConfig((current) => ({ ...current, menu_ids: current.menu_ids.filter((id) => !descendants.has(id)) }));
    setOpenNode((current) => {
      const next = { ...current };
      for (const id of descendants) delete next[id];
      return next;
    });
  }, [loading, masterMenus]);

  const requestDelete = useCallback((menuId: string) => {
    if (loading || savingRef.current) return;
    setConfirmMenuId(menuId);
    setConfirmAction("delete");
    setConfirmOpen(true);
  }, [loading]);

  const requestSave = useCallback(() => {
    if (loading || savingRef.current || !isDirty()) return;
    setConfirmMenuId(null);
    setConfirmAction("save");
    setConfirmOpen(true);
  }, [loading, isDirty]);

  const cancelConfirm = useCallback(() => {
    if (savingRef.current) return;
    setConfirmOpen(false);
    setConfirmAction(null);
    setConfirmMenuId(null);
  }, []);

  const saveConfig = useCallback(async () => {
    if (loading || savingRef.current || !isDirty()) return;
    const submittedIds = [...config.menu_ids];
    savingRef.current = true;
    setSaving(true);
    setErrorMessage(null);
    try {
      await saveTenantConfiguration(submittedIds);
      setSavedConfig({ menu_ids: [...submittedIds] });
    } catch (error) {
      console.error("SAVE TENANT MENU ERROR:", error);
      setErrorMessage("Gagal menyimpan konfigurasi Menu Tenant. Perubahan Anda tetap tersedia untuk dicoba kembali.");
      throw error;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [loading, config.menu_ids, isDirty]);

  const confirmActionHandler = useCallback(async () => {
    if (loading || savingRef.current || !confirmAction) return;
    try {
      if (confirmAction === "delete") {
        if (!confirmMenuId) return;
        removeMenu(confirmMenuId);
      } else {
        await saveConfig();
      }
      cancelConfirm();
    } catch {
      // Keep confirmation open for retry; saveConfig already sets the error.
    }
  }, [loading, confirmAction, confirmMenuId, removeMenu, saveConfig, cancelConfirm]);

  return {
    loading, saving, errorMessage, masterMenus, config, savedConfig, openNode, setOpenNode,
    confirmOpen, confirmAction, confirmMenuId, requestDelete, requestSave, cancelConfirm,
    confirmActionHandler, getChildren, getAvailableMenus, isDirty, loadData, addMenu, removeMenu, saveConfig,
  };
}
