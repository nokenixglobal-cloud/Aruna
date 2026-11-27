"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, ClipboardCheck, MapPin, Save, Wrench } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import EmptyState from "@/components/ui/common/EmptyState";
import BaseModal from "@/components/modals/BaseModal";

import { getAssetMutationOptions, updateAssetConditionLocation } from "../../services/asset-condition-location.service";
import type { AssetMutationPayload, CompanyAssetRow, ConditionOption, LocationOption } from "../../types/asset-condition-location";
import { formatAssetDate } from "../../utils/asset-condition-location.utils";

type Feedback = { title: string; message: string; success: boolean };

function todayInputValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function AssetKondisiLokasiUpdateScreen() {
  const router = useRouter();
  const [assets, setAssets] = useState<CompanyAssetRow[]>([]);
  const [conditions, setConditions] = useState<ConditionOption[]>([]);
  const [locations, setLocations] = useState<LocationOption[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [form, setForm] = useState({ asset_id: "", kondisi_id: "", location_id: "", tanggal_update: todayInputValue(), keterangan_mutasi: "" });

  const loadOptions = useCallback(async () => {
    setLoadingOptions(true);
    setLoadError("");
    try {
      const result = await getAssetMutationOptions();
      setAssets(result.assets);
      setConditions(result.conditions);
      setLocations(result.locations);
    } catch (cause) {
      console.error("LOAD ASSET MUTATION OPTIONS ERROR", cause);
      setLoadError("Pilihan aset, kondisi, atau lokasi belum dapat dimuat.");
    } finally {
      setLoadingOptions(false);
    }
  }, []);

  useEffect(() => { void loadOptions(); }, [loadOptions, reloadKey]);

  const selectedAsset = useMemo(() => assets.find((asset) => asset.id === form.asset_id), [assets, form.asset_id]);
  const currentConditionId = selectedAsset?.kondisi_id ?? selectedAsset?.kondisi?.id ?? "";
  const currentLocationId = selectedAsset?.location_id ?? selectedAsset?.location?.id ?? "";
  const conditionChanged = Boolean(form.kondisi_id && form.kondisi_id !== currentConditionId);
  const locationChanged = Boolean(form.location_id && form.location_id !== currentLocationId);
  const hasChange = conditionChanged || locationChanged;
  const isValid = Boolean(selectedAsset && form.tanggal_update && hasChange);

  function selectAsset(assetId: string) {
    const asset = assets.find((item) => item.id === assetId);
    setForm((current) => ({
      ...current,
      asset_id: assetId,
      kondisi_id: asset?.kondisi_id ?? asset?.kondisi?.id ?? "",
      location_id: asset?.location_id ?? asset?.location?.id ?? "",
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedAsset || !isValid) {
      setFeedback({ title: "Belum ada perubahan untuk disimpan", message: "Pilih aset lalu ubah kondisi atau lokasinya. Data lama dan data baru tidak boleh sama semua.", success: false });
      return;
    }

    const payload: AssetMutationPayload = {
      tanggal_update: form.tanggal_update,
      keterangan_mutasi: form.keterangan_mutasi.trim() || null,
      ...(conditionChanged ? { kondisi_id: form.kondisi_id } : {}),
      ...(locationChanged ? { location_id: form.location_id } : {}),
    };

    setSaving(true);
    try {
      await updateAssetConditionLocation(selectedAsset.id, payload);
      setFeedback({ title: "Perubahan aset berhasil dicatat", message: "Kondisi dan/atau lokasi terbaru sudah diperbarui. Riwayat perubahan tersimpan bersama data aset.", success: true });
    } catch (cause: any) {
      console.error("SAVE ASSET MUTATION ERROR", cause);
      const apiMessage = cause?.response?.data?.message;
      setFeedback({ title: "Perubahan belum tersimpan", message: Array.isArray(apiMessage) ? apiMessage.join(" ") : apiMessage || "Periksa tanggal dan pilihan kondisi/lokasi, lalu coba lagi.", success: false });
    } finally {
      setSaving(false);
    }
  }

  const closeFeedback = () => {
    const success = feedback?.success;
    setFeedback(null);
    if (success) router.push("/dashboard/assets/kondisi-lokasi");
  };

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader
        title="Catat Perubahan Aset"
        subtitle="Perbarui kondisi atau lokasi dan simpan tanggal serta alasannya ke riwayat aset."
        icon={<ClipboardCheck size={24} />}
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>}
      />

      {loadingOptions ? (
        <GlassCard className="p-4 sm:p-5"><EmptyState title="Memuat data aset" description="Pilihan aset, kondisi, dan lokasi sedang disiapkan." variant="compact" /></GlassCard>
      ) : loadError ? (
        <GlassCard className="p-4 sm:p-5"><EmptyState title="Form mutasi belum siap" description={loadError} actionLabel="Muat Ulang" onAction={() => setReloadKey((value) => value + 1)} variant="compact" /></GlassCard>
      ) : assets.length === 0 ? (
        <GlassCard className="p-4 sm:p-5"><EmptyState title="Belum ada aset untuk diperbarui" description="Daftarkan aset company terlebih dahulu." variant="compact" /></GlassCard>
      ) : conditions.length === 0 && locations.length === 0 ? (
        <GlassCard className="p-4 sm:p-5"><EmptyState title="Pilihan kondisi dan lokasi belum tersedia" description="Aktifkan setidaknya satu kondisi atau lokasi pada Pengaturan Aset sebelum mencatat perubahan." actionLabel="Muat Ulang" onAction={() => setReloadKey((value) => value + 1)} variant="compact" /></GlassCard>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <GlassCard className="p-4 sm:p-5">
            <ActionBar title="Pilih Aset" subtitle="Data saat ini akan terisi otomatis sebagai pembanding." />
            <div className="mt-5 space-y-4">
              <SearchableSelect
                label="Aset Company"
                placeholder="Pilih aset yang akan diperbarui"
                value={form.asset_id}
                onChange={(value) => selectAsset(String(value))}
                options={assets.map((asset) => ({ label: `${asset.nama_aset}${asset.kategori?.name ? ` · ${asset.kategori.name}` : ""}`, value: asset.id }))}
                required
              />
              {selectedAsset && (
                <div className="grid grid-cols-1 gap-x-8 gap-y-1 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 md:grid-cols-2">
                  <KeyValueRow label="Nama Aset" value={selectedAsset.nama_aset} />
                  <KeyValueRow label="Kategori" value={selectedAsset.kategori?.name || "—"} />
                  <KeyValueRow label="Kondisi Saat Ini" value={selectedAsset.kondisi?.name || "Belum diatur"} />
                  <KeyValueRow label="Lokasi Saat Ini" value={selectedAsset.location?.name || "Belum ditempatkan"} />
                </div>
              )}
            </div>
          </GlassCard>

          <GlassCard className="p-4 sm:p-5">
            <ActionBar title="Kondisi dan Lokasi Baru" subtitle="Ubah satu atau kedua informasi. Perubahan akan tercatat pada riwayat masing-masing." />
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <SearchableSelect
                label="Kondisi Aset"
                placeholder="Pilih kondisi"
                value={form.kondisi_id}
                onChange={(value) => setForm((current) => ({ ...current, kondisi_id: String(value) }))}
                options={conditions.map((condition) => ({ label: condition.name, value: condition.id }))}
                disabled={!selectedAsset || conditions.length === 0}
              />
              <SearchableSelect
                label="Lokasi Penempatan"
                placeholder="Pilih lokasi"
                value={form.location_id}
                onChange={(value) => setForm((current) => ({ ...current, location_id: String(value) }))}
                options={locations.map((location) => ({ label: location.name, value: location.id }))}
                disabled={!selectedAsset || locations.length === 0}
              />
              <DatePicker
                label="Tanggal Berlaku"
                value={form.tanggal_update}
                onChange={(value) => setForm((current) => ({ ...current, tanggal_update: value ?? "" }))}
                required
              />
              <div className="md:col-span-2">
                <TextAreaInput
                  label="Keterangan Perubahan"
                  placeholder="Jelaskan alasan atau kondisi saat perubahan dilakukan"
                  value={form.keterangan_mutasi}
                  rows={2}
                  onChange={(value) => setForm((current) => ({ ...current, keterangan_mutasi: value }))}
                />
              </div>
            </div>
            {selectedAsset && !hasChange && (
              <p className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2.5 text-xs leading-5 text-[var(--text-soft)]">
                Pilih kondisi atau lokasi yang berbeda dari data saat ini agar perubahan dapat disimpan.
              </p>
            )}
            {selectedAsset && hasChange && (
              <div className="mt-4 rounded-xl border border-[var(--brand-primary-soft)] bg-[var(--brand-primary-soft)]/35 px-3 py-2.5 text-xs leading-5 text-[var(--text-soft)]">
                {conditionChanged && <span className="mr-3 inline-flex items-center gap-1.5"><Wrench size={13} />Kondisi akan diperbarui</span>}
                {locationChanged && <span className="inline-flex items-center gap-1.5"><MapPin size={13} />Lokasi akan diperbarui</span>}
              </div>
            )}
          </GlassCard>

          <StickyActionCard
            icon={<Save size={18} />}
            title="Simpan Perubahan Aset"
            description="Data terbaru dan riwayat mutasi disimpan bersama."
            action={(
              <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                <ActionButton type="button" variant="outline" disabled={saving} onClick={() => router.push("/dashboard/assets/kondisi-lokasi")}>Batal</ActionButton>
                <ActionButton type="submit" icon={Save} loading={saving} disabled={!isValid || saving}>Simpan Perubahan</ActionButton>
              </div>
            )}
          />
        </form>
      )}

      <BaseModal
        open={Boolean(feedback)}
        onClose={closeFeedback}
        title={feedback?.title}
        subtitle={feedback?.success ? "Riwayat perubahan telah diperbarui." : "Data aset belum berubah."}
        icon={feedback?.success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        closeOnOverlay={!feedback?.success}
        footer={(
          <>
            {!feedback?.success && <ActionButton variant="outline" onClick={() => setFeedback(null)}>Periksa Kembali</ActionButton>}
            <ActionButton onClick={closeFeedback}>{feedback?.success ? "Kembali ke Daftar" : "Mengerti"}</ActionButton>
          </>
        )}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{feedback?.message}</p>
      </BaseModal>
    </div>
  );
}
