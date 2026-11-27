//===============================================================================================
//apps\web\app\dashboard\(company)\company-profile\identitas\components\CompanyIdentityDrawer.tsx
//===============================================================================================
"use client";

import { useEffect, useRef, useState } from "react";
import {
  Building2, Facebook, Globe2, ImagePlus, Instagram, Mail, MapPin, Music2,
  Phone, Save, Tag, X,
} from "lucide-react";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import FormSection from "@/components/ui/forms/FormSection";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import type { CompanyIdentity, CompanyIdentityForm, CompanyTypeOption } from "../types/companyIdentity.types";
import { fetchCompanyTypeOptions, updateCompanyIdentity, uploadCompanyIdentityLogo } from "../services/companyIdentity.service";
import { toCompanyIdentityForm, resolveCompanyLogo } from "../utils/companyIdentity.utils";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function CompanyIdentityDrawer({
  open,
  company,
  onClose,
  onSaved,
}: {
  open: boolean;
  company: CompanyIdentity | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [form, setForm] = useState<CompanyIdentityForm>(toCompanyIdentityForm(company ?? {
    id: "", company_name: "", company_type_kode: "",
  }));
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [companyTypes, setCompanyTypes] = useState<CompanyTypeOption[]>([]);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [loadingTypes, setLoadingTypes] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm(toCompanyIdentityForm(company ?? { id: "", company_name: "", company_type_kode: "" }));
    setLogoFile(null);
    setError("");
    setSuccess("");
    let active = true;
    setLoadingTypes(true);
    fetchCompanyTypeOptions()
      .then((options) => { if (active) setCompanyTypes(options); })
      .catch(() => { if (active) setCompanyTypes([]); })
      .finally(() => { if (active) setLoadingTypes(false); });
    return () => { active = false; };
  }, [open, company]);

  useEffect(() => {
    if (!logoFile) {
      setLogoPreview(null);
      return;
    }

    const previewUrl = URL.createObjectURL(logoFile);
    setLogoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [logoFile]);

  const setField = <K extends keyof CompanyIdentityForm>(key: K, value: CompanyIdentityForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    if (!company?.id) {
      setError("Identitas Company tidak ditemukan.");
      return;
    }
    if (form.company_name.trim().length < 2) {
      setError("Nama perusahaan minimal 2 karakter.");
      return;
    }
    if (!form.company_type_kode) {
      setError("Pilih bentuk badan usaha.");
      return;
    }
    if (!form.company_address.trim() || !form.provinsi_id || !form.kabupaten_id) {
      setError("Alamat, provinsi, dan kabupaten/kota wajib dilengkapi.");
      return;
    }
    if (!/^\d{5}$/.test(form.postal_code.trim())) {
      setError("Kode pos wajib diisi dengan tepat 5 angka.");
      return;
    }
    if (form.company_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.company_email.trim())) {
      setError("Format email perusahaan belum benar.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await updateCompanyIdentity(form);
      if (logoFile) await uploadCompanyIdentityLogo(company.id, logoFile);
      await onSaved();
      setSuccess("Identitas perusahaan berhasil disimpan.");
      setLogoFile(null);
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Identitas perusahaan gagal disimpan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Lengkapi Identitas Perusahaan"
      description="Perbarui informasi resmi, kontak, alamat, dan profil publik perusahaan."
      size="lg"
      contentClassName="space-y-6"
      footer={(
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <ActionButton variant="secondary" icon={<X size={16} />} onClick={onClose} disabled={saving}>Batal</ActionButton>
          <ActionButton variant="primary" icon={<Save size={16} />} onClick={save} loading={saving} disabled={saving}>Simpan Identitas</ActionButton>
        </div>
      )}
    >
      {error && <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</div>}
      {success && <div role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-700">{success}</div>}

      <section className="space-y-5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => logoInputRef.current?.click()}
            disabled={saving}
            aria-label={logoFile || company?.company_logo ? "Ganti logo perusahaan" : "Unggah logo perusahaan"}
            title={logoFile || company?.company_logo ? "Ganti logo perusahaan" : "Unggah logo perusahaan"}
            className="group relative flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--brand-primary)] shadow-sm transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {(logoPreview || company?.company_logo) ? (
              <img
                src={logoPreview || resolveCompanyLogo(company?.company_logo ?? "")}
                alt="Logo perusahaan"
                className="h-full w-full object-contain p-2"
              />
            ) : (
              <ImagePlus size={27} strokeWidth={1.8} />
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <ImagePlus size={19} />
            </span>
          </button>
          <input
            ref={logoInputRef}
            type="file"
            hidden
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => {
              const selectedFile = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (!selectedFile) return;
              if (selectedFile.size > 5 * 1024 * 1024) {
                setError("Ukuran logo maksimal 5 MB.");
                return;
              }
              setError("");
              setLogoFile(selectedFile);
            }}
          />
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[var(--fg)]">Identitas utama</h3>
            <p className="mt-1 text-sm text-[var(--text-soft)]">Nama dan bentuk badan usaha menjadi identitas resmi perusahaan.</p>
            <p className="mt-1.5 text-xs font-medium text-[var(--brand-primary)]">Klik logo untuk mengunggah atau mengganti · PNG, JPG, WEBP · maks. 5 MB</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4">
          <SearchableSelect
            label="Bentuk badan usaha"
            placeholder={loadingTypes ? "Memuat pilihan..." : "Pilih bentuk badan usaha"}
            searchPlaceholder="Cari bentuk badan usaha..."
            emptyMessage="Bentuk badan usaha tidak ditemukan."
            icon={<Building2 size={16} />}
            options={companyTypes}
            value={form.company_type_kode}
            onChange={(value) => setField("company_type_kode", value)}
          />
          <TextInput label="Nama perusahaan" value={form.company_name} onChange={(value) => setField("company_name", value)} placeholder="Contoh: PT Aruna Nokenix Global" icon={<Building2 size={16} />} required maxLength={150} />
          <TextInput label="Tagline" value={form.tagline} onChange={(value) => setField("tagline", value)} placeholder="Kalimat singkat tentang perusahaan" icon={<Tag size={16} />} maxLength={150} />
        </div>
      </section>

      <FormSection title="Alamat perusahaan" subtitle="Pilih wilayah bertingkat sesuai alamat resmi perusahaan." icon={MapPin} iconVariant="primary">
        <div className="grid grid-cols-1 gap-4">
          <SearchableSelect label="Provinsi" placeholder="Pilih provinsi" searchPlaceholder="Cari provinsi..." emptyMessage="Provinsi tidak ditemukan." icon={<MapPin size={16} />} fetchUrl={`${API}/wilayah/provinsi`} valueKey="id" labelKey="name" value={form.provinsi_id} onChange={(value) => setForm((current) => ({ ...current, provinsi_id: value, kabupaten_id: "", kecamatan_id: "", desa_id: "" }))} required />
          <SearchableSelect label="Kabupaten/Kota" placeholder={form.provinsi_id ? "Pilih kabupaten/kota" : "Pilih provinsi dahulu"} searchPlaceholder="Cari kabupaten/kota..." emptyMessage="Kabupaten/kota tidak ditemukan." icon={<MapPin size={16} />} disabled={!form.provinsi_id} fetchUrl={form.provinsi_id ? `${API}/wilayah/kabupaten?provinsi_id=${form.provinsi_id}` : undefined} valueKey="id" labelKey="name" value={form.kabupaten_id} onChange={(value) => setForm((current) => ({ ...current, kabupaten_id: value, kecamatan_id: "", desa_id: "" }))} required />
          <SearchableSelect label="Kecamatan" placeholder={form.kabupaten_id ? "Pilih kecamatan" : "Pilih kabupaten/kota dahulu"} searchPlaceholder="Cari kecamatan..." emptyMessage="Kecamatan tidak ditemukan." icon={<MapPin size={16} />} disabled={!form.kabupaten_id} fetchUrl={form.kabupaten_id ? `${API}/wilayah/kecamatan?kabupaten_id=${form.kabupaten_id}` : undefined} valueKey="id" labelKey="name" value={form.kecamatan_id} onChange={(value) => setForm((current) => ({ ...current, kecamatan_id: value, desa_id: "" }))} />
          <SearchableSelect label="Desa/Kelurahan" placeholder={form.kecamatan_id ? "Pilih desa/kelurahan" : "Pilih kecamatan dahulu"} searchPlaceholder="Cari desa/kelurahan..." emptyMessage="Desa/kelurahan tidak ditemukan." icon={<MapPin size={16} />} disabled={!form.kecamatan_id} fetchUrl={form.kecamatan_id ? `${API}/wilayah/desa?kecamatan_id=${form.kecamatan_id}` : undefined} valueKey="id" labelKey="name" value={form.desa_id} onChange={(value) => setField("desa_id", value)} />
          <TextAreaInput label="Alamat detail" value={form.company_address} onChange={(value) => setField("company_address", value)} placeholder="Nama jalan, nomor, gedung, kawasan, atau patokan alamat perusahaan" iconLeft={<MapPin size={16} />} rows={2} required />
          <TextInput label="Kode Pos" type="text" inputMode="numeric" autoComplete="postal-code" value={form.postal_code} onChange={(value) => setField("postal_code", value.replace(/\D/g, "").slice(0, 5))} placeholder="Masukkan 5 digit kode pos" icon={<MapPin size={16} />} maxLength={5} required helperText="Masukkan kode pos 5 digit sesuai alamat perusahaan." />
        </div>
      </FormSection>

      <FormSection title="Kontak dan kanal resmi" subtitle="Gunakan kontak yang dapat dihubungi oleh mitra dan pelanggan." icon={Globe2} iconVariant="primary">
        <div className="grid grid-cols-1 gap-4">
          <TextInput label="Email perusahaan" type="email" value={form.company_email} onChange={(value) => setField("company_email", value)} placeholder="nama@perusahaan.co.id" icon={<Mail size={16} />} maxLength={150} />
          <TextInput label="Nomor telepon" type="tel" value={form.no_telp} onChange={(value) => setField("no_telp", value)} placeholder="Contoh: 021-5550123" icon={<Phone size={16} />} maxLength={50} />
          <TextInput label="Website" type="url" value={form.website} onChange={(value) => setField("website", value)} placeholder="https://www.perusahaan.co.id" icon={<Globe2 size={16} />} maxLength={150} />
          <TextInput label="Instagram" value={form.instagram} onChange={(value) => setField("instagram", value)} placeholder="Nama akun atau tautan Instagram" icon={<Instagram size={16} />} maxLength={150} />
          <TextInput label="Facebook" value={form.facebook} onChange={(value) => setField("facebook", value)} placeholder="Nama akun atau tautan Facebook" icon={<Facebook size={16} />} maxLength={150} />
          <TextInput label="TikTok" value={form.tiktok} onChange={(value) => setField("tiktok", value)} placeholder="Nama akun atau tautan TikTok" icon={<Music2 size={16} />} maxLength={150} />
        </div>
      </FormSection>
    </Drawer>
  );
}
