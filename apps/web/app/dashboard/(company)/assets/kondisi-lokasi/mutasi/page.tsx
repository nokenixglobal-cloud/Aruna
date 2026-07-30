//======================================================================
//apps\web\app\dashboard\(company)\assets\kondisi-lokasi\mutasi\page.tsx
//======================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Save, MapPin } from "lucide-react";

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
  const [conditions, setConditions] = useState<any[]>([]);

  const [form, setForm] = useState({
    asset_id: "",
    kondisi_id: "",
    location_id: "",
    tanggal_update: "",
    keterangan: "",
  });

  /* ================= LOAD ================= */
  useEffect(() => {
    async function load() {
      const [assetRes, locRes, condRes] = await Promise.all([
        axios.get("/assets/company-assets"),
        axios.get("/assets/asset-locations"),
        axios.get("/assets/asset-conditions"),
      ]);

      setAssets(assetRes.data?.data || assetRes.data || []);
      setLocations(locRes.data?.data || locRes.data || []);
      setConditions(condRes.data?.data || condRes.data || []);
    }
    load();
  }, []);

  /* ================= SELECTED ASSET ================= */
  const selectedAsset = useMemo(() => {
    return assets.find((a) => a.id === form.asset_id);
  }, [assets, form.asset_id]);

  /* ================= VALID ================= */
  const isValid =
    form.asset_id && form.kondisi_id && form.location_id && form.tanggal_update;

  /* ================= SUBMIT ================= */
  async function handleSubmit(e: any) {
    e.preventDefault();

    try {
      setLoading(true);

      const payload = {
        kondisi_id: form.kondisi_id,
        location_id: form.location_id,
        keterangan: form.keterangan || null,
      };

      await axios.patch(`/assets/company-assets/${form.asset_id}`, payload);

      router.push("/dashboard/assets/kondisi-lokasi");
    } catch (err) {
      console.error("Update kondisi/lokasi gagal:", err);
    } finally {
      setLoading(false);
    }
  }

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Update Kondisi & Lokasi Aset"
        subtitle="Perbarui kondisi fisik dan lokasi aset"
        icon={<MapPin size={24} />}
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
            subtitle="Aset yang akan diperbarui"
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
              <KeyValueRow
                label="Lokasi Saat Ini"
                value={selectedAsset?.location?.name || "-"}
              />
              <KeyValueRow
                label="Kondisi Saat Ini"
                value={selectedAsset?.kondisi?.name || "-"}
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <ActionBar
            title="Update Data"
            subtitle="Perubahan kondisi dan lokasi"
          />

          <div className="grid md:grid-cols-2 gap-4 mt-6">
            <SelectPremium
              label="Kondisi Baru"
              value={form.kondisi_id}
              onChange={(v) =>
                setForm((s) => ({ ...s, kondisi_id: String(v) }))
              }
              options={conditions.map((c) => ({
                label: c.name,
                value: c.id,
              }))}
            />

            <SelectPremium
              label="Lokasi Baru"
              value={form.location_id}
              onChange={(v) =>
                setForm((s) => ({ ...s, location_id: String(v) }))
              }
              options={locations.map((l) => ({
                label: l.name,
                value: l.id,
              }))}
            />

            <DatePicker
              label="Tanggal Update"
              value={form.tanggal_update}
              onChange={(v: any) =>
                setForm((s) => ({ ...s, tanggal_update: v }))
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
            Simpan Perubahan
          </ActionButton>
        </div>

      </form>
    </div>
  );
}
