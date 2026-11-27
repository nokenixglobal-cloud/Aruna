//=======================================================================================
//
//=======================================================================================
import { useCallback, useEffect, useState } from 'react';
import { getTenantIdentity, getTenantRegions, updateTenantIdentity, uploadTenantLogo } from '../services/tenant-identity.service';
import type { TenantIdentityFormValues, TenantIdentityUpdatePayload, TenantRegion, TenantRegionLevel } from '../types/tenant-identity.types';

export function useTenantIdentity(token: string | null, tenantId: string, accountContact?: { email?: string | null; phone?: string | null }) {
  const [data, setData] = useState<TenantIdentityFormValues | null>(null);
  const [form, setForm] = useState<TenantIdentityFormValues | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [regions, setRegions] = useState<Record<TenantRegionLevel, TenantRegion[]>>({ provinsi: [], kabupaten: [], kecamatan: [], desa: [] });
  const [loadingRegions, setLoadingRegions] = useState<Record<TenantRegionLevel, boolean>>({ provinsi: false, kabupaten: false, kecamatan: false, desa: false });
  const accountEmail = accountContact?.email?.trim() ?? '';
  const accountPhone = accountContact?.phone?.trim() ?? '';

  const reload = useCallback(async (refresh = false) => {
    if (!token || !tenantId) { setLoading(false); return; }
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const profile = await getTenantIdentity(token, tenantId);
      const profileWithAccountDefaults = {
        ...profile,
        telepon: profile.telepon?.trim() || accountPhone || null,
        email: profile.email?.trim() || accountEmail || null,
      };
      setData(profileWithAccountDefaults);
      setForm(profileWithAccountDefaults);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Data identitas tenant gagal dimuat.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [accountEmail, accountPhone, tenantId, token]);

  useEffect(() => { void reload(); }, [reload]);

  const loadRegions = useCallback(async (level: TenantRegionLevel, parentId?: string | null) => {
    if (level !== 'provinsi' && !parentId) { setRegions((current) => ({ ...current, [level]: [] })); return; }
    setLoadingRegions((current) => ({ ...current, [level]: true }));
    try {
      const options = await getTenantRegions(level, parentId, token);
      setRegions((current) => ({ ...current, [level]: options }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Pilihan wilayah gagal dimuat.');
    } finally {
      setLoadingRegions((current) => ({ ...current, [level]: false }));
    }
  }, [token]);

  useEffect(() => { void loadRegions('provinsi'); }, [loadRegions]);
  useEffect(() => { void loadRegions('kabupaten', form?.provinsi_id); }, [form?.provinsi_id, loadRegions]);
  useEffect(() => { void loadRegions('kecamatan', form?.kabupaten_id); }, [form?.kabupaten_id, loadRegions]);
  useEffect(() => { void loadRegions('desa', form?.kecamatan_id); }, [form?.kecamatan_id, loadRegions]);

  const setField = useCallback(<K extends keyof TenantIdentityFormValues>(key: K, value: TenantIdentityFormValues[K]) => {
    setForm((current) => current ? { ...current, [key]: value } : current);
  }, []);

  const save = useCallback(async () => {
    if (!token || !form) return false;
    const name = form.name.trim();
    if (!name) { setError('Nama toko wajib diisi.'); return false; }
    const optionalText = (value?: string | null) => value?.trim() || null;
    const finiteNumber = (value?: string | number | null) => {
      if (value == null || String(value).trim() === '') return null;
      const number = Number(value);
      return Number.isFinite(number) ? number : null;
    };
    const payload: TenantIdentityUpdatePayload = {
      name,
      bidang_usaha_id: form.sector_uuid || null,
      tagline: optionalText(form.tagline), description: optionalText(form.description), logo_url: optionalText(form.logo_url),
      jam_buka: optionalText(form.jam_buka), jam_tutup: optionalText(form.jam_tutup), telepon: optionalText(form.telepon), email: optionalText(form.email),
      facebook: optionalText(form.facebook), instagram: optionalText(form.instagram), tiktok: optionalText(form.tiktok),
      alamat_detail: optionalText(form.alamat_detail), shipping_postal_code: optionalText(form.shipping_postal_code),
      shipping_latitude: finiteNumber(form.shipping_latitude), shipping_longitude: finiteNumber(form.shipping_longitude),
      provinsi_id: form.provinsi_id || null, kabupaten_id: form.kabupaten_id || null,
      kecamatan_id: form.kecamatan_id || null, desa_id: form.desa_id || null,
    };
    setSaving(true); setError(''); setNotice('');
    try {
      await updateTenantIdentity(token, tenantId, payload);
      const latest = await getTenantIdentity(token, tenantId);
      setData(latest); setForm(latest); setNotice('Profil tenant berhasil disimpan.');
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Perubahan gagal disimpan.');
      return false;
    } finally { setSaving(false); }
  }, [form, tenantId, token]);

  const saveLogo = useCallback(async (asset: { uri: string; name: string; mimeType?: string | null }) => {
    if (!token || !form) return false;
    setUploading(true); setError(''); setNotice('');
    try {
      const logoUrl = await uploadTenantLogo(token, asset);
      await updateTenantIdentity(token, tenantId, { logo_url: logoUrl });
      setForm((current) => current ? { ...current, logo_url: logoUrl } : current);
      setData((current) => current ? { ...current, logo_url: logoUrl } : current);
      setNotice('Logo tenant berhasil diperbarui.');
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Logo gagal diunggah.');
      return false;
    } finally { setUploading(false); }
  }, [form, tenantId, token]);

  const reset = useCallback(() => { setForm(data); setError(''); setNotice(''); }, [data]);
  return { data, form, loading, refreshing, saving, uploading, error, notice, regions, loadingRegions, reload, setField, save, saveLogo, reset };
}
