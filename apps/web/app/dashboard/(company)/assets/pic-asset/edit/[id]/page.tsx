//=====================================================================
// apps\web\app\dashboard\(company)\assets\pic-asset\edit\[id]\page.tsx
//=====================================================================

"use client";

import { useRouter, useParams } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { ClipboardCheck, ArrowLeft, Save } from "lucide-react";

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

  kondisi?: { name: string };
  status?: { name: string };

  location?: { name: string };

  tanggal_perolehan?: string;
  nilai_perolehan?: number | string;

  foto?: string[];
  dokumen?: string[];

  pic_name?: string;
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

export default function Page() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [loading, setLoading] = useState(false);

  const [assets, setAssets] = useState<Asset[]>([]);
  const [manpower, setManpower] = useState<Manpower[]>([]);

  const [conditions, setConditions] = useState<Option[]>([]);
  const [status, setStatus] = useState<Option[]>([]);
  const [locations, setLocations] = useState<Option[]>([]);

  const [fotoFiles, setFotoFiles] = useState<File[]>([]);
  const [dokumenFiles, setDokumenFiles] = useState<File[]>([]);

  const [form, setForm] = useState({
    asset_id: "",
    manpower_id: "",

    tanggal_penyerahan: "",

    jumlah: "",
    satuan: "",

    kondisi: "",
    status: "",

    location_id: "",

    keterangan: "",
  });

  /* ================= VALIDASI ================= */

  const isFormValid =
    form.asset_id &&
    form.manpower_id &&
    form.tanggal_penyerahan &&
    form.jumlah;

  /* ================= LOAD OPTIONS ================= */

  useEffect(() => {
    async function load() {
      const [assetRes, manpowerRes, condRes, statRes, locRes] =
        await Promise.all([
          axios.get("/assets/company-assets"),
          axios.get("/company-hrd/manpower"),
          axios.get("/assets/asset-conditions"),
          axios.get("/assets/asset-status"),
          axios.get("/assets/asset-locations"),
        ]);

      setAssets(assetRes.data?.data || assetRes.data || []);
      setManpower(manpowerRes.data?.data || manpowerRes.data || []);
      setConditions(condRes.data?.data || condRes.data || []);
      setStatus(statRes.data?.data || statRes.data || []);
      setLocations(locRes.data?.data || locRes.data || []);
    }

    load();
  }, []);

  /* ================= LOAD DETAIL ================= */

  useEffect(() => {
    if (!id) return;

    async function loadDetail() {
      const res = await axios.get(`/assets/assets-pic/${id}`);
      const data = res.data?.data || res.data;

      setForm({
        asset_id: data.asset_id || "",
        manpower_id: data.manpower_id || "",

        tanggal_penyerahan: data.tanggal_mulai || "",

        jumlah: String(data.asset?.jumlah || ""),
        satuan: data.asset?.satuan || "",

        kondisi: data.asset?.kondisi_id || "",
        status: data.asset?.status_id || "",

        location_id: data.location_id || "",

        keterangan: data.keterangan || "",
      });
    }

    loadDetail();
  }, [id]);

  /* ================= SELECTED ================= */

  const selectedAsset = useMemo(() => {
    return assets.find((a) => a.id === form.asset_id);
  }, [assets, form.asset_id]);

  const selectedManpower = useMemo(() => {
    return manpower.find((m) => m.id === form.manpower_id);
  }, [manpower, form.manpower_id]);

  /* ================= SUBMIT ================= */

  async function handleSubmit(e: any) {
    e.preventDefault();
    setLoading(true);

    await axios.patch(`/assets/assets-pic/${id}`, {
      asset_id: form.asset_id,
      manpower_id: form.manpower_id,

      tanggal_penyerahan: form.tanggal_penyerahan,

      jumlah: Number(form.jumlah),
      satuan: form.satuan,

      kondisi_id: form.kondisi,
      status_id: form.status,

      location_id: form.location_id,

      keterangan: form.keterangan,
    });

    router.push("/dashboard/assets/pic-asset");
  }

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Serah Terima Aset"
        subtitle="Menyerahkan aset kepada personel yang bertanggung jawab"
        icon={<ClipboardCheck size={24} />}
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

          {/* ================= LEFT : PROFIL ASET ================= */}

          <GlassCard className="p-6">
            <ActionBar
              title="Profil Aset"
              subtitle="Informasi aset sebelum serah terima"
            />

            <div className="space-y-4 mt-6">

              <SelectPremium
                label="Nama Aset"
                value={form.asset_id}
                onChange={(v) =>
                  setForm((s) => ({ ...s, asset_id: String(v) }))
                }
                options={assets.map((a) => ({
                  label: a.nama_aset,
                  value: a.id,
                }))}
              />

              <div className="border rounded-xl overflow-hidden bg-white">
                <div className="p-4 text-sm space-y-1">

                  <KeyValueRow
                    label="Nama Aset"
                    value={selectedAsset?.nama_aset || "-"}
                  />

                  <KeyValueRow
                    label="Kategori"
                    value={selectedAsset?.kategori?.name || "-"}
                  />

                  <KeyValueRow
                    label="Jumlah"
                    value={selectedAsset?.jumlah || "-"}
                  />

                  <KeyValueRow
                    label="Satuan"
                    value={selectedAsset?.satuan || "-"}
                  />

                  <KeyValueRow
                    label="Kondisi Saat Ini"
                    value={selectedAsset?.kondisi?.name || "-"}
                  />

                  <KeyValueRow
                    label="Status Saat Ini"
                    value={selectedAsset?.status?.name || "-"}
                  />

                  <KeyValueRow
                    label="Lokasi Saat Ini"
                    value={selectedAsset?.location?.name || "-"}
                  />

                  <KeyValueRow
                    label="Tanggal Perolehan"
                    value={
                      selectedAsset?.tanggal_perolehan
                        ? new Date(
                            selectedAsset.tanggal_perolehan
                          ).toLocaleDateString("id-ID")
                        : "-"
                    }
                  />

                  <KeyValueRow
                    label="Nilai Perolehan"
                    value={
                      selectedAsset?.nilai_perolehan
                        ? "Rp " +
                          Number(
                            selectedAsset.nilai_perolehan
                          ).toLocaleString("id-ID")
                        : "-"
                    }
                  />

                </div>
              </div>

              {selectedAsset?.foto?.length ? (
                <div className="border rounded-xl overflow-hidden">
                  <img
                    src={
                      selectedAsset.foto[0].startsWith("http")
                        ? selectedAsset.foto[0]
                        : `http://localhost:4000${selectedAsset.foto[0]}`
                    }
                    className="w-full h-56 object-contain p-3"
                  />
                </div>
              ) : null}

              {selectedAsset?.dokumen?.length ? (
                <div className="text-sm">
                  <a
                    href={
                      selectedAsset.dokumen[0].startsWith("http")
                        ? selectedAsset.dokumen[0]
                        : `http://localhost:4000${selectedAsset.dokumen[0]}`
                    }
                    target="_blank"
                    className="text-teal-600 hover:underline"
                  >
                    Download Dokumen Aset
                  </a>
                </div>
              ) : null}

            </div>
          </GlassCard>

          {/* ================= RIGHT : FORM SERAH TERIMA ================= */}

          <GlassCard className="p-6">

            <ActionBar
              title="Form Serah Terima"
              subtitle="Data penugasan dan kondisi aset saat diserahkan"
            />

            <div className="space-y-4 mt-6">

              <SelectPremium
                label="Nama PIC / Manpower"
                value={form.manpower_id}
                onChange={(v) =>
                  setForm((s) => ({ ...s, manpower_id: String(v) }))
                }
                options={manpower.map((m) => ({
                  label: m.nama,
                  value: m.id,
                }))}
              />

              <div className="border rounded-xl p-4 bg-white text-sm space-y-1">
                <KeyValueRow label="Nama" value={selectedManpower?.nama || "-"} />
                <KeyValueRow
                  label="Divisi"
                  value={selectedManpower?.penempatan_name || "-"}
                />
                <KeyValueRow
                  label="Jabatan"
                  value={selectedManpower?.jabatan_name || "-"}
                />
                <KeyValueRow label="No HP" value={selectedManpower?.no_hp || "-"} />
              </div>

              <div className="grid grid-cols-3 gap-4">

                <DatePicker
                  label="Tanggal Serah Terima"
                  value={form.tanggal_penyerahan}
                  onChange={(v: any) =>
                    setForm((s) => ({ ...s, tanggal_penyerahan: v }))
                  }
                />

                <TextInput
                  label="Jumlah"
                  value={form.jumlah}
                  onChange={(v) =>
                    setForm((s) => ({
                      ...s,
                      jumlah: String(v).replace(/\D/g, ""),
                    }))
                  }
                />

                <TextInput
                  label="Satuan"
                  value={form.satuan}
                  onChange={(v) =>
                    setForm((s) => ({ ...s, satuan: String(v) }))
                  }
                />

              </div>

              <div className="grid grid-cols-2 gap-4">

                <SelectPremium
                  label="Kondisi Saat Diserahkan"
                  value={form.kondisi}
                  onChange={(v) =>
                    setForm((s) => ({ ...s, kondisi: String(v) }))
                  }
                  options={conditions.map((c) => ({
                    label: c.name,
                    value: c.id,
                  }))}
                />

                <SelectPremium
                  label="Status Saat Ini"
                  value={form.status}
                  onChange={(v) =>
                    setForm((s) => ({ ...s, status: String(v) }))
                  }
                  options={status.map((s) => ({
                    label: s.name,
                    value: s.id,
                  }))}
                />

              </div>

            <SelectPremium
              label="Lokasi Penempatan Baru"
              value={form.location_id}
              onChange={(v) =>
                setForm((s) => ({
                  ...s,
                  location_id: String(v),
                }))
              }
              options={locations.map((l) => ({
                label: l.name,
                value: l.id,
              }))}
            />

              <TextAreaInput
                label="Keterangan Serah Terima"
                value={form.keterangan}
                onChange={(v) =>
                  setForm((s) => ({
                    ...s,
                    keterangan: String(v),
                  }))
                }
              />

              <UploadGalleryField
                label="Foto Kondisi Aset Saat Serah Terima"
                files={fotoFiles}
                onChange={(files) => setFotoFiles(files)}
              />

              <UploadDocumentField
                label="Dokumen Serah Terima / BAST"
                value={dokumenFiles}
                onChange={(files) => setDokumenFiles(files)}
              />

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
            Simpan Serah Terima
          </ActionButton>

        </div>
      </form>
    </div>
  );
}