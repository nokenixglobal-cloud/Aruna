//==========================================================================
// apps\web\app\dashboard\(company)\assets\pic-asset\serah-terima\page.tsx
//==========================================================================

"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { UserCheck, ArrowLeft, Save } from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";

import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";

import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";

import KeyValueRow from "@/components/ui/common/KeyValueRow";

/* ================= TYPES ================= */

type Asset = {
  id: string;
  nama_aset: string;
  kategori?: { name: string };
  jumlah?: number;
  satuan?: string;
  kondisi?: { id: string; name: string };
  status?: { id: string; name: string };
  location_id?: string;
  asset_pic?: {
    tanggal_mulai?: string;
    tanggal_selesai?: string;
    manpower_id?: string;
    location_id?: string;
    is_active?: boolean;
    foto?: string[];
    dokumen?: string[];
  }[];

  pic_manpower_id?: string;
  tanggal_terima_aset?: string;
  pic_manpower?: {
    id: string;
    nama: string;
    no_hp?: string;
    jabatan_name?: string;
    penempatan_name?: string;
  };
  tanggal_perolehan?: string;
  tipe_aset?: string;
  nilai_perolehan?: number | string;
  foto?: string[];
  dokumen?: string[];
};

type Manpower = {
  id: string;
  nama: string;
  jabatan_name?: string;
  penempatan_name?: string;
  no_hp?: string;
};

type Option = {
  id: string;
  name: string;
};

/* ================= PAGE ================= */

export default function SerahTerimaPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [manpower, setManpower] = useState<Manpower[]>([]);
  const [selectedPicId, setSelectedPicId] = useState("");
  const [conditions, setConditions] = useState<Option[]>([]);
  const [status, setStatus] = useState<Option[]>([]);
  const [locations, setLocations] = useState<Option[]>([]);
  const [jabatan, setJabatan] = useState<Option[]>([]);
  const [fotoFiles, setFotoFiles] = useState<File[]>([]);
  const [dokumenFiles, setDokumenFiles] = useState<File[]>([]);
  const [form, setForm] = useState({
    asset_id: "",
    manpower_id: "",
    tanggal_penyerahan: "",
    location_id: "",
    keterangan: "",
  });

  /* ================= VALIDASI ================= */
  const isFormValid =
    form.asset_id &&
    form.manpower_id &&
    form.tanggal_penyerahan &&
    form.location_id;

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    async function load() {
      const [assetRes, manpowerRes, condRes, statRes, locRes, jabRes] =
        await Promise.all([
          axios.get("/assets/company-assets"),
          axios.get("/company-hrd/manpower"),
          axios.get("/assets/asset-conditions"),
          axios.get("/assets/asset-status"),
          axios.get("/assets/asset-locations"),
          axios.get("/company-hrd/jabatan"),
        ]);
      setAssets(assetRes.data?.data || assetRes.data || []);
      setManpower(manpowerRes.data?.data || manpowerRes.data || []);
      setConditions(condRes.data?.data || condRes.data || []);
      setStatus(statRes.data?.data || statRes.data || []);
      setLocations(locRes.data?.data || locRes.data || []);
      setJabatan(jabRes.data?.data || jabRes.data || []);
    }
    load();
  }, []);

  /* ===== PIC LIST (PIC yang memiliki aset aktif) ===== */

  const picList = useMemo(() => {
    const map = new Map<string, boolean>();

    assets.forEach((asset) => {
      asset.asset_pic?.forEach((pic) => {
        if (pic?.is_active && pic?.manpower_id) {
          map.set(pic.manpower_id, true);
        }
      });
    });

    return manpower.filter((m) => map.has(m.id));
  }, [assets, manpower]);

  /* ===== ASSET MILIK PIC ===== */

  const assetsByPIC = useMemo(() => {
    if (!selectedPicId) return [];

    return assets.filter((asset) =>
      asset.asset_pic?.some(
        (p) => p?.is_active && p?.manpower_id === selectedPicId
      )
    );
  }, [assets, selectedPicId]);

  /* ===== SELECTED ASSET ===== */

  const selectedAsset = useMemo(() => {
    return assetsByPIC.find((a) => a.id === form.asset_id);
  }, [assetsByPIC, form.asset_id]);

  /* ===== SELECTED MANPOWER (PIC PENERIMA) ===== */

  const selectedManpower = useMemo(() => {
    return manpower.find((m) => m.id === form.manpower_id);
  }, [manpower, form.manpower_id]);

  /* ===== SELECTED PIC (PIC PEMEGANG ASET) ===== */

  const selectedPIC = useMemo(() => {
    return manpower.find((m) => m.id === selectedPicId);
  }, [manpower, selectedPicId]);

  /* ===== ACTIVE PIC DATA DARI ASSET ===== */

  const activePic = useMemo(() => {
    return selectedAsset?.asset_pic?.find((p: any) => p?.is_active);
  }, [selectedAsset]);

  /* ===== CURRENT LOCATION ===== */

  const currentLocation = useMemo(() => {
    return locations.find((l) => l.id === activePic?.location_id);
  }, [locations, activePic]);

  /* ===== CURRENT PIC ===== */

  const currentPIC = useMemo(() => {
    return manpower.find((m) => m.id === activePic?.manpower_id);
  }, [manpower, activePic]);


/* ================= SUBMIT ================= */
async function handleSubmit(e: any) {
  e.preventDefault();
  if (!form.asset_id || !form.manpower_id || !form.tanggal_penyerahan) {
    return;
  }
  try {
    setLoading(true);
    /* ================= UPLOAD FOTO ================= */
    let fotoPaths: string[] = [];
    for (const file of fotoFiles) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await axios.post(
        "/upload/assets-pic/foto",
        fd,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (res?.data?.path) {
        fotoPaths.push(res.data.path);
      }
    }

    /* ================= UPLOAD DOKUMEN ================= */
    let dokumenPaths: string[] = [];
    for (const file of dokumenFiles) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await axios.post(
        "/upload/assets-pic/document",
        fd,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      if (res?.data?.path) {
        dokumenPaths.push(res.data.path);
      }
    }

    /* ================= SIMPAN SERAH TERIMA ================= */
    const payload = {
      asset_id: String(form.asset_id),
      manpower_id: String(form.manpower_id),
      location_id: form.location_id || null,
      tanggal_penyerahan: new Date(form.tanggal_penyerahan).toISOString(),
      keterangan: form.keterangan || null,
      foto: fotoPaths,
      dokumen: dokumenPaths,
    };

    await axios.post("/assets/assets-pic", payload);
    /* reset */
    setFotoFiles([]);
    setDokumenFiles([]);
    router.push("/dashboard/assets/pic-asset");
    router.refresh();
  } catch (err) {
    console.error("Serah terima aset gagal:", err);
  } finally {
    setLoading(false);
  }
}

/* ================= UI ================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Serah Terima Aset"
        subtitle="Menentukan penanggung jawab aset perusahaan"
        icon={<UserCheck size={24} />}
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
      <form onSubmit={handleSubmit}>
        <div className="grid md:grid-cols-2 gap-10">
          {/* ================= LEFT : DATA ASSET ================= */}
          <GlassCard className="p-6">
            <ActionBar
              title="Data Assets"
              subtitle="Pilih aset yang akan diserahkan kepada PIC baru"
            />
            <div className="space-y-4 mt-6">
              <SelectPremium
                label="PIC Aset / Manpower"
                value={selectedPicId}
                onChange={(v) => {
                  setSelectedPicId(String(v));
                  setForm((s) => ({ ...s, asset_id: "" }));
                }}
                options={picList.map((m) => ({
                  label: m.nama,
                  value: m.id,
                }))}
              />

              <div className="border rounded-xl p-4 bg-white text-sm space-y-1">
                    <ActionBar
                      title="Data PIC/Manpower"
                      subtitle="Manpower yang menyerahkan aset"
                    />
                      <KeyValueRow label="Nama" value={selectedPIC?.nama || "-"} />
                      <KeyValueRow label="Jabatan" value={selectedPIC?.jabatan_name || "-"} />
                      <KeyValueRow label="Divisi" value={selectedPIC?.penempatan_name || "-"} />
                      <KeyValueRow label="No HP" value={selectedPIC?.no_hp || "-"} />
                </div>
                <ActionBar
                  title="Data Assets"
                  subtitle="Pilih aset yang akan diserahkan kepada PIC baru"
                />                
                <SelectPremium
                  label="Jenis Asset"
                  value={form.asset_id}
                  onChange={(v) =>
                    setForm((s) => ({ ...s, asset_id: String(v) }))
                  }
                  options={assetsByPIC.map((a) => ({
                    label: a.nama_aset,
                    value: a.id,
                  }))}
                  disabled={!selectedPicId}
                />
                <div className="border rounded-xl overflow-hidden bg-white">

                  {/* FOTO */}
                  <div className="w-full bg-gray-50 flex items-center justify-center p-4">
                    {activePic?.foto?.length ? (
                      <img
                        src={
                          activePic.foto[0].startsWith("http")
                            ? activePic.foto[0]
                            : `http://localhost:4000${activePic.foto[0]}`
                        }
                        className="w-full max-h-[220px] object-contain"
                      />
                    ) : selectedAsset?.foto?.length ? (
                      <img
                        src={
                          selectedAsset.foto[0].startsWith("http")
                            ? selectedAsset.foto[0]
                            : `http://localhost:4000${selectedAsset.foto[0]}`
                        }
                        className="w-full max-h-[220px] object-contain"
                      />
                    ) : (
                      <div className="text-gray-400 text-sm">
                        No Image
                      </div>
                    )}
                  </div>

                  {/* DOKUMEN */}
                  {activePic?.dokumen?.length ? (
                    <div className="px-4 py-3 border-t bg-gray-50 text-sm">
                      <a
                        href={
                          activePic.dokumen[0].startsWith("http")
                            ? activePic.dokumen[0]
                            : `http://localhost:4000${activePic.dokumen[0]}`
                        }
                        target="_blank"
                        className="text-teal-600 hover:underline"
                      >
                        Download Dokumen
                      </a>
                    </div>
                  ) : selectedAsset?.dokumen?.length ? (
                    <div className="px-4 py-3 border-t bg-gray-50 text-sm">
                      <a
                        href={
                          selectedAsset.dokumen[0].startsWith("http")
                            ? selectedAsset.dokumen[0]
                            : `http://localhost:4000${selectedAsset.dokumen[0]}`
                        }
                                                target="_blank"
                        className="text-teal-600 hover:underline"
                      >
                        Download Dokumen
                      </a>
                    </div>
                  ) : null}

                {/* ================= INFO ================= */}
                <div className="p-5 text-sm space-y-6">
                  {/* ================= DATA ASET ================= */}

                  <div>
                    <div className="space-y-1">
                      <KeyValueRow label="Nama Aset" value={selectedAsset?.nama_aset || "-"} />
                      <KeyValueRow label="Kategori" value={selectedAsset?.kategori?.name || "-"} />
                      <KeyValueRow label="Jumlah" value={selectedAsset?.jumlah || "-"} />
                      <KeyValueRow label="Satuan" value={selectedAsset?.satuan || "-"} />
                      <KeyValueRow label="Kondisi" value={selectedAsset?.kondisi?.name || "-"} />
                      <KeyValueRow label="Status" value={selectedAsset?.status?.name || "-"} />
                      <KeyValueRow
                        label="Tanggal Terima Aset"
                        value={
                          activePic?.tanggal_mulai
                            ? new Date(activePic.tanggal_mulai).toLocaleDateString("id-ID")
                            : "-"
                        }
                      />                        
                    </div>
                  </div>
                  <div className="border-t"></div>

                  {/* ================= LOKASI ASET ================= */}
                  <div>
                    <ActionBar
                      title="Lokasi Aset"
                    />
                    <div className="space-y-1">
                      <KeyValueRow
                        label="Lokasi Saat Ini"
                        value={currentLocation?.name || "-"}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* ================= RIGHT : DATA PIC ================= */}

          <GlassCard className="p-6">
            <ActionBar
              title="Serah Terima Aset"
              subtitle="Dokumentasi kondisi aset saat diterima"
            />
            <DatePicker
              label="Tanggal Penyerahan"
              value={form.tanggal_penyerahan}
              onChange={(v:any)=>
                setForm((s)=>({...s,tanggal_penyerahan:v}))
              }
              disabled={!form.asset_id}
            />             
            <div className="mb-6">
              <UploadGalleryField
                label="Foto Kondisi Aset Saat Serah Terima"
                files={fotoFiles}
                onChange={(files)=>setFotoFiles(files)}
                disabled={!form.asset_id}
              />
              </div>
      

              <div className="mb-8">
                <UploadDocumentField
                  label="Dokumen Serah Terima / BAST"
                  value={dokumenFiles}
                  onChange={(files)=>setDokumenFiles(files)}
                  disabled={!form.asset_id}
                />
              </div>
              {dokumenFiles.length > 0 && (
                <div className="mt-3 space-y-1 text-sm">
                  {dokumenFiles.map((file, i) => (
                    <div key={i} className="text-teal-600">
                      {file.name}
                    </div>
                  ))}
                </div>
              )}
              <div className="border rounded-xl p-4 bg-white text-sm space-y-1">
                <KeyValueRow label="Nama Aset" value={selectedAsset?.nama_aset || "-"} />
                <KeyValueRow label="Kategori" value={selectedAsset?.kategori?.name || "-"} />
                <KeyValueRow label="Jumlah" value={selectedAsset?.jumlah || "-"} />
                <KeyValueRow label="Satuan" value={selectedAsset?.satuan || "-"} />
              </div>   
                      
              <SelectPremium
                label="Kondisi Aset Saat Diterima"
                value={selectedAsset?.kondisi?.id || ""}
                onChange={()=>{}}
                options={conditions.map((c)=>({
                  label:c.name,
                  value:c.id
                }))}
              />
            <ActionBar
              title="Data PIC/Manpower"
              subtitle="Manpower yang menerima aset"
            />
            <div className="space-y-4 mt-6">
              <SelectPremium
                label="Nama PIC"
                value={form.manpower_id}
                onChange={(v) =>
                  setForm((s) => ({ ...s, manpower_id: String(v) }))
                }
                options={manpower.map((m) => ({
                  label: m.nama,
                  value: m.id,
                }))}
                disabled={!form.asset_id}
              />

              <div className="border rounded-xl p-4 bg-white text-sm space-y-1">
                <KeyValueRow label="Nama" value={selectedManpower?.nama || "-"} />
                <KeyValueRow label="Divisi" value={selectedManpower?.penempatan_name || "-"} />
                <KeyValueRow label="Jabatan" value={selectedManpower?.jabatan_name || "-"} />
                <KeyValueRow label="No HP" value={selectedManpower?.no_hp || "-"} />
              </div>
              <ActionBar
                title="Lokasi Penempatan"
                subtitle="Lokasi baru setelah aset diserahkan"
              />
              <div className="grid grid-cols-1 gap-4">
              <SelectPremium
                label="Lokasi Penempatan"
                value={form.location_id}
                onChange={(v)=>
                  setForm((s)=>({...s,location_id:String(v)}))
                }
                options={locations.map((l)=>({
                  label:l.name,
                  value:l.id
                }))}
                disabled={!form.asset_id}
              />


              <TextAreaInput
                label="Keterangan"
                value={form.keterangan}
                onChange={(v)=>
                  setForm((s)=>({...s,keterangan:String(v)}))
                }
              />
              </div>
            </div>
          </GlassCard>
        </div>
        <div className="flex justify-end mt-6">
          <ActionButton
            type="submit"
            icon={Save}
            loading={loading}
            variant="secondary"
            disabled={!isFormValid}
          >
            Simpan PIC Aset
          </ActionButton>
        </div>
      </form>
    </div>
  );
}