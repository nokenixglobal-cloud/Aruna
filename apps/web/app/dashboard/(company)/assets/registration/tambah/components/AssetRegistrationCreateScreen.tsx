//====================================================================
// apps\web\app\dashboard\(company)\assets\registration\tambah\page.tsx
//====================================================================

"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { Package, ArrowLeft, Save, CheckCircle2, AlertCircle, Building2, KeyRound } from "lucide-react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";

import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import DatePicker from "@/components/ui/forms/DatePicker";
import KeyValueRow from "@/components/ui/common/KeyValueRow";

import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import BaseModal from "@/components/modals/BaseModal";

/* ===================================================== */
/* TYPES */
/* ===================================================== */

type Category = {
  id: string;
  name: string;
};

type AssetOption = {
  id: string;
  name: string;
};

type Manpower = {
  id: string;
  nama: string;
  jabatan_name?: string;
  penempatan_name?: string;
  no_hp?: string;
};

type FormState = {
  kategori_aset: string;
  nama_aset: string;
  tanggal_perolehan: string;

  jumlah: string;
  satuan: string;

  tanggal_mulai_sewa: string;
  tanggal_akhir_sewa: string;

  nilai_perolehan: string;
  masa_manfaat: string;
  nilai_residu: string;

  kondisi_aset: string;
  status_aset: string;

  pic_aset: string;
  location_id: string;

  keterangan: string;
};

/* ===================================================== */
/* HELPERS */
/* ===================================================== */

function parseNumber(value: string | number) {
  if (!value) return 0;
  if (typeof value === "number") return value;

  const normalized = value.replace(/\./g, "").replace(/,/g, ".");
  return Number(normalized) || 0;
}

function formatRupiah(value: string | number) {
  if (value === null || value === undefined || value === "") return "";

  const num =
    typeof value === "number"
      ? value
      : parseInt(value.toString().replace(/\./g, ""), 10);

  return num.toLocaleString("id-ID");
}

/* ===================================================== */
/* PAGE */
/* ===================================================== */

export default function Page() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ title: string; message: string; success: boolean } | null>(null);

  const [isOwned, setIsOwned] = useState(true);
  const [isRental, setIsRental] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [conditions, setConditions] = useState<AssetOption[]>([]);
  const [status, setStatus] = useState<AssetOption[]>([]);
  const [locations, setLocations] = useState<AssetOption[]>([]);
  const [manpower, setManpower] = useState<Manpower[]>([]);

  const [fotoFiles, setFotoFiles] = useState<File[]>([]);
  const [dokumenFiles, setDokumenFiles] = useState<File[]>([]);

  const [form, setForm] = useState<FormState>({
    kategori_aset: "",
    nama_aset: "",
    tanggal_perolehan: "",

    jumlah: "",
    satuan: "",

    tanggal_mulai_sewa: "",
    tanggal_akhir_sewa: "",

    nilai_perolehan: "",
    masa_manfaat: "",
    nilai_residu: "",

    kondisi_aset: "",
    status_aset: "",

    pic_aset: "",
    location_id: "",

    keterangan: "",
  });

/* ===================================================== */
/* LOAD OPTIONS */
/* ===================================================== */

  useEffect(() => {
    async function load() {
      try {
          const [cat, condRes, statRes, locRes, manpowerRes] = await Promise.all([
          axios.get("/assets/asset-categories"),
          axios.get("/assets/asset-conditions"),
          axios.get("/assets/asset-status"),
          axios.get("/assets/asset-locations"),
          axios.get("/company-hrd/manpower"),
        ]);

        setCategories(cat.data?.data || cat.data || []);
        setConditions(condRes.data?.data || condRes.data || []);
        setStatus(statRes.data?.data || statRes.data || []);
        setLocations(locRes.data?.data || locRes.data || []);
        setManpower(manpowerRes.data?.data || manpowerRes.data || []);
      } catch (err) {
        console.error("Load asset options error:", err);
      }
    }

    load();
  }, []);

/* ===================================================== */
/* DEPRESIASI */
/* ===================================================== */

  const depresiasi = useMemo(() => {
    const nilai = parseNumber(form.nilai_perolehan);
    const residu = parseNumber(form.nilai_residu);
    const tahun = Number(form.masa_manfaat);
    if (!nilai || !tahun) return 0;
    const perTahun = (nilai - residu) / tahun;
    return Math.round(perTahun);
  }, [form.nilai_perolehan, form.nilai_residu, form.masa_manfaat]);
  const selectedManpower = useMemo(() => {
    return manpower.find((m) => m.id === form.pic_aset);
  }, [manpower, form.pic_aset]);

/* ===================================================== */
/* MODE SWITCH */
/* ===================================================== */

  function handleOwned() {
    setIsOwned(true);
    setIsRental(false);
  }

  function handleRental() {
    setIsOwned(false);
    setIsRental(true);
  }

/* ===================================================== */
/* SUBMIT */
/* ===================================================== */

async function handleSubmit(e: any) {
  e.preventDefault();

  if (!form.kategori_aset || !form.nama_aset.trim()) {
    setFeedback({
      title: "Lengkapi data aset",
      message: "Kategori dan nama aset wajib diisi sebelum data disimpan.",
      success: false,
    });
    return;
  }

  if (isOwned && !form.tanggal_perolehan) {
    setFeedback({
      title: "Tanggal perolehan belum diisi",
      message: "Isi tanggal perolehan untuk aset milik company.",
      success: false,
    });
    return;
  }

  if (isRental && (!form.tanggal_mulai_sewa || !form.tanggal_akhir_sewa)) {
    setFeedback({
      title: "Periode sewa belum lengkap",
      message: "Isi tanggal mulai dan tanggal akhir sewa.",
      success: false,
    });
    return;
  }

  if (isRental && form.tanggal_mulai_sewa > form.tanggal_akhir_sewa) {
    setFeedback({
      title: "Periode sewa tidak valid",
      message: "Tanggal akhir sewa harus sama dengan atau setelah tanggal mulai sewa.",
      success: false,
    });
    return;
  }

  if (isOwned && form.masa_manfaat && parseNumber(form.nilai_residu) > parseNumber(form.nilai_perolehan)) {
    setFeedback({
      title: "Nilai residu terlalu besar",
      message: "Nilai residu tidak boleh melebihi nilai perolehan aset.",
      success: false,
    });
    return;
  }

  let createdAssetId: string | null = null;
  try {
    setLoading(true);

    let fotoNames: string[] = [];
    let dokumenNames: string[] = [];

    /* ============================== */
    /* UPLOAD FOTO */
    /* ============================== */
    if (fotoFiles.length > 0) {
      for (const file of fotoFiles) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await axios.post("/upload/assets/foto", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (res.data?.path) fotoNames.push(res.data.path);
      }
    }

    /* ============================== */
    /* UPLOAD DOKUMEN */
    /* ============================== */
    if (dokumenFiles.length > 0) {
      for (const file of dokumenFiles) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await axios.post("/upload/assets/document", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (res.data?.path) dokumenNames.push(res.data.path);
      }
    }

    /* ============================== */
    /* PAYLOAD */
    /* ============================== */

    const payload = {
      nama_aset: form.nama_aset,
      kategori_id: form.kategori_aset,
      kondisi_id: form.kondisi_aset || null,
      status_id: form.status_aset || null,
      pic_manpower_id: form.pic_aset || null,

      tanggal_perolehan: isOwned ? form.tanggal_perolehan : null,

      tanggal_mulai_sewa: isRental ? form.tanggal_mulai_sewa : null,
      tanggal_akhir_sewa: isRental ? form.tanggal_akhir_sewa : null,

      jumlah: Number(form.jumlah) || 1,
      satuan: form.satuan || null,

      nilai_perolehan: parseNumber(form.nilai_perolehan),

      masa_manfaat: isRental ? null : Number(form.masa_manfaat) || null,
      nilai_residu: isRental ? 0 : parseNumber(form.nilai_residu),

      location_id: form.location_id || null,
      keterangan: form.keterangan || null,

      tipe_aset: isRental ? "sewa" : "milik",

      foto: fotoNames,
      dokumen: dokumenNames,
    };

    /* ============================== */
    /* SAVE ASSET */
    /* ============================== */

    const res = await axios.post("/assets/company-assets", payload);
    const created = res.data?.data || res.data;
    const assetId = created?.id as string | undefined;
    createdAssetId = assetId ?? null;

    /* ============================== */
    /* ASSIGN PIC */
    /* ============================== */

    if (assetId && form.pic_aset && form.pic_aset !== "") {
      await axios.post("/assets/assets-pic", {
        asset_id: assetId,
        manpower_id: form.pic_aset,
        tanggal_penyerahan: new Date().toISOString(),
        location_id: form.location_id || null,
        keterangan: "PIC utama aset",
      });
    }

    setFeedback({
      title: "Aset berhasil diregistrasi",
      message: `${form.nama_aset} sudah tersimpan pada daftar aset company.`,
      success: true,
    });

  } catch (err) {
    console.error("Save asset error:", err);
    setFeedback(createdAssetId
      ? {
          title: "Aset tersimpan, riwayat PIC belum lengkap",
          message: "Data aset sudah tercatat, tetapi riwayat serah-terima penanggung jawab belum berhasil dibuat. Data PIC masih tercatat pada aset; silakan lengkapi riwayatnya melalui menu PIC Aset.",
          success: true,
        }
      : {
          title: "Registrasi aset gagal",
          message: "Data belum tersimpan. Periksa isian dan koneksi, lalu coba kembali.",
          success: false,
        });
  } finally {
    setLoading(false);
  }
}

/* ===================================================== */
/* UI */
/* ===================================================== */

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Registrasi Aset"
        subtitle="Catat aset milik atau sewa beserta nilai, penempatan, PIC, dan dokumentasinya."
        icon={<Package size={24} />}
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

{/* ===================================================== */
/* CARD : TIPE KEPEMILIKAN */
/* ===================================================== */}

        <GlassCard className="p-6">

          <ActionBar
            title="Tipe Kepemilikan"
            subtitle="Pilih tipe aset"
          />

          <div className="mt-5 space-y-2">
            <SegmentedControl
              value={isOwned ? "milik" : "sewa"}
              ariaLabel="Tipe kepemilikan aset"
              onChange={(value) => value === "milik" ? handleOwned() : handleRental()}
              options={[
                { value: "milik", label: "Aset Milik", icon: <Building2 size={15} /> },
                { value: "sewa", label: "Aset Sewa", icon: <KeyRound size={15} /> },
              ]}
            />
            <p className="px-1 text-xs text-[var(--text-soft)]">
              {isOwned ? "Aset tercatat sebagai milik company." : "Catat aset sewa berikut periode berlakunya."}
            </p>
          </div>

        </GlassCard>

{/* ===================================================== */
/* GRID UTAMA */
/* ===================================================== */}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

{/* ===================================================== */}
{/* CARD KIRI : INFORMASI + NILAI */}
{/* ===================================================== */}

<GlassCard className="p-6">

  <ActionBar
    title="Informasi Aset"
    subtitle="Data dasar aset"
  />

  <div className="space-y-4 mt-6">

  {/* KATEGORI ASET */}
  <SearchableSelect
    label="Kategori Aset"
    value={form.kategori_aset}
    onChange={(v) => {
      const val = String(v);
      setForm((s) => ({
        ...s,
        kategori_aset: val
      }));
    }}
    options={categories.map((c) => ({
            label: c.name,
            value: c.id
          }))}
  />

    <TextInput
      label="Nama Aset"
      placeholder="Masukkan nama atau identitas aset"
      value={form.nama_aset}
      required
      onChange={(v) => setForm((s) => ({ ...s, nama_aset: String(v) }))}
    />

    {/* TANGGAL PEROLEHAN */}
    {isOwned && (
      <DatePicker
        label="Tanggal Perolehan"
        value={form.tanggal_perolehan}
        onChange={(v: any) =>
          setForm((s) => ({ ...s, tanggal_perolehan: v }))
        }
      />
    )}

{isRental && (
  <div className="grid md:grid-cols-2 gap-4 pt-4">
    <DatePicker
      label="Tanggal Mulai Sewa"
      value={form.tanggal_mulai_sewa}
      onChange={(v: any) =>
        setForm((s) => ({
          ...s,
          tanggal_mulai_sewa: v,
        }))
      }
    />

    <DatePicker
      label="Tanggal Akhir Sewa"
      value={form.tanggal_akhir_sewa}
      onChange={(v: any) =>
        setForm((s) => ({
          ...s,
          tanggal_akhir_sewa: v,
        }))
      }
    />
  </div>
)}

<div className="grid md:grid-cols-2 gap-4 pt-4">
  <TextInput
    label="Jumlah"
    value={form.jumlah}
    inputMode="numeric"
    placeholder="0"
    onChange={(v) =>
      setForm((s) => ({
        ...s,
        jumlah: String(v),
      }))
    }
  />

  <TextInput
    label="Satuan"
    value={form.satuan}
    onChange={(v) =>
      setForm((s) => ({
        ...s,
        satuan: String(v),
      }))
    }
  />
</div>

{/* ===================================================== */}
{/* NILAI ASET */}
{/* ===================================================== */}

    {isOwned && (
      <>
        <ActionBar
          title="Perhitungan Depresiasi"
          subtitle="Perhitungan nilai susut aset"
        />      
        <div className="grid md:grid-cols-3 gap-4 pt-4">
          <TextInput
            label="Nilai Perolehan"
            value={form.nilai_perolehan}
            format="thousand"
            prefix="Rp"
            placeholder="0"
            inputMode="numeric"
            className="text-right tabular-nums"
            onChange={(v) => setForm((s) => ({ ...s, nilai_perolehan: String(v) }))}
          />
          <TextInput
            label="Masa Manfaat"
            value={form.masa_manfaat}
            inputMode="numeric"
            placeholder="Tahun"
            onChange={(v) =>
              setForm((s) => ({
                ...s,
                masa_manfaat: String(v),
              }))
            }
          />

          <TextInput
            label="Nilai Residu"
            value={form.nilai_residu}
            format="thousand"
            prefix="Rp"
            placeholder="0"
            inputMode="numeric"
            className="text-right tabular-nums"
            onChange={(v) => setForm((s) => ({ ...s, nilai_residu: String(v) }))}
          />
        </div>
        <div className="p-4 rounded-xl bg-emerald-50 border mt-4">
          <div className="text-sm text-gray-600">
            Estimasi Depresiasi / Tahun
          </div>
          <div className="text-xl font-bold text-emerald-700">
            Rp {depresiasi.toLocaleString("id-ID")}
          </div>
        </div>
      </>
    )}
    <TextInput
      label="Keterangan"
      value={form.keterangan}
      onChange={(v) =>
        setForm((s) => ({
          ...s,
          keterangan: String(v),
        }))
      }
    />
  </div>
</GlassCard>

{/* ===================================================== */
/* CARD KANAN : STATUS */
/* ===================================================== */}

          <GlassCard className="p-6">
            <ActionBar
              title="Status & Penempatan"
              subtitle="Status operasional"
            />
            <div className="space-y-4 mt-6">
              <SearchableSelect
                label="Kondisi"
                value={form.kondisi_aset}
                onChange={(v) =>
                  setForm((s) => ({ ...s, kondisi_aset: String(v) }))
                }
                options={conditions.map((c) => ({
                  label: c.name,
                  value: c.id,
                }))}
              />
              <SearchableSelect
                label="Status"
                value={form.status_aset}
                onChange={(v) =>
                  setForm((s) => ({ ...s, status_aset: String(v) }))
                }
                options={status.map((s) => ({
                  label: s.name,
                  value: s.id,
                }))}
              />
              <SearchableSelect
                label="Lokasi"
                value={form.location_id}
                onChange={(v) =>
                  setForm((s) => ({ ...s, location_id: String(v) }))
                }
                options={locations.map((l) => ({
                  label: l.name,
                  value: l.id,
                }))}
              />
              
              <ActionBar
                title="Penanggung Jawab Aset"
                subtitle="Manpower yang bertanggungjawab terhadap aset"
              />                 
              <div className="grid md:grid-cols-1 gap-3 pt-2">        
              <SearchableSelect
                label="Nama Lengkap"
                value={form.pic_aset}
                onChange={(v) =>
                  setForm((s) => ({ ...s, pic_aset: String(v) }))
                }
                options={manpower.map((m) => ({
                  label: m.nama,
                  value: m.id,
                }))}
              />
              </div>              
              <div className="border rounded-xl p-4 bg-white text-sm space-y-1">
                <KeyValueRow
                  label="Nama"
                  value={selectedManpower?.nama || "-"}
                />
                <KeyValueRow
                  label="Divisi"
                  value={selectedManpower?.penempatan_name || "-"}
                />
                <KeyValueRow
                  label="Jabatan"
                  value={selectedManpower?.jabatan_name || "-"}
                />
                <KeyValueRow
                  label="No HP"
                  value={selectedManpower?.no_hp || "-"}
                />
              </div>
            </div>
          </GlassCard>
        </div>

{/* ===================================================== */
/* CARD : DOKUMENTASI */
/* ===================================================== */}
        <GlassCard className="p-6">
          <ActionBar
            title="Dokumentasi"
            subtitle="Foto dan dokumen aset"
          />
          <div className="space-y-6 mt-6">
            <UploadGalleryField
              label="Foto Aset"
              files={fotoFiles}
              onChange={(files) => {
                setFotoFiles(files);
              }}
            />
            <UploadDocumentField
              label="Dokumen"
              value={dokumenFiles}
              onChange={(files) => {
                setDokumenFiles(files);
              }}
            />
          </div>
        </GlassCard>

{/* ===================================================== */
/* BUTTON */
/* ===================================================== */}
        <div className="flex justify-end">
          <ActionButton
            type="submit"
            icon={Save}
            loading={loading}
            variant="secondary"
          >
            Simpan Aset
          </ActionButton>
        </div>
      </form>

      <BaseModal
        open={Boolean(feedback)}
        onClose={() => {
          const wasSuccessful = feedback?.success;
          setFeedback(null);
          if (wasSuccessful) router.push("/dashboard/assets/registration");
        }}
        title={feedback?.title}
        subtitle={feedback?.success ? "Pencatatan aset selesai." : "Periksa kembali sebelum melanjutkan."}
        icon={feedback?.success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        closeOnOverlay={!feedback?.success}
        footer={
          <>
            {!feedback?.success && (
              <ActionButton variant="outline" onClick={() => setFeedback(null)}>Periksa Kembali</ActionButton>
            )}
            <ActionButton onClick={() => {
              const wasSuccessful = feedback?.success;
              setFeedback(null);
              if (wasSuccessful) router.push("/dashboard/assets/registration");
            }}>
              {feedback?.success ? "Ke Daftar Aset" : "Mengerti"}
            </ActionButton>
          </>
        }
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{feedback?.message}</p>
      </BaseModal>
    </div>
  );
}
