//===================================================================
// apps\web\app\dashboard\tenatn-settings\identitas-tenant\page.tsx
//===================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, ArrowLeft, Pencil } from "lucide-react";
import { useDashboardData } from "@/app/dashboard/DashboardDataContext";

import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";

import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import UploadField from "@/components/ui/forms/UploadField";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";

/* ================= TYPES ================= */
type TenantProfile = {
  name: string;
  tagline?: string;
  sector_name?: string;
  sector_uuid?: string;

  logo_url?: string | null;
  description?: string;

  jam_buka?: string;
  jam_tutup?: string;

  alamat_detail?: string;
  provinsi_id?: string | null;
  provinsi_name?: string;
  kabupaten_id?: string | null;
  kabupaten_name?: string;
  kecamatan_id?: string | null;
  kecamatan_name?: string;
  desa_id?: string | null;
  desa_name?: string;

  telepon?: string;
  email?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
};

/* ================= PAGE ================= */
export default function TenantIdentityProfilePage() {
  const router = useRouter();
  const { user } = useDashboardData();
  const tenantId = user?.tenant_id;

  const [data, setData] = useState<TenantProfile | null>(null);
  const [form, setForm] = useState<TenantProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  
useEffect(() => {
  if (!form) return;
  setData(form);
}, [form]);

  useEffect(() => {
    if (!tenantId) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/tenant/${tenantId}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(res => res.json())
      .then(json => {
        const d = json.data ?? json;
        setData(d);
        setForm(d);
      });
  }, [tenantId]);

  if (!data) return <EmptyState title="Memuat data identitas..." />;

  const setValue = (k: keyof TenantProfile, v: any) =>
    setForm(p => ({ ...p!, [k]: v }));

  const handleSave = async () => {
    setSaving(true);

    const payload = {
      name: form?.name,
      tagline: form?.tagline,
      description: form?.description,
      logo_url: form?.logo_url,
      jam_buka: form?.jam_buka,
      jam_tutup: form?.jam_tutup,
      telepon: form?.telepon,
      email: form?.email,
      facebook: form?.facebook,
      instagram: form?.instagram,
      tiktok: form?.tiktok,
      alamat_detail: form?.alamat_detail,
      provinsi_id: form?.provinsi_id,
      kabupaten_id: form?.kabupaten_id,
      kecamatan_id: form?.kecamatan_id,
      desa_id: form?.desa_id,
    };

    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tenant/${tenantId}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    // ✅ REFRESH DATA DARI SERVER
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tenant/${tenantId}`, {
      credentials: "include",
      cache: "no-store",
    });
    const json = await res.json();
    const d = json.data ?? json;

    setData(d);
    setForm(d);

    setEditing(false);
    setSaving(false);
  };


  return (
    <div className="space-y-6 pb-24">
      <PageHeader
        title="Identitas Toko / Unit Usaha"
        subtitle="Profil utama usaha"
        icon={<Building2 size={28} />}
        actions={
          <ActionButton
            variant="outline"
            icon={<ArrowLeft size={18} />}
            onClick={() => router.push("/dashboard/settings")}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= CARD 1 DISPLAY ================= */}
      <GlassCard className="p-10 rounded-3xl text-center space-y-4">
        <div className="flex justify-center">
          <UploadField
            label="Logo"
            previewUrls={data.logo_url ? [data.logo_url] : []}
            onChange={async (files: any) => {
              const file = files[0];
              if (!file) return;

              // =====================================================
              // UPLOAD FILE
              // =====================================================
              const formData = new FormData();
              formData.append("file", file);

              const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/upload/tenants-logo`,
                {
                  method: "POST",
                  credentials: "include",
                  body: formData,
                }
              );

              const json = await res.json();
              let url = json.url || json.data?.url;
              if (!url) return;

              // =====================================================
              // NORMALISASI STATIC URL
              // =====================================================
              const API_BASE = process.env.NEXT_PUBLIC_API_URL!;
              const STATIC_BASE = API_BASE.replace("/api", "");

              if (!url.startsWith("http")) {
                url = `${STATIC_BASE}${url.startsWith("/") ? "" : "/"}${url}`;
              }

              // =====================================================
              // SIMPAN KE TENANT
              // =====================================================
              await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tenant/${tenantId}`, {
                method: "PUT",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ logo_url: url }),
              });

              // =====================================================
              // UPDATE UI (INI YANG JADI SUMBER PREVIEW TUNGGAL)
              // =====================================================
              setData(prev => (prev ? { ...prev, logo_url: url } : prev));
            }}
          />

        </div>
        <h2 className="text-xl font-semibold">{data.name}</h2>
        <p className="text-sm text-muted-foreground">{data.sector_name}</p>
        {data.tagline?.trim() && (
          <p className="text-sm font-medium">{data.tagline}</p>
        )}

        {(data.jam_buka || data.jam_tutup) && (
          <p className="text-sm">
            🕒 {String(data.jam_buka).slice(0,5)} s.d {String(data.jam_tutup).slice(0,5)}
          </p>
        )}

        <p className="text-sm text-muted-foreground">
          {data.alamat_detail}
        </p>
        <p className="text-sm text-muted-foreground">
          {data.desa_name} • {data.kecamatan_name} • {data.kabupaten_name} • {data.provinsi_name}
        </p>

        <p className="text-sm text-muted-foreground">
          {data.telepon} • {data.email}
        </p>

        <p className="text-sm text-muted-foreground">
          {data.facebook && `FB: ${data.facebook} `}
          {data.instagram && `• IG: ${data.instagram} `}
          {data.tiktok && `• TT: ${data.tiktok}`}
        </p>

        {!editing && (
          <ActionButton variant="outline" onClick={() => setEditing(true)}>
            <Pencil size={16} className="mr-2" />
            Lengkapi / Edit Identitas
          </ActionButton>
        )}
      </GlassCard>

      {/* ================= CARD 2 FORM ================= */}
      {editing && (
        <GlassCard className="p-10 rounded-3xl space-y-8">
          
          <SectionTitle title="Identitas Usaha" />
          {/* IDENTITAS USAHA */}
          <div className="grid md:grid-cols-4 gap-6">

            {/* ROW 1 */}
            <TextInput
              label="Nama Toko"
              value={form?.name || ""}
              onChange={v => setValue("name", v)}
            />

            <TextInput
              label="Bidang Usaha"
              value={form?.sector_name || ""}
              disabled
            />

            <div className="md:col-start-3 md:col-span-2">
              <TextInput
                label="Tagline"
                value={form?.tagline || ""}
                onChange={v => setValue("tagline", v)}
              />
            </div>

            {/* ROW 2 */}
            <TextInput
              label="Jam Buka"
              type="time"
              value={form?.jam_buka || ""}
              onChange={v => setValue("jam_buka", v)}
            />

            <TextInput
              label="Jam Tutup"
              type="time"
              value={form?.jam_tutup || ""}
              onChange={v => setValue("jam_tutup", v)}
            />

            <TextInput
              label="No. Telp"
              value={form?.telepon || ""}
              onChange={v => setValue("telepon", v)}
            />

            <TextInput
              label="Email"
              value={form?.email || ""}
              onChange={v => setValue("email", v)}
            />

          </div>

          <SectionTitle title="Alamat Usaha" />
          <TextInput label="Alamat Singkat" value={form?.alamat_detail || ""} onChange={v => setValue("alamat_detail", v)} />

          <div className="grid md:grid-cols-4 gap-6">

            {/* PROVINSI */}
            <AutoCompleteInput
              label="Provinsi"
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/provinsi`}
              value={form?.provinsi_id ?? null}
              displayValue={form?.provinsi_name || ""}
              valueKey="id"
              labelKey="name"
              onChange={(v, item) => {
                setValue("provinsi_id", v);
                setValue("provinsi_name", item?.name || "");

                // reset turunan
                setValue("kabupaten_id", null);
                setValue("kabupaten_name", "");
                setValue("kecamatan_id", null);
                setValue("kecamatan_name", "");
                setValue("desa_id", null);
                setValue("desa_name", "");
              }}
            />

            {/* KABUPATEN */}
            <AutoCompleteInput
              label="Kab / Kota"
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kabupaten?provinsi_id=${form?.provinsi_id ?? ""}`}
              value={form?.kabupaten_id ?? null}
              displayValue={form?.kabupaten_name || ""}
              valueKey="id"
              labelKey="name"
              onChange={(v, item) => {
                setValue("kabupaten_id", v);
                setValue("kabupaten_name", item?.name || "");

                setValue("kecamatan_id", null);
                setValue("kecamatan_name", "");
                setValue("desa_id", null);
                setValue("desa_name", "");
              }}
            />

            {/* KECAMATAN */}
            <AutoCompleteInput
              label="Kecamatan"
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kecamatan?kabupaten_id=${form?.kabupaten_id ?? ""}`}
              value={form?.kecamatan_id ?? null}
              displayValue={form?.kecamatan_name || ""}
              valueKey="id"
              labelKey="name"
              onChange={(v, item) => {
                setValue("kecamatan_id", v);
                setValue("kecamatan_name", item?.name || "");

                setValue("desa_id", null);
                setValue("desa_name", "");
              }}
            />

            {/* DESA */}
            <AutoCompleteInput
              label="Desa"
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/desa?kecamatan_id=${form?.kecamatan_id ?? ""}`}
              value={form?.desa_id ?? null}
              displayValue={form?.desa_name || ""}
              valueKey="id"
              labelKey="name"
              onChange={(v, item) => {
                setValue("desa_id", v);
                setValue("desa_name", item?.name || "");
              }}
            />

          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <TextInput label="Facebook" value={form?.facebook || ""} onChange={v => setValue("facebook", v)} />
            <TextInput label="Instagram" value={form?.instagram || ""} onChange={v => setValue("instagram", v)} />
            <TextInput label="TikTok" value={form?.tiktok || ""} onChange={v => setValue("tiktok", v)} />
          </div>

          <TextAreaInput label="Deskripsi Usaha" rows={3} value={form?.description || ""} onChange={v => setValue("description", v)} />

          <div className="flex justify-end gap-3">
            <ActionButton variant="ghost" onClick={() => { setForm(data); setEditing(false); }}>Batal</ActionButton>
            <ActionButton loading={saving} onClick={handleSave}>Simpan</ActionButton>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
