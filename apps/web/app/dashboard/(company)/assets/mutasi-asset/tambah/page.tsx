//====================================================================
// apps\web\app\dashboard\(company)\assets\mutasi-asset\tambah\page.tsx
//====================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Save, ArrowRightLeft } from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import KeyValueRow from "@/components/ui/common/KeyValueRow";

export default function Page() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [assets, setAssets] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [manpower, setManpower] = useState<any[]>([]);

  const [form, setForm] = useState({
    asset_id: "",
    tipe: "lokasi", // lokasi | pic
    dari_id: "",
    ke_id: "",
    tanggal_mulai: "",
    keterangan: "",
  });

  /* ================= LOAD ================= */
  useEffect(() => {
    async function load() {
      const [assetRes, locRes, manRes] = await Promise.all([
        axios.get("/assets/company-assets"),
        axios.get("/assets/asset-locations"),
        axios.get("/company-hrd/manpower"),
      ]);

      setAssets(assetRes.data?.data || assetRes.data || []);
      setLocations(locRes.data?.data || locRes.data || []);
      setManpower(manRes.data?.data || manRes.data || []);
    }
    load();
  }, []);

  /* ================= SELECTED ASSET ================= */
  const selectedAsset = useMemo(() => {
    return assets.find((a) => a.id === form.asset_id);
  }, [assets, form.asset_id]);

  /* ================= VALID ================= */
  const isValid =
    form.asset_id && form.tanggal_mulai && form.ke_id;

  /* ================= SUBMIT ================= */
  async function handleSubmit(e: any) {
    e.preventDefault();

    try {
      setLoading(true);

      const payload = {
        asset_id: form.asset_id,
        tipe: form.tipe,
        tanggal_mulai: new Date(form.tanggal_mulai).toISOString(),
        keterangan: form.keterangan || null,
        ...(form.tipe === "lokasi"
          ? {
              dari_lokasi_id: form.dari_id || null,
              ke_lokasi_id: form.ke_id,
            }
          : {
              dari_pic_id: form.dari_id || null,
              ke_pic_id: form.ke_id,
            }),
      };

      await axios.post("/assets/location-history", payload);

      router.push("/dashboard/assets/mutasi-aset");
    } catch (err) {
      console.error("Mutasi gagal:", err);
    } finally {
      setLoading(false);
    }
  }

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Tambah Mutasi Aset"
        subtitle="Perpindahan lokasi atau PIC aset"
        icon={<ArrowRightLeft size={24} />}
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

        <GlassCard className="p-6">
          <ActionBar
            title="Pilih Aset"
            subtitle="Aset yang akan dimutasi"
          />

          <div className="mt-6 space-y-4">
            <SelectPremium
              label="Aset"
              value={form.asset_id}
              onChange={(v) =>
                setForm((s) => ({ ...s, asset_id: String(v) }))
              }
              options={assets.map((a) => ({
                label: a.nama_aset,
                value: a.id,
              }))}
            />

            <div className="border rounded-xl p-4 bg-white text-sm space-y-1">
              <KeyValueRow
                label="Nama"
                value={selectedAsset?.nama_aset || "-"}
              />
              <KeyValueRow
                label="Kategori"
                value={selectedAsset?.kategori?.name || "-"}
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <ActionBar
            title="Jenis Mutasi"
            subtitle="Tentukan jenis perpindahan"
          />

          <div className="grid grid-cols-2 gap-4 mt-6">
            <button
              type="button"
              onClick={() => setForm((s) => ({ ...s, tipe: "lokasi" }))}
              className={`p-4 rounded-xl border ${
                form.tipe === "lokasi"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200"
              }`}
            >
              Pindah Lokasi
            </button>

            <button
              type="button"
              onClick={() => setForm((s) => ({ ...s, tipe: "pic" }))}
              className={`p-4 rounded-xl border ${
                form.tipe === "pic"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200"
              }`}
            >
              Pindah PIC
            </button>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <ActionBar
            title="Detail Mutasi"
            subtitle="Asal dan tujuan mutasi"
          />

          <div className="grid md:grid-cols-2 gap-4 mt-6">

            <SelectPremium
              label="Dari"
              value={form.dari_id}
              onChange={(v) =>
                setForm((s) => ({ ...s, dari_id: String(v) }))
              }
              options={(form.tipe === "lokasi" ? locations : manpower).map(
                (x) => ({
                  label: x.name || x.nama,
                  value: x.id,
                })
              )}
            />

            <SelectPremium
              label="Ke"
              value={form.ke_id}
              onChange={(v) =>
                setForm((s) => ({ ...s, ke_id: String(v) }))
              }
              options={(form.tipe === "lokasi" ? locations : manpower).map(
                (x) => ({
                  label: x.name || x.nama,
                  value: x.id,
                })
              )}
            />

            <DatePicker
              label="Tanggal Mutasi"
              value={form.tanggal_mulai}
              onChange={(v: any) =>
                setForm((s) => ({ ...s, tanggal_mulai: v }))
              }
            />

            <TextAreaInput
              label="Keterangan"
              value={form.keterangan}
              onChange={(v) =>
                setForm((s) => ({ ...s, keterangan: String(v) }))
              }
            />
          </div>
        </GlassCard>

        <div className="flex justify-end">
          <ActionButton
            type="submit"
            icon={Save}
            loading={loading}
            disabled={!isValid}
            variant="secondary"
          >
            Simpan Mutasi
          </ActionButton>
        </div>
      </form>
    </div>
  );
}
