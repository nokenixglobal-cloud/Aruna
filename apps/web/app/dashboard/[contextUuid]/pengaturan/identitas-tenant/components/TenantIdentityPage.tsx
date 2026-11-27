//========================================================================================
// apps\web\app\dashboard\[contextUuid]\pengaturan\identitas-tenant\components\TenantIdentityPage.tsx
//========================================================================================

"use client";
import { useEffect, useRef, useState } from "react";
import { Building2, Clock3, ImagePlus, LoaderCircle, Mail, MapPin, Phone, Store } from "lucide-react";
import { useParams } from "next/navigation";
import { useDashboard } from "@/app/dashboard/_core";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import GlassCard from "@/components/ui/cards/GlassCard";
import TenantIdentityForm from "./TenantIdentityForm";
import TenantIdentityStickyActions from "./TenantIdentityStickyActions";
import { useTenantIdentity } from "../hooks/useTenantIdentity";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const API_BASE = API.replace(/\/api\/?$/, "");

export default function TenantIdentityPage() {
  const params = useParams<{ contextUuid: string }>();
  const { user, tenant, refreshDashboard } = useDashboard();
  const tenantId = tenant?.id || user?.tenant_id || params?.contextUuid;
  const [editing, setEditing] = useState(false);
  const [localLogoPreview, setLocalLogoPreview] = useState<string | null>(null);
  const [logoPickerError, setLogoPickerError] = useState("");
  const logoInputRef = useRef<HTMLInputElement>(null);
  const { data, form, loading, saving, uploading, error, notice, reload, setField, save, uploadLogo, reset } = useTenantIdentity(tenantId, refreshDashboard, { email: user?.email, phone: user?.no_hp || user?.phone });
  useEffect(() => () => { if (localLogoPreview) URL.revokeObjectURL(localLogoPreview); }, [localLogoPreview]);

  if (loading && !data) return <EmptyState title="Memuat identitas tenant..." />;
  if (!form || !data) return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader className="mt-6" title="Identitas Tenant" subtitle="Kelola profil usaha dan alamat pickup." icon={<Store size={24} />} />
      <GlassCard className="p-8 text-center">
        <Building2 className="mx-auto mb-3 text-[var(--brand-primary)]" size={30} />
        <p className="font-semibold">Identitas tenant belum tersedia</p>
        <p className="mt-2 text-sm text-[var(--text-soft)]">{error || "Pastikan akun ini sudah terhubung ke tenant."}</p>
        <button type="button" onClick={() => void reload()} className="mt-4 text-sm font-semibold text-[var(--brand-primary)] hover:underline">Coba lagi</button>
      </GlassCard>
    </div>
  );

  const address = [data.alamat_detail, data.desa_name, data.kecamatan_name, data.kabupaten_name, data.provinsi_name, data.shipping_postal_code].filter(Boolean).join(", ");
  const logoSource = !data.logo_url ? "/company/logo-app.png" : /^https?:\/\//i.test(data.logo_url) ? data.logo_url : data.logo_url.startsWith("/") ? `${API_BASE}${data.logo_url}` : `${API_BASE}/uploads/tenants-logo/${data.logo_url}`;
  const handleLogo = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLogoPickerError("Pilih file gambar untuk logo.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setLogoPickerError("Ukuran logo maksimal 5 MB.");
      return;
    }
    setLogoPickerError("");
    setLocalLogoPreview(URL.createObjectURL(file));
    const uploaded = await uploadLogo(file);
    if (!uploaded) setLocalLogoPreview(null);
    else setLocalLogoPreview(null);
  };
  const handleSave = async () => { if (await save()) setEditing(false); };
  const handleCancel = () => { reset(); setEditing(false); };

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader className="mt-6" title="Identitas Tenant" subtitle="Kelola profil usaha dan alamat pickup untuk pengiriman." icon={<Store size={24} />} />
      {error && <div role="alert" className="rounded-2xl border border-red-300/70 bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-200">{error}</div>}
      {notice && <div role="status" className="rounded-2xl border border-emerald-300/70 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-200">{notice}</div>}
      <GlassCard className="relative overflow-hidden p-0">
        <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[var(--brand-primary)] opacity-[0.08] blur-3xl" />
        <div className="relative grid gap-5 p-5 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-start sm:p-7">
          <div className="mx-auto w-[72px] sm:mx-0 sm:w-[120px]">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              disabled={uploading}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) void handleLogo([file]);
              }}
            />
            <button
              type="button"
              aria-label={uploading ? "Logo sedang diunggah" : "Pilih atau ubah logo toko"}
              title={uploading ? "Logo sedang diunggah" : "Pilih atau ubah logo toko"}
              disabled={uploading}
              onClick={() => logoInputRef.current?.click()}
              className="relative mx-auto flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-1 transition-opacity hover:opacity-80 disabled:cursor-wait disabled:opacity-60 sm:mx-0"
            >
              {localLogoPreview || data.logo_url ? (
                <img
                  src={localLogoPreview || logoSource}
                  alt={`Logo ${data.name || "tenant"}`}
                  className="h-full w-full object-contain"
                  onError={(event) => { event.currentTarget.src = "/company/logo-app.png"; }}
                />
              ) : (
                <ImagePlus size={38} strokeWidth={1.5} className="text-[var(--brand-primary)]" />
              )}
              {uploading && <LoaderCircle aria-hidden="true" size={25} className="absolute animate-spin text-[var(--brand-primary)]" />}
            </button>
            {!!logoPickerError && <p role="alert" className="mt-1 text-xs text-[var(--danger)]">{logoPickerError}</p>}
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{data.name || "Nama tenant"}</h2>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-[var(--text-soft)] sm:justify-start"><Building2 size={14} />{data.sector_name || "Bidang usaha belum diatur"}</p>
            {data.tagline && <p className="mt-1 text-sm text-[var(--text-soft)]">{data.tagline}</p>}
            {address && <p className="mt-3 flex items-center justify-center gap-2 text-sm text-[var(--text-soft)] sm:justify-start"><MapPin size={15} className="shrink-0" />{address}</p>}
            {(data.telepon || data.email) && <p className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[var(--text-soft)] sm:justify-start">{data.telepon && <span className="inline-flex items-center gap-1.5"><Phone size={13} />{data.telepon}</span>}{data.email && <span className="inline-flex items-center gap-1.5"><Mail size={13} />{data.email}</span>}</p>}
            {(data.jam_buka || data.jam_tutup) && <p className="mt-2 flex items-center justify-center gap-2 text-xs text-[var(--text-soft)] sm:justify-start"><Clock3 size={14} />{String(data.jam_buka || "-").slice(0,5)} – {String(data.jam_tutup || "-").slice(0,5)}</p>}
          </div>
        </div>
      </GlassCard>
      {editing && <TenantIdentityForm value={form} onChange={setField} />}
      <TenantIdentityStickyActions editing={editing} saving={saving || uploading} onEdit={() => { setEditing(true); reset(); }} onSave={() => void handleSave()} onCancel={handleCancel} />
    </div>
  );
}
