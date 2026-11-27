//=================================================================================
// apps\web\app\dashboard\[contextUuid]\pengaturan\identitas-tenant\hooks\useTenantIdentity.ts
//=================================================================================

"use client";
import { useCallback, useEffect, useState } from "react";
import { getTenantIdentity, updateTenantIdentity, uploadTenantLogo } from "../services/tenantIdentityService";
import type { TenantIdentityFormValues } from "../types/tenantIdentity.types";

export function useTenantIdentity(tenantId: string | null | undefined, refreshDashboard?: () => Promise<void>, accountContact?: { email?: string | null; phone?: string | null }) {
  const [data, setData] = useState<TenantIdentityFormValues | null>(null);
  const [form, setForm] = useState<TenantIdentityFormValues | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const accountEmail = accountContact?.email?.trim() ?? "";
  const accountPhone = accountContact?.phone?.trim() ?? "";

  const reload = useCallback(async () => {
    if (!tenantId) { setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const profile = await getTenantIdentity(tenantId);
      const profileWithAccountDefaults = {
        ...profile,
        telepon: profile.telepon?.trim() || accountPhone || null,
        email: profile.email?.trim() || accountEmail || null,
      };
      setData(profileWithAccountDefaults); setForm(profileWithAccountDefaults);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Data identitas tenant gagal dimuat.");
    } finally { setLoading(false); }
  }, [accountEmail, accountPhone, tenantId]);

  useEffect(() => { void reload(); }, [reload]);

  const setField = useCallback(<K extends keyof TenantIdentityFormValues>(key: K, value: TenantIdentityFormValues[K]) => {
    setForm((current) => current ? { ...current, [key]: value } : current);
  }, []);

  const save = useCallback(async () => {
    if (!tenantId || !form) return false;
    setSaving(true); setError(""); setNotice("");
    const payload = {
      name: form.name, tagline: form.tagline || null, description: form.description || null,
      bidang_usaha_id: form.sector_uuid || null,
      logo_url: form.logo_url || null, jam_buka: form.jam_buka || null, jam_tutup: form.jam_tutup || null,
      telepon: form.telepon || null, email: form.email || null, facebook: form.facebook || null,
      instagram: form.instagram || null, tiktok: form.tiktok || null, alamat_detail: form.alamat_detail || null,
      shipping_postal_code: form.shipping_postal_code || null,
      shipping_latitude: form.shipping_latitude === "" || form.shipping_latitude == null ? null : Number(form.shipping_latitude),
      shipping_longitude: form.shipping_longitude === "" || form.shipping_longitude == null ? null : Number(form.shipping_longitude),
      provinsi_id: form.provinsi_id || null, kabupaten_id: form.kabupaten_id || null,
      kecamatan_id: form.kecamatan_id || null, desa_id: form.desa_id || null,
    };
    try {
      await updateTenantIdentity(tenantId, payload);
      await reload();
      if (refreshDashboard) {
        try {
          await refreshDashboard();
        } catch {
          // The profile save succeeded; keep its success state even if the
          // dashboard refresh must be retried on the next navigation.
        }
      }
      setNotice("Profil tenant berhasil disimpan.");
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Perubahan gagal disimpan."); return false;
    } finally { setSaving(false); }
  }, [tenantId, form, reload, refreshDashboard]);

  const uploadLogo = useCallback(async (file: File) => {
    if (!tenantId) return false;
    setUploading(true); setError(""); setNotice("");
    try {
      const logoUrl = await uploadTenantLogo(file);
      await updateTenantIdentity(tenantId, { logo_url: logoUrl });
      setForm((current) => current ? { ...current, logo_url: logoUrl } : current);
      setData((current) => current ? { ...current, logo_url: logoUrl } : current);
      await refreshDashboard?.(); setNotice("Logo tenant berhasil diperbarui."); return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Logo gagal diunggah."); return false;
    } finally { setUploading(false); }
  }, [tenantId, refreshDashboard]);

  const reset = useCallback(() => { setForm(data); setError(""); setNotice(""); }, [data]);
  return { data, form, loading, saving, uploading, error, notice, reload, setField, save, uploadLogo, reset };
}
