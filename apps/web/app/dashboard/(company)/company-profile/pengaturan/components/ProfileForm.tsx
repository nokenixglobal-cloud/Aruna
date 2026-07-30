//======================================================================================
// apps\web\app\dashboard\(company)\company-profile\pengaturan\components\ProfileForm.tsx
//======================================================================================

"use client";

import { useEffect, useState } from "react";
import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import UploadField from "@/components/ui/forms/UploadField";
import ActionButton from "@/components/ui/buttons/ActionButton";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

interface ProfileFormProps {
  company?: any;
  bidangList?: any[];
  activeBidang?: string[];
}

export default function ProfileForm({
  
  company,
  bidangList = [],
  activeBidang = [],
}: ProfileFormProps) {

  const [selectedBidang, setSelectedBidang] = useState<string[]>([]);  
  const [form, setForm] = useState<any>({
    company_type_kode: "",
    company_name: "",
    tagline: "",
    email: "",
    phone: "",
    address: "",

    // 🔥 WILAYAH (WAJIB ADA ID + NAME)
    provinsi_id: "",
    provinsi_name: "",
    kabupaten_id: "",
    kabupaten_name: "",
    kecamatan_id: "",
    kecamatan_name: "",
    desa_id: "",
    desa_name: "",

    logo: "",
  });

  useEffect(() => {
    if (company) {
      const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace("/api", "");

      setForm({
        company_type_kode: company.company_type_kode || "",
        company_name: company.company_name || "",
        tagline: company.tagline || "",
        email: company.company_email || company.email || "",
        phone: company.no_telp || company.telepon || "",
        address: company.company_address || company.alamat_detail || "",

        provinsi_id: company.provinsi_id || "",
        provinsi_name: company.provinsi_name || "",
        kabupaten_id: company.kabupaten_id || "",
        kabupaten_name: company.kabupaten_name || "",
        kecamatan_id: company.kecamatan_id || "",
        kecamatan_name: company.kecamatan_name || "",
        desa_id: company.desa_id || "",
        desa_name: company.desa_name || "",

        logo: company.company_logo
          ? `${API_BASE}/uploads/company-logo/${company.company_logo}`
          : "",
      });
    }
  }, [company]);

  useEffect(() => {
    setSelectedBidang(activeBidang);
  }, [activeBidang]);

  const toggleBidang = (id: string) => {
    setSelectedBidang((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  return (
    <div className="space-y-8">

      {/* ================= IDENTITAS ================= */}
      <FormSection title="Identitas Utama">

        <UploadField
          label="Logo Perusahaan"
          previewUrls={form.logo ? [form.logo] : []}
          onChange={async (files: File[]) => {
            const file = files?.[0];
            if (!file) return;

            // 🔥 preview langsung dari file lokal
            const localPreview = URL.createObjectURL(file);
            setForm((prev: any) => ({ ...prev, logo: localPreview }));

            if (!company?.id) return;

            const formData = new FormData();
            formData.append("company_uuid", company.id);
            formData.append("file", file);

            const res = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/upload/company/${company.id}`,
              {
                method: "POST",
                credentials: "include",
                body: formData,
              }
            );

            const json = await res.json();
            let url = json.url || json.data?.url;
            if (!url) return;

            const API_BASE = process.env.NEXT_PUBLIC_API_URL!;
            const STATIC_BASE = API_BASE.replace("/api", "");

            if (!url.startsWith("http")) {
              url = `${STATIC_BASE}${url.startsWith("/") ? "" : "/"}${url}`;
            }

            // 🔥 ganti preview ke URL server + cache bust
            setForm((prev: any) => ({ ...prev, logo: `${url}?v=${Date.now()}` }));
          }}
        />

        <TextInput
          label="Bentuk Perusahaan"
          value={form.company_type_kode}
          onChange={(v) => setForm({ ...form, company_type_kode: v })}
        />

        <TextInput
          label="Nama Perusahaan"
          value={form.company_name}
          onChange={(v) => setForm({ ...form, company_name: v })}
        />

        <TextInput
          label="Tagline"
          value={form.tagline}
          onChange={(v) => setForm({ ...form, tagline: v })}
        />

        <TextInput
          label="Email Perusahaan"
          value={form.email}
          onChange={(v) => setForm({ ...form, email: v })}
        />

        <TextInput
          label="Nomor Telepon"
          value={form.phone}
          onChange={(v) => setForm({ ...form, phone: v })}
        />

      </FormSection>


      {/* ================= ALAMAT ================= */}
    <div className="grid md:grid-cols-1 gap-6">

      <AutoCompleteInput
        label="Provinsi"
        fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/provinsi`}
        value={form.provinsi_id ?? null}
        displayValue={form.provinsi_name || ""}
        valueKey="id"
        labelKey="name"
        onChange={(v, item) => {
          setForm({ ...form, provinsi_id: v, provinsi_name: item?.name });
        }}
      />

      <AutoCompleteInput
        label="Kabupaten / Kota"
        fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kabupaten?provinsi_id=${form.provinsi_id ?? ""}`}
        value={form.kabupaten_id ?? null}
        displayValue={form.kabupaten_name || ""}
        valueKey="id"
        labelKey="name"
        onChange={(v, item) => {
          setForm({ ...form, kabupaten_id: v, kabupaten_name: item?.name });
        }}
      />

      <AutoCompleteInput
        label="Kecamatan"
        fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kecamatan?kabupaten_id=${form.kabupaten_id ?? ""}`}
        value={form.kecamatan_id ?? null}
        displayValue={form.kecamatan_name || ""}
        valueKey="id"
        labelKey="name"
        onChange={(v, item) => {
          setForm({ ...form, kecamatan_id: v, kecamatan_name: item?.name });
        }}
      />

      <AutoCompleteInput
        label="Desa / Kelurahan"
        fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/desa?kecamatan_id=${form.kecamatan_id ?? ""}`}
        value={form.desa_id ?? null}
        displayValue={form.desa_name || ""}
        valueKey="id"
        labelKey="name"
        onChange={(v, item) => {
          setForm({ ...form, desa_id: v, desa_name: item?.name });
        }}
      />

    </div>

      <TextAreaInput
        label="Alamat Detail"
        value={form.address}
        onChange={(v) => setForm({ ...form, address: v })}
      />

      {/* ================= UNIT USAHA ================= */}

      <FormSection title="Unit Usaha Perusahaan">

        {company?.units?.length ? (
          <div className="space-y-3">
            {company.units.map((u: any) => {
              const isActive = u.is_active ?? true;

              return (
                <CheckboxFilterItem
                  key={u.unit_uuid}
                  label={`${u.unit_name} • ${u.unit_address || "-"}`}
                  checked={isActive}
                  onChange={(checked) => {
                    setForm((prev: any) => ({
                      ...prev,
                      units: {
                        ...prev.units,
                        [u.unit_uuid]: checked,
                      },
                    }));
                  }}
                />
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-500">Belum ada unit usaha.</p>
        )}

      </FormSection>


      {/* ================= SAVE ================= */}
      <ActionButton
        label="Simpan Perubahan"
        onClick={async () => {
          if (!company?.id) return;

          // 🔥 BUAT PAYLOAD DI LUAR FETCH
          const payload: any = {
            company_name: form.company_name,
            tagline: form.tagline,
            company_type_kode: form.company_type_kode,
            company_email: form.email,
            no_telp: form.phone,
            company_address: form.address,
          };

          if (form.provinsi_id) payload.provinsi_id = form.provinsi_id;
          if (form.kabupaten_id) payload.kabupaten_id = form.kabupaten_id;
          if (form.kecamatan_id) payload.kecamatan_id = form.kecamatan_id;
          if (form.desa_id) payload.desa_id = form.desa_id;

          await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/core/company/${company.id}`,
            {
              method: "PUT",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload), // 🔥 baru di sini dipakai
            }
          );
        }}
      />
    </div>
  );
}
