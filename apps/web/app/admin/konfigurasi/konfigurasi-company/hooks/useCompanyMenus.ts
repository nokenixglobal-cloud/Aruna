"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { clearCompanyMenuConfig, getCompanyMenuConfigIds, getCompanyMenuSetup, saveCompanyMenuConfig } from "../services/company-menu.service";
import type { CompanyMenuConfig, CompanyMenuConfirmAction, CompanyMenusState } from "../types/company-menu.types";
import { areCompanyMenuConfigsEqual, isCompanyMenuConfigDirty } from "../utils/company-menu.utils";

export function useCompanyMenus(): CompanyMenusState {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [companyTypes, setCompanyTypes] = useState<CompanyMenusState["companyTypes"]>([]);
  const [baseMenus, setBaseMenus] = useState<CompanyMenusState["baseMenus"]>([]);
  const [configs, setConfigs] = useState<CompanyMenuConfig[]>([]);
  const [savedConfigs, setSavedConfigs] = useState<CompanyMenuConfig[]>([]);
  const [openCompany, setOpenCompany] = useState<Record<string, boolean>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<CompanyMenuConfirmAction>(null);
  const savingRef = useRef(false);

  const reload = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const result = await getCompanyMenuSetup();
      setCompanyTypes(result.companyTypes);
      setBaseMenus(result.baseMenus);
      setConfigs(result.configs);
      setSavedConfigs(result.configs);
      setOpenCompany({});
    } catch (error) {
      console.error("LOAD COMPANY MENU ERROR:", error);
      setErrorMessage("Gagal memuat konfigurasi menu Company. Coba muat ulang halaman.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const availableCompanies = useMemo(
    () => companyTypes.filter((company) => !configs.some((config) => config.company_type_kode === company.kode)),
    [companyTypes, configs],
  );
  const isDirty = !areCompanyMenuConfigsEqual(configs, savedConfigs);
  const configuredCount = configs.filter((config) => config.menu_ids.length > 0).length;
  const totalAssignments = configs.reduce((total, config) => total + config.menu_ids.length, 0);

  const toggleCompany = useCallback((companyKode: string) => {
    setOpenCompany((current) => current[companyKode] ? {} : { [companyKode]: true });
  }, []);

  const addCompany = useCallback((companyKode: string) => {
    if (loading || savingRef.current || !companyKode) return;
    const company = companyTypes.find((item) => item.kode === companyKode);
    if (!company || configs.some((item) => item.company_type_kode === company.kode)) return;
    setConfigs((current) => [...current, { company_type_kode: company.kode, nama: company.nama, menu_ids: [] }]);
    setOpenCompany({ [company.kode]: true });
  }, [companyTypes, configs, loading]);

  const toggleMenu = useCallback((companyKode: string, menuId: string, checked: boolean) => {
    if (loading || savingRef.current) return;
    setConfigs((current) => current.map((config) => {
      if (config.company_type_kode !== companyKode) return config;
      const menuIds = checked
        ? [...new Set([...config.menu_ids, menuId])]
        : config.menu_ids.filter((id) => id !== menuId);
      return { ...config, menu_ids: menuIds };
    }));
  }, [loading]);

  const requestSave = useCallback(() => {
    if (loading || savingRef.current || !isDirty) return;
    setConfirmAction({ type: "save" });
    setConfirmOpen(true);
  }, [isDirty, loading]);

  const requestDelete = useCallback((companyKode: string) => {
    if (loading || savingRef.current) return;
    setConfirmAction({ type: "delete", companyKode });
    setConfirmOpen(true);
  }, [loading]);

  const cancelConfirm = useCallback(() => {
    if (savingRef.current) return;
    setConfirmOpen(false);
    setConfirmAction(null);
  }, []);

  const confirm = useCallback(async () => {
    if (!confirmAction || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setErrorMessage("");
    try {
      if (confirmAction.type === "delete") {
        const { companyKode } = confirmAction;
        const existsInSaved = savedConfigs.some((item) => item.company_type_kode === companyKode);
        if (existsInSaved) await clearCompanyMenuConfig(companyKode);
        setConfigs((current) => current.filter((item) => item.company_type_kode !== companyKode));
        setSavedConfigs((current) => current.filter((item) => item.company_type_kode !== companyKode));
        setOpenCompany((current) => { const next = { ...current }; delete next[companyKode]; return next; });
      } else {
        const changedConfigs = configs.filter((config) => isCompanyMenuConfigDirty(config, savedConfigs));
        await Promise.all(changedConfigs.map(saveCompanyMenuConfig));
        const persistedIds = await Promise.all(changedConfigs.map((config) => getCompanyMenuConfigIds(config.company_type_kode)));
        const hasMismatch = changedConfigs.some((config, index) => {
          const expected = new Set(config.menu_ids);
          const actual = new Set(persistedIds[index]);
          return expected.size !== actual.size || [...expected].some((id) => !actual.has(id));
        });
        if (hasMismatch) throw new Error("Konfigurasi menu yang dibaca kembali berbeda dari perubahan yang disimpan.");
        setSavedConfigs(configs.map((config) => ({ ...config, menu_ids: [...config.menu_ids] })));
      }
      setConfirmOpen(false);
      setConfirmAction(null);
    } catch (error) {
      console.error("SAVE COMPANY MENU ERROR:", error);
      setErrorMessage(confirmAction.type === "delete"
        ? "Konfigurasi Company gagal dihapus. Silakan coba lagi."
        : "Konfigurasi menu gagal diverifikasi setelah disimpan. Perubahan tetap tersedia untuk dicoba kembali.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [configs, confirmAction, savedConfigs]);

  return {
    loading, saving, errorMessage, companyTypes, baseMenus, configs, openCompany,
    confirmOpen, confirmAction, isDirty, availableCompanies, configuredCount,
    totalAssignments, toggleCompany, addCompany, toggleMenu, requestSave, requestDelete,
    cancelConfirm, confirm,
  };
}
