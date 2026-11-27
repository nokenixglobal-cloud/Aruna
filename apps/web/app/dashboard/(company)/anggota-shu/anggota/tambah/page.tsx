//===========================================================
// apps\web\app\dashboard\anggota-shu\anggota\tambah\page.tsx
//===========================================================

"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Users,
  Plus,
  ArrowLeft,
} from "lucide-react";
import dayjs from "dayjs";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionBar from "@/components/ui/common/ActionBar";
import GlassCard from "@/components/ui/cards/GlassCard";

import DatePicker from "@/components/ui/forms/DatePicker";
import UploadField from "@/components/ui/forms/UploadField";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import ActionButton from "@/components/ui/buttons/ActionButton"; 
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput"; 
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

export default function Page() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [dokumenUrls, setDokumenUrls] = useState<string[]>([]);
  const [dokumenFiles, setDokumenFiles] = useState<File[]>([]);

  const [jenisKelamin, setJenisKelamin] = useState("");
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);

  const [form, setForm] = useState<any>({
    nomor_anggota: "",
    nama: "",
    nik: "",
    tempat_lahir: "",
    tanggal_lahir: "",
    jenis_kelamin: "",

    email: "",
    phone: "",
    address: "",

    provinsi_id: "",
    provinsi_name: "",
    kabupaten_id: "",
    kabupaten_name: "",
    kecamatan_id: "",
    kecamatan_name: "",
    desa_id: "",
    desa_name: "",

    jenis_keanggotaan: "biasa",
    hak_shu: true,
    status: "aktif",

    foto: "",
    dokumen_formulir: "",
    catatan_admin: "",
  });


  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        nomor_anggota: form.nomor_anggota,
        nama: form.nama,
        nik: form.nik,
        tempat_lahir: form.tempat_lahir,
        tanggal_lahir: form.tanggal_lahir || undefined,
        jenis_kelamin: form.jenis_kelamin,
              
        no_hp: form.phone,
        email: form.email,
        alamat: form.address,

        provinsi_id: form.provinsi_id,
        kabupaten_id: form.kabupaten_id,
        kecamatan_id: form.kecamatan_id,
        desa_id: form.desa_id,

        jenis_keanggotaan: form.jenis_keanggotaan,

        foto: form.foto,
        dokumen_formulir: dokumenUrls,
        catatan_admin: form.catatan_admin,
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const text = await res.text();
      if (!res.ok) {
        throw new Error(text);
      }

      router.push("/dashboard/anggota-shu/anggota");
    } catch (err) {
      console.error("Gagal simpan anggota:", err);
    } finally {
      setLoading(false);
    }
  }
    const isFormValid =
      !!(
        form.nomor_anggota &&
        form.nama &&
        form.jenis_kelamin &&
        form.tanggal_lahir 
      );

useEffect(() => {
  async function fetchNomor() {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota/next-nomor`,
        { credentials: "include" }
      );
      const json = await res.json();
      if (json?.nomor) {
        setForm((f:any) => ({ ...f, nomor_anggota: json.nomor }));
      }
    } catch {}
  }
  fetchNomor();
}, []);

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Anggota Koperasi"
        subtitle="Manajemen anggota, simpanan, dan SHU"
        icon={<Users size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="outline"
            className="w-40 justify-center"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      <form
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
        className="space-y-6"
      >

      <GlassCard className="p-6 overflow-visible relative z-0">
        <div className="grid md:grid-cols-2 gap-10">

          {/* ================= KIRI ================= */}
          <div>
              <div className="flex items-start justify-between gap-6">
                <ActionBar
                  title="Identitas Anggota"
                  subtitle="Data utama anggota koperasi"
                />

                <div className="w-28 shrink-0 relative flex items-center justify-center z-10">
                  <UploadField
                    label="Foto Anggota"
                    previewUrls={fotoPreview ? [fotoPreview] : []}
                    onChange={async (files: any) => {
                      const file = files?.[0];
                      if (!file) return;

                      // 🔥 preview selalu dari blob lokal
                      const preview = URL.createObjectURL(file);
                      setFotoPreview(preview);

                      const formData = new FormData();
                      formData.append("file", file);
                      formData.append("anggota_id", form.nomor_anggota || "new");

                      const res = await fetch(
                        `${process.env.NEXT_PUBLIC_API_URL}/upload/anggota/file`,
                        {
                          method: "POST",
                          credentials: "include",
                          body: formData,
                        }
                      );

                      const json = await res.json();
                      if (!json.url) return;

                      const STATIC_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace("/api", "");
                      const fullUrl = json.url.startsWith("http")
                        ? json.url
                        : `${STATIC_BASE}${json.url}`;

                      // 🔥 hanya simpan 1 field foto untuk backend
                      setForm((prev: any) => ({ ...prev, foto: fullUrl }));
                    }}
                  />

                  <span className="absolute text-[10px] font-semibold text-gray-500 pointer-events-none z-0">
                    Foto Anggota
                  </span>

                </div>
              </div>
            <div className="grid grid-cols-1 gap-4 mt-4">
              <TextInput
                label="No. Registrasi"
                value={form.nomor_anggota}
                readOnly
              />

              <TextInput
                label="Nama Lengkap"
                value={form.nama}
                onChange={(v)=> setForm({...form, nama: v})}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextInput
                  label="Tempat Lahir"
                  value={form.tempat_lahir}
                  onChange={(v)=> setForm({...form, tempat_lahir: v})}
                />

                <div className="relative z-[9999]">
                  <DatePicker
                    label="Tanggal Lahir"
                    value={form.tanggal_lahir}
                    onChange={(val: any) => {
                      if (!val) return;
                      setForm({
                        ...form,
                        tanggal_lahir: dayjs(val).format("YYYY-MM-DD"),
                      });
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="NIK"
                value={form.nik}
                onChange={(v)=> setForm({...form, nik: v})}
              />

                <div className="relative z-[9999]">
              <SearchableSelect
                label="Jenis Kelamin"
                value={form.jenis_kelamin}
                onChange={(v) =>
                  setForm({ ...form, jenis_kelamin: v })
                }
                options={[
                  { label: "Laki-laki", value: "L" },
                  { label: "Perempuan", value: "P" },
                ]}
              />

                </div>
              </div>    
              <TextAreaInput
                label="Catatan Administratif"
                rows={2}
                value={form.catatan_admin}
                onChange={(v) => setForm({ ...form, catatan_admin: v })}
              />
            </div>
          </div>

          {/* ================= KANAN ================= */}
          <div>
            <ActionBar title="Alamat Domisili & Kontak" subtitle="Data alamat dan kontak anggota koperasi" />

            <div className="space-y-4 mt-4">

              {/* 🔥 KHUSUS JEJER */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextInput
                  label="No. Telp / WA"
                  value={form.phone}
                  onChange={(v)=> setForm({...form, phone: v})}
                />

                <TextInput
                  label="Email"
                  value={form.email}
                  onChange={(v)=> setForm({...form, email: v})}
                />
              </div>

                <TextInput
                  label="Alamat Singkat (Jalan)"
                  value={form.address}
                  onChange={(v)=> setForm({...form, address: v})}
                />
              <AutoCompleteInput
                label="Provinsi"
                fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/provinsi`}
                value={form.provinsi_id ?? null}
                displayValue={form.provinsi_name || ""}
                valueKey="id"
                labelKey="name"
                onChange={(v, item) =>
                  setForm({ ...form, provinsi_id: v, provinsi_name: item?.name })
                }
              />

              <AutoCompleteInput
                label="Kabupaten / Kota"
                fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kabupaten?provinsi_id=${form.provinsi_id ?? ""}`}
                value={form.kabupaten_id ?? null}
                displayValue={form.kabupaten_name || ""}
                valueKey="id"
                labelKey="name"
                onChange={(v, item) =>
                  setForm({ ...form, kabupaten_id: v, kabupaten_name: item?.name })
                }
              />

              <AutoCompleteInput
                label="Kecamatan"
                fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kecamatan?kabupaten_id=${form.kabupaten_id ?? ""}`}
                value={form.kecamatan_id ?? null}
                displayValue={form.kecamatan_name || ""}
                valueKey="id"
                labelKey="name"
                onChange={(v, item) =>
                  setForm({ ...form, kecamatan_id: v, kecamatan_name: item?.name })
                }
              />

              <AutoCompleteInput
                label="Desa / Kelurahan"
                fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/desa?kecamatan_id=${form.kecamatan_id ?? ""}`}
                value={form.desa_id ?? null}
                displayValue={form.desa_name || ""}
                valueKey="id"
                labelKey="name"
                onChange={(v, item) =>
                  setForm({ ...form, desa_id: v, desa_name: item?.name })
                }
              />
            </div>
          </div>
        </div>
      </GlassCard>
      <GlassCard className="p-5 overflow-visible relative z-0 space-y-4">
        <UploadDocumentField
          label="Dokumen Pendukung Anggota"
          value={dokumenFiles}
          onChange={async (files: File[]) => {
            setDokumenFiles(files);

            const uploadedUrls: string[] = [];
            const STATIC_BASE = process.env.NEXT_PUBLIC_API_URL!.replace("/api", "");

            for (const file of files) {
              try {
                const formData = new FormData();
                formData.append("file", file);

                const res = await fetch(
                  `${process.env.NEXT_PUBLIC_API_URL}/upload/anggota/file`,
                  {
                    method: "POST",
                    credentials: "include",
                    body: formData,
                  }
                );

                if (!res.ok) {
                  console.error("Upload gagal:", res.status);
                  continue;
                }

                const json = await res.json();

                if (json.url) {
                  const fullUrl = json.url.startsWith("http")
                    ? json.url
                    : `${STATIC_BASE}${json.url.startsWith("/") ? "" : "/"}${json.url}`;

                  uploadedUrls.push(fullUrl);
                }
              } catch (err) {
                console.error("Error upload file:", err);
              }
            }

            setDokumenUrls(uploadedUrls);
          }}
        />
        <div className="flex justify-end pt-2">
          <ActionButton
            type="submit"
            variant="secondary"
            icon={Plus}
            loading={loading}
            disabled={!isFormValid}
          >
            Ajukan Permohonan
          </ActionButton>
        </div>
      </GlassCard>
    </form>
    </div>    
  );
}
