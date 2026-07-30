//====================================================================
// apps\web\app\dashboard\(company)\assets\registration\tambah\page.tsx
//====================================================================

"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { Package, ArrowLeft, Save } from "lucide-react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";

import TextInput from "@/components/ui/forms/TextInput";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import DatePicker from "@/components/ui/forms/DatePicker";
import KeyValueRow from "@/components/ui/common/KeyValueRow";

import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";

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

type AssetType = {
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

type Asset = {
  id: string;
  nama_aset: string;
  kategori_id: string;
  tanggal_perolehan: string;
  nilai_perolehan: number;
  pic_manpower_id?: string | null;

};

type FormState = {
  kategori_aset: string;
  jenis_aset: string; 
  nama_aset: string;
  nama_unit_aset: string;
  tanggal_perolehan: string;

  jumlah: string;
  satuan: string;

  tanggal_mulai_sewa: string;
  tanggal_akhir_sewa: string;

  nilai_perolehan: string;
  masa_manfaat: string;
  nilai_residu: string;
  pic_manpower_id?: string;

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

  const [isOwned, setIsOwned] = useState(true);
  const [isRental, setIsRental] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [ownedCategories, setOwnedCategories] = useState<Category[]>([]);
  const [conditions, setConditions] = useState<AssetOption[]>([]);
  const [status, setStatus] = useState<AssetOption[]>([]);
  const [locations, setLocations] = useState<AssetOption[]>([]);
  const [manpower, setManpower] = useState<Manpower[]>([]);

  const [selectedAssetId, setSelectedAssetId] = useState("");

  const [fotoFiles, setFotoFiles] = useState<File[]>([]);
  const [fotoUrls, setFotoUrls] = useState<string[]>([]);

  const [dokumenFiles, setDokumenFiles] = useState<File[]>([]);
  const [dokumenUrls, setDokumenUrls] = useState<string[]>([]);

  const [form, setForm] = useState<FormState>({
    kategori_aset: "",
    nama_aset: "",
    jenis_aset: "",
    nama_unit_aset: "",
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
          const [
            cat,
            catOwned,
            assetRes,
            condRes,
            statRes,
            locRes,
            manpowerRes,
          ] = await Promise.all([
          axios.get("/assets/company-assets/categories"),
          axios.get("/assets/asset-categories"),
          axios.get("/assets/company-assets"),
          axios.get("/assets/asset-conditions"),
          axios.get("/assets/asset-status"),
          axios.get("/assets/asset-locations"),
          axios.get("/company-hrd/manpower"),
        ]);

        setOwnedCategories(cat.data?.data || cat.data || []);
        setCategories(catOwned.data?.data || catOwned.data || []);
        setAssets(assetRes.data?.data || assetRes.data || []);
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

  const jenisAsetOptions = useMemo(() => {
    if (!form.kategori_aset) return [];
    return assets
      .filter((a) => a.kategori_id === form.kategori_aset)
      .map((a) => ({
        label: a.nama_aset,
        value: a.id
      }));
  }, [assets, form.kategori_aset]);

/* ===================================================== */
/* HANDLE SELECT ASSET */
/* ===================================================== */

  function handleSelectAsset(id: string) {
    const asset = assets.find((a) => a.id === id);
    if (!asset) return;
    setForm((prev) => ({
      ...prev,
      nama_aset: asset.nama_aset,
      kategori_aset: asset.kategori_id,
      tanggal_perolehan: asset.tanggal_perolehan,
      nilai_perolehan: String(asset.nilai_perolehan)
    }));
  }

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

  try {
    setLoading(true);

    let fotoNames: string[] = [];
    let dokumenNames: string[] = [];

    /* ============================== */
    /* UPLOAD FOTO */
    /* ============================== */
    if (fotoFiles.length > 0) {
      const fd = new FormData();
      fotoFiles.forEach((file) => {
        fd.append("file", file);
      });
      const res = await axios.post("/upload/assets/foto", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      fotoNames = [res.data.path];
    }

    /* ============================== */
    /* UPLOAD DOKUMEN */
    /* ============================== */
    if (dokumenFiles.length > 0) {
      const fd = new FormData();
      dokumenFiles.forEach((file) => {
        fd.append("file", file);
      });
      const res = await axios.post("/upload/assets/document", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      dokumenNames = [res.data.path];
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

      tanggal_perolehan: isOwned
        ? new Date(form.tanggal_perolehan).toISOString().split("T")[0]
        : null,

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

    let assetId = selectedAssetId;

    if (isOwned && selectedAssetId) {
      await axios.patch(`/assets/company-assets/${selectedAssetId}`, payload);
    } else {
      const res = await axios.post("/assets/company-assets", payload);
      const created = res.data?.data || res.data;
      assetId = created?.id;
    }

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

    router.push("/dashboard/assets/registration");

  } catch (err) {
    console.error("Save asset error:", err);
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
        subtitle="Tambah atau lengkapi aset perusahaan"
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

          <div className="grid grid-cols-2 gap-4 mt-6">

            <button
              type="button"
              onClick={handleOwned}
              className={`p-4 rounded-xl border text-left ${
                isOwned ? "border-blue-500 bg-blue-50" : "border-gray-200"
              }`}
            >
              <div className="font-semibold">Aset Milik</div>
              <div className="text-sm text-gray-500">
                Dimiliki perusahaan
              </div>
            </button>

            <button
              type="button"
              onClick={handleRental}
              className={`p-4 rounded-xl border text-left ${
                isRental ? "border-blue-500 bg-blue-50" : "border-gray-200"
              }`}
            >
              <div className="font-semibold">Aset Sewa</div>
              <div className="text-sm text-gray-500">
                Disewa dari pihak lain
              </div>
            </button>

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
  <SelectPremium
    label="Kategori Aset"
    value={form.kategori_aset}
    onChange={(v) => {
      const val = String(v);

      setForm((s) => ({
        ...s,
        kategori_aset: val
      }));

      setSelectedAssetId("");
    }}
    options={
      isOwned
        ? ownedCategories.map((c) => ({
            label: c.name,
            value: c.id
          }))
        : categories.map((c) => ({
            label: c.name,
            value: c.id
          }))
    }
  />

    {/* JENIS ASET */}
    {isOwned ? (
      <SelectPremium
        label="Jenis Aset"
        value={selectedAssetId}
        onChange={(v) => {
          const id = String(v);

          setSelectedAssetId(id);

          const asset = assets.find((a) => a.id === id);
          if (!asset) return;

          setForm((prev) => ({
            ...prev,
            nama_aset: asset.nama_aset,
            kategori_aset: asset.kategori_id,
            tanggal_perolehan: asset.tanggal_perolehan,
            nilai_perolehan: formatRupiah(Number(asset.nilai_perolehan))
          }));
        }}
        options={assets
          .filter((a) => a.kategori_id === form.kategori_aset)
          .filter((a) => !a.pic_manpower_id) 
          .map((a) => ({
            label: a.nama_aset,
            value: a.id
          }))}
      />
    ) : (
      <TextInput
        label="Nama Aset"
        value={form.nama_aset}
        onChange={(v) =>
          setForm((s) => ({
            ...s,
            nama_aset: String(v)
          }))
        }
      />
    )}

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
            disabled
          />
          <TextInput
            label="Masa Manfaat"
            value={form.masa_manfaat}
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
            onChange={(v) =>
              setForm((s) => ({
                ...s,
                nilai_residu: formatRupiah(v),
              }))
            }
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
              <SelectPremium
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
              <SelectPremium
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
              <SelectPremium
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
              <SelectPremium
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
                setFotoUrls(files.map((f) => f.name));
              }}
            />
            <UploadDocumentField
              label="Dokumen"
              value={dokumenFiles}
              onChange={(files) => {
                setDokumenFiles(files);
                setDokumenUrls(files.map((f) => f.name));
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
    </div>
  );
}