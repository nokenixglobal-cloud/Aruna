//===============================================================================
// apps\web\app\dashboard\(company)\company-profile\unit-usaha\edit\[id]\page.tsx
//===============================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import UploadField from "@/components/ui/forms/UploadField";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

import { ArrowLeft, BadgePoundSterling } from "lucide-react";

export default function EditUnitUsahaPage() {
  const { id } = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);  

  const [form, setForm] = useState<any>({
    unit_name: "",
    unit_address: "",
    tagline: "",
    email: "",
    telepon: "",

    instagram: "",
    facebook: "",
    tiktok: "",

    unit_logo: "",
    banner: "",

    jam_buka: "",
    jam_tutup: "",
    description: "",

    is_active: true,

    provinsi_id: "",
    provinsi_name: "",
    kabupaten_id: "",
    kabupaten_name: "",
    kecamatan_id: "",
    kecamatan_name: "",
    desa_id: "",
    desa_name: "",
  });

  const setField = (key: string, value: any) => {
    setForm((prev: any) => ({ ...prev, [key]: value }));
  };

  // ================= LOAD DETAIL =================
    const loadDetail = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/company-units/${id}`,
          {
            credentials: "include",
          }
        );

        const json = await res.json();
        const unit = json?.data;

        if (!unit) return;

        const API_BASE =
          (process.env.NEXT_PUBLIC_API_URL || "").replace("/api", "");

        setForm((prev:any) => ({
          ...prev,
          ...unit,
          description: unit.description || "",
          unit_logo: unit.unit_logo || "",
          banner: unit.banner || "",
        }));

        if (unit.bank_accounts?.length) {
          setSelectedAkunKas(unit.bank_accounts);
        }
        if (unit.payment_methods?.length) {
          setSelectedPaymentMethods(unit.payment_methods);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    // ================= AKUN KAS =================
    const [akunKas, setAkunKas] = useState<any[]>([]);
    const [selectedAkunKas, setSelectedAkunKas] = useState<string[]>([]);
    const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
    const [selectedPaymentMethods, setSelectedPaymentMethods] = useState<string[]>([]);    

    const loadAkunKas = async () => {
      try {
        const res = await fetch(`/api/company/accounting/accounts`, {
          credentials: "include",
          cache: "no-store",
        });

        const result = await res.json();
        const list = Array.isArray(result) ? result : result?.data || [];
        setAkunKas(list);

      } catch (err) {
        console.error(err);
      }
    };

    // ================= METHODE PEMBAYARAN =================    
    const loadPaymentMethods = async () => {
      try {
        const res = await fetch(
          "/api/company/accounting/payment-methods",
          {
            credentials: "include",
            cache: "no-store",
          }
        );
        const result = await res.json();
        const list = Array.isArray(result)
          ? result
          : result?.data || [];
        setPaymentMethods(
          list.filter((x:any) => x.is_active)
        );
      } catch (err) {
        console.error(err);
      }
    };

    // ================= INIT =================
    useEffect(() => {
      if (id) {
        loadDetail();
        loadAkunKas();
        loadPaymentMethods();
      }
    }, [id]);

    // ================= SUBMIT =================
  const handleSubmit = async () => {
    try {
      setSaving(true);

      if (logoFile) {
        const up = new FormData();
        up.append("file", logoFile);
        up.append("type", "logo");

        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/company-units/${id}/upload-media`,
          {
            method: "POST",
            credentials: "include",
            body: up,
          }
        );
      }

      if (bannerFile) {
        const up = new FormData();
        up.append("file", bannerFile);
        up.append("type", "banner");

        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/company-units/${id}/upload-media`,
          {
            method: "POST",
            credentials: "include",
            body: up,
          }
        );
      }

      const payload = {
        unit_name: form.unit_name || "",
        unit_address: form.unit_address || "",
        description: form.description || "",
        tagline: form.tagline || "",
        email: form.email || "",
        telepon: form.telepon || "",
        instagram: form.instagram || "",
        facebook: form.facebook || "",
        tiktok: form.tiktok || "",
        jam_buka: form.jam_buka || "",
        jam_tutup: form.jam_tutup || "",
        is_active: form.is_active,

        provinsi_id: form.provinsi_id || "",
        kabupaten_id: form.kabupaten_id || "",
        kecamatan_id: form.kecamatan_id || "",
        desa_id: form.desa_id || "",

        bank_accounts: selectedAkunKas,
        payment_methods: selectedPaymentMethods,
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/company-units/${id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) throw new Error();

      alert("Berhasil disimpan");
      router.push("/dashboard/company-profile/unit-usaha");

    } catch {
      alert("Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full px-4 pb-28 space-y-8">

      <PageHeader
        title="Edit Unit Usaha"
        subtitle="Lengkapi & sempurnakan profil unit bisnis"
        icon={<BadgePoundSterling size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {loading ? (
        <div className="text-center py-10 animate-pulse">
          Memuat data...
        </div>
      ) : (

        <div className="grid md:grid-cols-2 gap-6 items-start">

          {/* LEFT */}
          <div className="space-y-6">

            <GlassCard>
              <SectionTitle title="Informasi Utama" />
              <div className="space-y-4">
                <TextInput label="Nama Unit" value={form.unit_name} onChange={(v:any)=>setField("unit_name", v)} />
                <TextInput label="Tagline" value={form.tagline} onChange={(v:any)=>setField("tagline", v)} />
                <TextInput label="Email" value={form.email} onChange={(v:any)=>setField("email", v)} />
                <TextInput label="Telepon" value={form.telepon} onChange={(v:any)=>setField("telepon", v)} />

                <div className="grid grid-cols-2 gap-3">
                  <TextInput type="time" label="Jam Buka" value={form.jam_buka} onChange={(v:any)=>setField("jam_buka", v)} />
                  <TextInput type="time" label="Jam Tutup" value={form.jam_tutup} onChange={(v:any)=>setField("jam_tutup", v)} />
                </div>
                  <TextAreaInput
                    label="Deskripsi"
                    value={form.description || ""}
                    onChange={(v:any)=>setField("description", v)}
                  />              
              </div>
            </GlassCard>

            <GlassCard>
              <SectionTitle title="Media & Branding" />
                <UploadField
                  label="Logo Unit"
                  previewUrls={form.unit_logo ? [form.unit_logo] : []}
                  onChange={(files: File[]) => {
                    const f = files?.[0];
                    if (!f) return;
                    setLogoFile(f);
                    setField("unit_logo", URL.createObjectURL(f));
                  }}
                />

                <UploadField
                  label="Banner"
                  layout="banner"
                  previewUrls={form.banner ? [form.banner] : []}
                  onChange={(files: File[]) => {
                    const f = files?.[0];
                    if (!f) return;

                    setBannerFile(f);
                    setField("banner", URL.createObjectURL(f));
                  }}
                />
            </GlassCard>

          </div>

          {/* RIGHT */}
          <div className="space-y-6">

            <GlassCard>
              <SectionTitle title="Alamat & Wilayah" />

              <TextAreaInput
                label="Alamat"
                value={form.unit_address}
                onChange={(v:any)=>setField("unit_address", v)}
              />

              <div className="space-y-4 mt-4">
                <AutoCompleteInput
                  label="Provinsi"
                  fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/provinsi`}
                  value={form.provinsi_id}
                  displayValue={form.provinsi_name}
                  valueKey="id"
                  labelKey="name"
                  onChange={(v,item)=>setForm((prev:any)=>({
                    ...prev,
                    provinsi_id:v,
                    provinsi_name:item?.name,
                    kabupaten_id:"",
                    kabupaten_name:"",
                    kecamatan_id:"",
                    kecamatan_name:"",
                    desa_id:"",
                    desa_name:"",
                  }))}
                />

                <AutoCompleteInput
                  label="Kabupaten"
                  fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kabupaten?provinsi_id=${form.provinsi_id||""}`}
                  value={form.kabupaten_id}
                  displayValue={form.kabupaten_name}
                  valueKey="id"
                  labelKey="name"
                  onChange={(v,item)=>setForm((prev:any)=>({
                    ...prev,
                    kabupaten_id:v,
                    kabupaten_name:item?.name,
                    kecamatan_id:"",
                    kecamatan_name:"",
                    desa_id:"",
                    desa_name:"",
                  }))}
                                  />

                <AutoCompleteInput
                  label="Kecamatan"
                  fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kecamatan?kabupaten_id=${form.kabupaten_id||""}`}
                  value={form.kecamatan_id}
                  displayValue={form.kecamatan_name}
                  valueKey="id"
                  labelKey="name"
                  onChange={(v,item)=>setForm((prev:any)=>({
                    ...prev,
                    kecamatan_id:v,
                    kecamatan_name:item?.name,
                    desa_id:"",
                    desa_name:"",
                  }))}
                />

                <AutoCompleteInput
                  label="Desa"
                  fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/desa?kecamatan_id=${form.kecamatan_id||""}`}
                  value={form.desa_id}
                  displayValue={form.desa_name}
                  valueKey="id"
                  labelKey="name"
                  onChange={(v,item)=>setForm((prev:any)=>({
                    ...prev,
                    desa_id:v,
                    desa_name:item?.name,
                  }))}
                                  />
              </div>
            </GlassCard>

            <GlassCard>
              <SectionTitle title="Bisnis & Keuangan" />
              <div className="space-y-3">
                <TextInput label="Instagram" value={form.instagram} onChange={(v:any)=>setField("instagram", v)} />
                <TextInput label="Facebook" value={form.facebook} onChange={(v:any)=>setField("facebook", v)} />
                <TextInput label="Tiktok" value={form.tiktok} onChange={(v:any)=>setField("tiktok", v)} />
              </div>
            </GlassCard>

          </div>

        </div>
      )}

      {/* BANK DAN METODE PEMBAYARAN */}
      <GlassCard>
        <SectionTitle title="Pengaturan Rekening & Metode Pembayaran" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-5">
          
          {/* KIRI - REKENING / AKUN KAS */}
          <GlassCard className="p-5 h-full">
            <SectionTitle title="Pilih Rekening / Akun Kas" />

            <div className="space-y-3 mt-4 max-h-[420px] overflow-y-auto pr-1">
              {akunKas.length > 0 ? (
                akunKas.map((item) => (
                  <CheckboxFilterItem
                    key={item.id}
                    label={`${item.accountName} - ${item.accountHolderName}`}
                    checked={selectedAkunKas.includes(item.id)}
                    onChange={(checked: boolean) => {
                      if (checked) {
                        setSelectedAkunKas((prev) => [...prev, item.id]);
                      } else {
                        setSelectedAkunKas((prev) =>
                          prev.filter((id) => id !== item.id)
                        );
                      }
                    }}
                  />
                ))
              ) : (
                <div className="text-sm text-white/60 italic">
                  Belum ada rekening / akun kas tersedia.
                </div>
              )}
            </div>
          </GlassCard>

          {/* KANAN - METODE PEMBAYARAN */}
          <GlassCard className="p-5 h-full">
            <SectionTitle title="Metode Pembayaran" />

            <div className="space-y-3 mt-4 max-h-[420px] overflow-y-auto pr-1">
              {paymentMethods.length > 0 ? (
                paymentMethods.map((item) => (
                  <CheckboxFilterItem
                    key={item.id}
                    label={item.name}
                    checked={selectedPaymentMethods.includes(item.id)}
                    onChange={(checked: boolean) => {
                      if (checked) {
                        setSelectedPaymentMethods((prev) => [
                          ...prev,
                          item.id,
                        ]);
                      } else {
                        setSelectedPaymentMethods((prev) =>
                          prev.filter((id) => id !== item.id)
                        );
                      }
                    }}
                  />
                ))
              ) : (
                <div className="text-sm text-white/60 italic">
                  Belum ada metode pembayaran tersedia.
                </div>
              )}
            </div>
          </GlassCard>
        </div>

        {/* TOMBOL */}
        <div className="flex justify-end gap-3 pt-6 border-t border-white/10 mt-6">
          <ActionButton
            variant="secondary"
            onClick={() => router.back()}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}