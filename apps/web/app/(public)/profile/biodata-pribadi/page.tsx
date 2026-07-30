//=======================================================
// apps\web\app\(public)\profile\biodata-pribadi\page.tsx
//========================================================

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import QuickAction from "@/components/ui/buttons/QuickAction";
import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";

type ProfileData = {
  full_name?: string;
  email?: string;
  phone?: string;
  avatar_url?: string | null;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  nik?: string;
  npwp?: string;
  alamat_rumah?: string;
  provinsi_id?: string;
  kabupaten_id?: string;
  kecamatan_id?: string;
  desa_id?: string;
};

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState<ProfileData>({
    full_name: "",
    email: "",
    phone: "",
    avatar_url: null,
    tempat_lahir: "",
    tanggal_lahir: "",
    nik: "",
    npwp: "",
    alamat_rumah: "",
    provinsi_id: "",
    kabupaten_id: "",
    kecamatan_id: "",
    desa_id: "",
  });


  const [provinsi, setProvinsi] = useState<any>(null);
  const [kabupaten, setKabupaten] = useState<any>(null);
  const [kecamatan, setKecamatan] = useState<any>(null);
  const [desa, setDesa] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/user/profile", { credentials: "include" });
      const data = await res.json();
      setProfile(data || {});
      setLoading(false);
    })();
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    await fetch("/api/user/profile/biodata", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    setSaving(false);
    setEditing(false);
  };

  if (loading)
    return <EmptyState title="Memuat Profil" description="Menyiapkan data akun..." />;

  const show = (v?: string) => v || "—";

  return (
    <div className="space-y-10">
      <div className="-mt-4 flex items-center justify-between">
        <PageHeader
          title="Biodata Pribadi"
          subtitle="Informasi identitas akun pengguna"
          className="!mb-0"
        />
        <QuickAction
          icon={ArrowLeft}
          label="Kembali"
          onClick={() => router.push("/profile/data-diri")}
        />
      </div>

      {/* ================= SUMMARY GLASS ================= */}
      <GlassCard className="p-8">
        <div className="grid md:grid-cols-3 gap-12 text-sm">

          <div>
            <h4 className="text-base font-semibold text-emerald-500 drop-shadow-[0_0_6px_rgba(16,185,129,0.6)] mb-4">
              Identitas Dasar
            </h4>
            <div className="grid grid-cols-[130px_1fr] gap-y-2">
              <span>Nama</span><span>: {show(profile.full_name)}</span>
              <span>Email</span><span>: {show(profile.email)}</span>
              <span>No HP</span><span>: {show(profile.phone)}</span>
            </div>
          </div>

          <div>
            <h4 className="text-base font-semibold text-emerald-500 drop-shadow-[0_0_6px_rgba(16,185,129,0.6)] mb-4">
              Data Legal
            </h4>
            <div className="grid grid-cols-[130px_1fr] gap-y-2">
              <span>TTL</span>
              <span>: {profile.tempat_lahir ? `${profile.tempat_lahir}, ${profile.tanggal_lahir}` : "—"}</span>
              <span>NIK</span><span>: {show(profile.nik)}</span>
              <span>NPWP</span><span>: {show(profile.npwp)}</span>
            </div>
          </div>

          <div>
            <h4 className="text-base font-semibold text-emerald-500 drop-shadow-[0_0_6px_rgba(16,185,129,0.6)] mb-4">
              Alamat
            </h4>
            <div className="grid grid-cols-[130px_1fr] gap-y-2">
              <span>Alamat</span><span>: {show(profile.alamat_rumah)}</span>
              <span>Prov/Kota</span><span>: {profile.provinsi_id && profile.kabupaten_id ? "Terisi" : "—"}</span>
              <span>Kec/Desa</span><span>: {profile.kecamatan_id && profile.desa_id ? "Terisi" : "—"}</span>
            </div>
          </div>

        </div>

        {!editing && (
          <div className="pt-8 text-right">
            <ActionButton variant="primary" onClick={() => setEditing(true)}>
              Lengkapi / Edit Biodata
            </ActionButton>
          </div>
        )}
      </GlassCard>

      {/* ================= FORM ================= */}
      {editing && (
        <GlassCard className="p-8">
          <FormSection title="Lengkapi Biodata">
            <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">

              <TextInput
                label="Tempat Lahir"
                value={profile.tempat_lahir}
                onChange={(value) =>
                  setProfile((prev) => ({
                    ...prev,
                    tempat_lahir: String(value), // 🔥 pastikan string
                  }))
                }
              />

              <DatePicker 
                label="Tanggal Lahir" 
                value={profile.tanggal_lahir || ""} 
                onChange={(d)=>
                  setProfile(p=>({
                    ...p,
                    tanggal_lahir:d}))}
              />

              <TextInput
                label="No. NIK"
                value={profile.nik}
                onChange={(value) =>
                  setProfile((prev) => ({
                    ...prev,
                    nik: String(value),
                  }))
                }
              />

              <TextInput
                label="NPWP"
                value={profile.npwp}
                onChange={(value) =>
                  setProfile((prev) => ({
                    ...prev,
                    npwp: String(value),
                  }))
                }
              />

              <TextInput
                label="Alamat Rumah"
                value={profile.alamat_rumah}
                onChange={(value) =>
                  setProfile((prev) => ({
                    ...prev,
                    alamat_rumah: String(value),
                  }))
                }
              />

              <AutoCompleteInput label="Provinsi" fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/provinsi`} value={provinsi?.id || ""} displayValue={provinsi?.name || ""} valueKey="id" labelKey="name" onChange={(v,item)=>setProvinsi(item)}/>
              <AutoCompleteInput label="Kab/Kota" disabled={!provinsi} fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kabupaten?provinsi_id=${provinsi?.id}`} value={kabupaten?.id || ""} displayValue={kabupaten?.name || ""} valueKey="id" labelKey="name" onChange={(v,item)=>setKabupaten(item)}/>
              <AutoCompleteInput label="Kecamatan" disabled={!kabupaten} fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kecamatan?kabupaten_id=${kabupaten?.id}`} value={kecamatan?.id || ""} displayValue={kecamatan?.name || ""} valueKey="id" labelKey="name" onChange={(v,item)=>setKecamatan(item)}/>
              <AutoCompleteInput label="Desa" disabled={!kecamatan} fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/desa?kecamatan_id=${kecamatan?.id}`} value={desa?.id || ""} displayValue={desa?.name || ""} valueKey="id" labelKey="name" onChange={(v,item)=>setDesa(item)}/>
            </div>

            <div className="flex justify-end gap-3 pt-8 border-t mt-8 border-neutral-200 dark:border-neutral-800">
              <ActionButton variant="outline" onClick={() => setEditing(false)}>Tutup Form</ActionButton>
              <ActionButton variant="primary" loading={saving} onClick={saveProfile}>Simpan Biodata</ActionButton>
            </div>
          </FormSection>
        </GlassCard>
      )}

    </div>
  );
}
