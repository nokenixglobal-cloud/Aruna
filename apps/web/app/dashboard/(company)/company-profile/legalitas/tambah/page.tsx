//==========================================================================
// apps\web\app\dashboard\(company)\company-profile\legalitas\tambah\page.tsx
//==========================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "@/lib/axios";
import { FileText, ArrowLeft, Save } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";

/* ================= TYPES ================= */

type LegalitasType = {
  id: string;
  name: string;
};

type FormState = {
  nama: string;
  nomor: string;
  tanggal_terbit: string;
  tanggal_berakhir: string;
  instansi_penerbit: string;
  keterangan: string;
};

/* ================= PAGE ================= */

export default function Page() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File[]>([]);

  const [types, setTypes] = useState<LegalitasType[]>([]);

  const [form, setForm] = useState<FormState>({
    nama: "",
    nomor: "",
    tanggal_terbit: "",
    tanggal_berakhir: "",
    instansi_penerbit: "",
    keterangan: "",
  });

  /* ================= LOAD TYPES ================= */

  useEffect(() => {
    const loadTypes = async () => {
      try {
        const res = await axios.get("/company/legalitas-types");
        const list = res.data?.data || res.data || [];

        setTypes(list);

        if (list.length > 0) {
          setForm((s) => ({ ...s, nama: list[0].name }));
        }
      } catch (err) {
        console.error("Load types error:", err);
      }
    };

    loadTypes();
  }, []);

  /* ================= SUBMIT ================= */

  async function handleSubmit(e: any) {
    e.preventDefault();

    if (!form.nama) {
      alert("Nama legalitas wajib diisi");
      return;
    }

    try {
      setLoading(true);

      let fileUrl = "";

      // ================= UPLOAD =================
      if (file.length > 0) {
        const fd = new FormData();
        fd.append("file", file[0]);

        const res = await axios.post("/upload/company-legalitas", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        fileUrl =
          res.data?.url ??
          res.data?.path ??
          res.data?.filePath ??
          "";
      }

      // ================= SAVE =================
      await axios.post("/company/legalitas", {
        nama: form.nama,
        nomor: form.nomor,
        tanggal_terbit: form.tanggal_terbit || null,
        tanggal_berakhir: form.tanggal_berakhir || null,
        instansi_penerbit: form.instansi_penerbit,
        keterangan: form.keterangan,
        file_url: fileUrl || null,
      });

      router.push("/dashboard/company-profile/legalitas");
    } catch (err) {
      console.error("Save legalitas error:", err);
      alert("Gagal menyimpan data");
    } finally {
      setLoading(false);
    }
  }

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Tambah Legalitas"
        subtitle="Input dokumen legal perusahaan"
        icon={<FileText size={24} />}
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

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* ================= FORM ================= */}
        <GlassCard className="p-6">
          <ActionBar
            title="Informasi Dokumen"
            subtitle="Isi data legalitas"
          />

          <div className="grid md:grid-cols-2 gap-4 mt-6">

            <SearchableSelect
              label="Nama Legalitas"
              value={form.nama}
              onChange={(v) =>
                setForm((s) => ({ ...s, nama: String(v) }))
              }
              options={types.map((t) => ({
                label: t.name,
                value: t.name,
              }))}
            />

            <TextInput
              label="Nomor Dokumen"
              value={form.nomor}
              onChange={(v) =>
                setForm((s) => ({ ...s, nomor: String(v) }))
              }
            />

            <DatePicker
              label="Tanggal Terbit"
              value={form.tanggal_terbit}
              onChange={(v: any) =>
                setForm((s) => ({ ...s, tanggal_terbit: v }))
              }
            />

            <DatePicker
              label="Tanggal Berakhir"
              value={form.tanggal_berakhir}
              onChange={(v: any) =>
                setForm((s) => ({ ...s, tanggal_berakhir: v }))
              }
            />

            <TextInput
              label="Instansi Penerbit"
              value={form.instansi_penerbit}
              onChange={(v) =>
                setForm((s) => ({ ...s, instansi_penerbit: String(v) }))
              }
            />

            <TextInput
              label="Keterangan"
              value={form.keterangan}
              onChange={(v) =>
                setForm((s) => ({ ...s, keterangan: String(v) }))
              }
            />

          </div>
        </GlassCard>

        {/* ================= UPLOAD ================= */}
        <GlassCard className="p-6">
          <ActionBar
            title="Dokumen"
            subtitle="Upload file legalitas (PDF / gambar)"
          />

          <div className="mt-6">
            <UploadDocumentField
              label="Upload Dokumen"
              value={file}
              onChange={(files) => setFile(files)}
            />
          </div>
        </GlassCard>

        {/* ================= BUTTON ================= */}
        <div className="flex justify-end">
          <ActionButton
            type="submit"
            icon={Save}
            loading={loading}
            variant="secondary"
          >
            Simpan Legalitas
          </ActionButton>
        </div>

      </form>
    </div>
  );
}