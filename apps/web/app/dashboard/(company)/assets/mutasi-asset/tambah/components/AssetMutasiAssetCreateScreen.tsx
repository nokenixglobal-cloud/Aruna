"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowLeftRight, CheckCircle2, MapPin, Plus, Save } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import BaseModal from "@/components/modals/BaseModal";

import { createAssetMovement } from "../../services/asset-movement.service";
import { useAssetMovementOptions } from "../../hooks/useAssetMovements";
import type { AssetMovementAssetOption, CreateAssetMovementPayload } from "../../types/asset-movement";

type Feedback = { title: string; message: string; success: boolean };

function todayInputValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function currentLocationId(asset?: AssetMovementAssetOption) {
  return asset?.location_id ?? asset?.location?.id ?? "";
}

export default function AssetMutasiAssetCreateScreen() {
  const router = useRouter();
  const { assets, locations, loading, error, reload } = useAssetMovementOptions();
  const [assetId, setAssetId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [tanggalMutasi, setTanggalMutasi] = useState(todayInputValue());
  const [keterangan, setKeterangan] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const selectedAsset = useMemo(() => assets.find((asset) => asset.id === assetId), [assetId, assets]);
  const oldLocationId = currentLocationId(selectedAsset);
  const oldLocation = selectedAsset?.location?.name || locations.find((location) => location.id === oldLocationId)?.name || "Belum ditentukan";
  const selectedLocation = locations.find((location) => location.id === locationId);
  const destinationOptions = locations
    .filter((location) => location.id !== oldLocationId)
    .map((location) => ({ label: location.name, value: location.id }));
  const needsAnotherLocation = Boolean(selectedAsset && destinationOptions.length === 0);
  const isValid = Boolean(selectedAsset && locationId && locationId !== oldLocationId && tanggalMutasi);

  function handleAssetChange(nextAssetId: string) {
    const nextAsset = assets.find((asset) => asset.id === nextAssetId);
    setAssetId(nextAssetId);
    setLocationId("");
    if (nextAsset && !currentLocationId(nextAsset)) {
      setKeterangan((current) => current || "Penempatan lokasi pertama");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedAsset || !isValid) {
      setFeedback({ title: "Data mutasi belum lengkap", message: "Pilih aset, lokasi tujuan yang berbeda, dan tanggal mutasi sebelum menyimpan.", success: false });
      return;
    }

    const payload: CreateAssetMovementPayload = {
      location_id: locationId,
      tanggal_update: tanggalMutasi,
      keterangan_mutasi: keterangan.trim() || null,
    };

    setSaving(true);
    try {
      await createAssetMovement(selectedAsset.id, payload);
      setFeedback({ title: "Mutasi lokasi berhasil dicatat", message: `${selectedAsset.nama_aset} dipindahkan dari ${oldLocation} ke ${selectedLocation?.name || "lokasi tujuan"}. Riwayat lama tetap tersimpan.`, success: true });
    } catch (cause: any) {
      console.error("CREATE ASSET MOVEMENT ERROR", cause);
      const apiMessage = cause?.response?.data?.message;
      setFeedback({ title: "Mutasi belum tersimpan", message: Array.isArray(apiMessage) ? apiMessage.join(" ") : apiMessage || "Periksa lokasi dan tanggal mutasi, lalu coba lagi.", success: false });
    } finally {
      setSaving(false);
    }
  }

  const closeFeedback = () => {
    const success = feedback?.success;
    setFeedback(null);
    if (success) router.push("/dashboard/assets/mutasi-asset");
  };

  const noAssets = !loading && !error && assets.length === 0;
  const noLocations = !loading && !error && assets.length > 0 && locations.length === 0;

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader
        title="Mutasi Lokasi Aset"
        subtitle="Catat perpindahan aset antar lokasi dan simpan tanggal serta keterangannya."
        icon={<ArrowLeftRight size={24} />}
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>}
      />

      {loading ? (
        <GlassCard className="p-4 sm:p-5"><EmptyState title="Memuat pilihan mutasi" description="Daftar aset dan lokasi sedang disiapkan." variant="compact" /></GlassCard>
      ) : error ? (
        <GlassCard className="p-4 sm:p-5"><EmptyState title="Form mutasi belum siap" description={error} actionLabel="Muat Ulang" onAction={reload} variant="compact" /></GlassCard>
      ) : noAssets ? (
        <EmptyState title="Belum ada aset yang dapat dimutasi" description="Registrasikan aset terlebih dahulu. Setelah itu, perpindahan lokasinya dapat dicatat di sini." variant="dashed" className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] px-6" />
      ) : noLocations ? (
        <EmptyState title="Lokasi aset belum tersedia" description="Tambahkan lokasi pada Pengaturan Aset sebelum mencatat perpindahan." variant="dashed" className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] px-6" />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <GlassCard className="p-4 sm:p-5">
            <ActionBar title="Aset yang Dipindahkan" subtitle="Pilih aset terdaftar untuk melihat kondisi penempatannya saat ini." />
            <div className="mt-5 space-y-4">
              <SearchableSelect
                label="Aset Company"
                placeholder="Pilih aset"
                value={assetId}
                onChange={(value) => handleAssetChange(String(value))}
                options={assets.map((asset) => ({ label: `${asset.nama_aset}${asset.kategori?.name ? ` · ${asset.kategori.name}` : ""}`, value: asset.id }))}
                required
              />
              {selectedAsset && (
                <div className="grid grid-cols-1 gap-x-8 gap-y-1 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 md:grid-cols-2">
                  <KeyValueRow label="Nama Aset" value={selectedAsset.nama_aset} />
                  <KeyValueRow label="Kategori" value={selectedAsset.kategori?.name || "—"} />
                  <KeyValueRow label="Lokasi Saat Ini" value={oldLocation} />
                  <KeyValueRow label="Tipe Perpindahan" value={oldLocationId ? "Mutasi lokasi" : "Penempatan lokasi pertama"} />
                </div>
              )}
            </div>
          </GlassCard>

          <GlassCard className="p-4 sm:p-5">
            <ActionBar title="Lokasi Tujuan" subtitle="Pilih tujuan baru. Lokasi saat ini tidak ditampilkan sebagai pilihan." />
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <SearchableSelect
                label="Pindahkan Ke"
                placeholder="Pilih lokasi tujuan"
                value={locationId}
                onChange={(value) => setLocationId(String(value))}
                options={destinationOptions}
                disabled={!selectedAsset || destinationOptions.length === 0}
                required
              />
              <DatePicker label="Tanggal Mutasi" value={tanggalMutasi} onChange={(value) => setTanggalMutasi(value ?? "")} required />
              <div className="md:col-span-2">
                <TextAreaInput
                  label="Keterangan Mutasi"
                  placeholder="Tuliskan alasan atau informasi perpindahan aset"
                  value={keterangan}
                  onChange={setKeterangan}
                  rows={2}
                />
              </div>
            </div>
            {selectedAsset && destinationOptions.length === 0 && (
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2.5 text-xs leading-5 text-[var(--text-soft)]">
                <MapPin size={15} className="mt-0.5 shrink-0 text-amber-600" />
                Belum ada lokasi lain yang bisa dipilih. Tambahkan lokasi tujuan dari Pengaturan Aset.
              </p>
            )}
          </GlassCard>

          <StickyActionCard
            icon={needsAnotherLocation ? <MapPin size={18} /> : <ArrowLeftRight size={18} />}
            title={needsAnotherLocation ? "Tambahkan Lokasi Tujuan" : "Simpan Mutasi Lokasi"}
            description={needsAnotherLocation
              ? "Aset ini belum memiliki lokasi lain sebagai tujuan perpindahan."
              : "Lokasi aset diperbarui dan riwayat perpindahannya dicatat."}
            action={(
              <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                <ActionButton type="button" variant="outline" disabled={saving} onClick={() => router.push("/dashboard/assets/mutasi-asset")}>Batal</ActionButton>
                {needsAnotherLocation
                  ? <ActionButton type="button" icon={MapPin} onClick={() => router.push("/dashboard/assets/pengaturan/lokasi-aset")}>Atur Lokasi</ActionButton>
                  : <ActionButton type="submit" icon={Save} loading={saving} disabled={!isValid || saving}>Simpan Mutasi</ActionButton>}
              </div>
            )}
          />
        </form>
      )}

      {!loading && !error && (noAssets || noLocations) && (
        <StickyActionCard
          icon={noAssets ? <Plus size={18} /> : <MapPin size={18} />}
          title={noAssets ? "Daftarkan Aset" : "Atur Lokasi Aset"}
          description={noAssets ? "Aset harus diregistrasi sebelum dapat dimutasi." : "Tambahkan lokasi tujuan agar mutasi dapat dicatat."}
          action={noAssets
            ? <ActionButton onClick={() => router.push("/dashboard/assets/registration/tambah")}>Daftarkan Aset</ActionButton>
            : <ActionButton onClick={() => router.push("/dashboard/assets/pengaturan/lokasi-aset")}>Atur Lokasi</ActionButton>}
        />
      )}

      <BaseModal
        open={Boolean(feedback)}
        onClose={closeFeedback}
        title={feedback?.title}
        subtitle={feedback?.success ? "Riwayat mutasi berhasil diperbarui." : "Data belum berubah."}
        icon={feedback?.success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        closeOnOverlay={!feedback?.success}
        footer={(
          <>
            {!feedback?.success && <ActionButton variant="outline" onClick={() => setFeedback(null)}>Periksa Kembali</ActionButton>}
            <ActionButton onClick={closeFeedback}>{feedback?.success ? "Lihat Riwayat Mutasi" : "Mengerti"}</ActionButton>
          </>
        )}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{feedback?.message}</p>
      </BaseModal>
    </div>
  );
}
