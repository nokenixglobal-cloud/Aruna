"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  CompanyType,
  CompanyTypePrice,
  CompanyTypePricingRow,
  PricingFormValues,
} from "../types/pricing-company-types.types";
import { deleteCompanyTypePrice, getCompanyTypePrices, getCompanyTypes, saveCompanyTypePrice } from "../services/pricing-company-types.service";
import { buildCompanyTypePricingRows } from "../utils/pricing-company-types.mapper";

const EMPTY_FORM: PricingFormValues = { companyTypeId: "", monthlyPrice: 0, yearlyPrice: 0 };

export default function usePricingCompanyTypes() {
  const [companyTypes, setCompanyTypes] = useState<CompanyType[]>([]);
  const [prices, setPrices] = useState<CompanyTypePrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [selected, setSelected] = useState<CompanyTypePricingRow | null>(null);
  const [form, setForm] = useState<PricingFormValues>(EMPTY_FORM);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [types, priceRows] = await Promise.all([getCompanyTypes(), getCompanyTypePrices()]);
      setCompanyTypes(types);
      setPrices(priceRows);
    } catch (cause) {
      const message = (cause as any)?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(", ") : message || "Gagal memuat harga Company Types.");
      setCompanyTypes([]);
      setPrices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const rows = useMemo(() => buildCompanyTypePricingRows(companyTypes, prices), [companyTypes, prices]);
  const availableTypes = useMemo(
    () => companyTypes.filter((item) => (item.is_active || item.id === selected?.companyTypeId) && (selected ? item.id === selected.companyTypeId : !prices.some((price) => price.company_type_id === item.id))),
    [companyTypes, prices, selected],
  );

  const updateField = useCallback(<K extends keyof PricingFormValues>(key: K, value: PricingFormValues[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  }, []);

  const closeForm = useCallback(() => {
    setOpenForm(false);
    setSelected(null);
    setForm(EMPTY_FORM);
  }, []);

  const openCreate = useCallback(() => {
    setError("");
    setSelected(null);
    setForm(EMPTY_FORM);
    setOpenForm(true);
  }, []);

  const openEdit = useCallback((row: CompanyTypePricingRow) => {
    setError("");
    setSelected(row);
    setForm({ companyTypeId: row.companyTypeId, monthlyPrice: row.monthlyPrice ?? 0, yearlyPrice: row.yearlyPrice ?? 0 });
    setOpenForm(true);
  }, []);

  const submit = useCallback(async () => {
    if (!form.companyTypeId) {
      setError("Pilih Company Type terlebih dahulu.");
      return false;
    }
    if (form.monthlyPrice <= 0 && form.yearlyPrice <= 0) {
      setError("Isi minimal salah satu harga bulanan atau tahunan.");
      return false;
    }

    setSaving(true);
    setError("");
    try {
      const entries = [
        ...(form.monthlyPrice > 0 ? [{ billing_cycle: "MONTHLY" as const, price: form.monthlyPrice }] : []),
        ...(form.yearlyPrice > 0 ? [{ billing_cycle: "YEARLY" as const, price: form.yearlyPrice }] : []),
      ];
      for (const entry of entries) await saveCompanyTypePrice({ company_type_id: form.companyTypeId, ...entry });

      // When editing, a cycle cleared to zero means that cycle's price is removed.
      // This keeps the drawer values and the persisted price rows in sync.
      const clearedIds = [
        ...(form.monthlyPrice <= 0 && selected?.monthlyId ? [selected.monthlyId] : []),
        ...(form.yearlyPrice <= 0 && selected?.yearlyId ? [selected.yearlyId] : []),
      ];
      for (const id of clearedIds) await deleteCompanyTypePrice(id);

      await load();
      closeForm();
      return true;
    } catch (cause) {
      const message = (cause as any)?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(", ") : message || "Harga Company Type gagal disimpan.");
      return false;
    } finally {
      setSaving(false);
    }
  }, [form, load, closeForm, selected]);

  const remove = useCallback(async (row: CompanyTypePricingRow) => {
    setSaving(true);
    setError("");
    try {
      const ids = [row.monthlyId, row.yearlyId].filter((id): id is string => Boolean(id));
      for (const id of ids) await deleteCompanyTypePrice(id);
      await load();
      return true;
    } catch (cause) {
      const message = (cause as any)?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(", ") : message || "Harga gagal dihapus.");
      return false;
    } finally {
      setSaving(false);
    }
  }, [load]);

  return { companyTypes, prices, rows, loading, saving, error, setError, openForm, selected, form, availableTypes, load, updateField, openCreate, openEdit, closeForm, submit, remove };
}
