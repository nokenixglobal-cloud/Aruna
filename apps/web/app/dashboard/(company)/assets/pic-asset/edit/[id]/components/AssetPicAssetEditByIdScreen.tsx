"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, ClipboardCheck, MapPin, Save } from "lucide-react";

import axios from "@/lib/axios";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import EmptyState from "@/components/ui/common/EmptyState";
import BaseModal from "@/components/modals/BaseModal";

type Assignment = {
  id: string;
  asset_id: string;
  manpower_id: string;
  location_id?: string | null;
  tanggal_mulai?: string;
  is_active?: boolean;
  keterangan?: string | null;
  asset?: { nama_aset?: string; kategori?: { name?: string } };
  manpower?: { nama?: string; jabatan?: { name?: string }; unit_usaha?: { name?: string }; penempatan_type?: string };
  location?: { name?: string };
};

type LocationOption = { id: string; name: string; is_active?: boolean };
type Feedback = { title: string; message: string; success: boolean };

const getRows = (response: any): any[] => {
  const rows = response?.data?.data ?? response?.data ?? [];
  return Array.isArray(rows) ? rows : [];
};

function dateInputValue(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value).slice(0, 10) : date.toISOString().slice(0, 10);
}

export default function AssetPicAssetEditByIdScreen() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [locations, setLocations] = useState<LocationOption[]>([]);
  const [form, setForm] = useState({ tanggal_mulai: "", location_id: "", keterangan: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [detailResponse, locationResponse] = await Promise.all([
        axios.get(`/assets/assets-pic/${id}`),
        axios.get("/assets/asset-locations"),
      ]);
      const detail = detailResponse.data?.data ?? detailResponse.data;
      setAssignment(detail ?? null);
      setLocations(getRows(locationResponse).filter((location) => location.is_active !== false));
      if (detail) {
        setForm({
          tanggal_mulai: dateInputValue(detail.tanggal_mulai),
          location_id: detail.location_id ?? "",
          keterangan: detail.keterangan ?? "",
        });
      }
    } catch (error) {
      console.error("LOAD PIC ASSIGNMENT EDIT ERROR", error);
      setLoadError("Data penugasan atau lokasi belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) void loadData();
  }, [id, loadData, reloadKey]);

  const locationOptions = useMemo(() => {
    const options = locations.map((location) => ({ label: location.name, value: location.id }));
    if (form.location_id && !locations.some((location) => location.id === form.location_id) && assignment?.location) {
      options.unshift({ label: assignment.location.name, value: form.location_id });
    }
    return options;
  }, [assignment?.location, form.location_id, locations]);

  const valid = Boolean(form.tanggal_mulai && form.location_id);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!assignment?.is_active) {
      setFeedback({ title: "Riwayat tidak dapat diubah", message: "Hanya penugasan aktif yang bisa diperbarui. Buat serah terima baru untuk mengganti PIC atau aset.", success: false });
      return;
    }
    if (!valid) {
      setFeedback({ title: "Lengkapi detail penugasan", message: "Tanggal mulai dan lokasi penempatan wajib diisi.", success: false });
      return;
    }

    setSaving(true);
    try {
      await axios.patch(`/assets/assets-pic/${id}`, {
        tanggal_mulai: form.tanggal_mulai,
        location_id: form.location_id,
        keterangan: form.keterangan.trim() || null,
      });
      setFeedback({ title: "Detail penugasan diperbarui", message: "Tanggal, lokasi, dan catatan PIC berhasil disimpan.", success: true });
    } catch (error) {
      console.error("UPDATE PIC ASSIGNMENT ERROR", error);
      setFeedback({ title: "Perubahan belum tersimpan", message: "Periksa koneksi dan data yang dipilih, lalu coba lagi.", success: false });
    } finally {
      setSaving(false);
    }
  }

  const closeFeedback = () => {
    const succeeded = feedback?.success;
    setFeedback(null);
    if (succeeded) router.push(`/dashboard/assets/pic-asset/detail/${id}`);
  };

  const placement = assignment?.manpower?.unit_usaha?.name || (assignment?.manpower?.penempatan_type === "company" ? "Kantor Pusat" : "—");

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader
        title="Ubah Detail Penugasan"
        subtitle="Perbarui tanggal, lokasi, atau catatan tanpa mengubah riwayat pemegang aset."
        icon={<ClipboardCheck size={24} />}
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>}
      />

      {loading ? (
        <GlassCard className="p-4 sm:p-5"><EmptyState title="Memuat penugasan" description="Informasi aset dan PIC sedang disiapkan." variant="compact" /></GlassCard>
      ) : loadError || !assignment ? (
        <GlassCard className="p-4 sm:p-5"><EmptyState title="Penugasan belum dapat dibuka" description={loadError || "Data tidak ditemukan pada company ini."} actionLabel="Muat Ulang" onAction={() => setReloadKey((value) => value + 1)} variant="compact" /></GlassCard>
      ) : !assignment.is_active ? (
        <GlassCard className="p-4 sm:p-5"><EmptyState title="Riwayat penugasan bersifat baca saja" description="Penugasan yang sudah berakhir tidak dapat diubah. Buat serah terima baru bila tanggung jawab aset berpindah." action={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push(`/dashboard/assets/pic-asset/detail/${id}`)}>Kembali ke Detail</ActionButton>} /></GlassCard>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <GlassCard className="p-4 sm:p-5">
            <ActionBar title="Ringkasan Penugasan Aktif" subtitle="Identitas aset dan PIC bersifat tetap agar jejak serah terima tidak berubah." />
            <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2">
              <KeyValueRow label="Aset" value={assignment.asset?.nama_aset || "—"} />
              <KeyValueRow label="Kategori" value={assignment.asset?.kategori?.name || "—"} />
              <KeyValueRow label="PIC" value={assignment.manpower?.nama || "—"} />
              <KeyValueRow label="Jabatan" value={assignment.manpower?.jabatan?.name || "—"} />
              <KeyValueRow label="Penempatan" value={placement} />
            </div>
          </GlassCard>

          <GlassCard className="p-4 sm:p-5">
            <ActionBar title="Detail yang Dapat Diperbarui" subtitle="Untuk mengganti aset atau PIC, catat serah terima baru dari halaman PIC Aset." />
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <DatePicker
                label="Tanggal Mulai Bertanggung Jawab"
                required
                value={form.tanggal_mulai}
                onChange={(value) => setForm((current) => ({ ...current, tanggal_mulai: value ?? "" }))}
              />
              <SearchableSelect
                label="Lokasi Penempatan"
                value={form.location_id}
                onChange={(value) => setForm((current) => ({ ...current, location_id: String(value) }))}
                options={locationOptions}
                required
              />
              <div className="md:col-span-2">
                <TextAreaInput
                  label="Catatan Serah Terima"
                  placeholder="Tambahkan catatan kondisi atau informasi penempatan"
                  rows={2}
                  value={form.keterangan}
                  onChange={(value) => setForm((current) => ({ ...current, keterangan: value }))}
                />
              </div>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--brand-primary-soft)] bg-[var(--brand-primary-soft)]/40 px-3 py-2.5 text-xs leading-5 text-[var(--text-soft)]">
              <MapPin size={15} className="mt-0.5 shrink-0 text-[var(--brand-primary)]" />
              Foto dan dokumen bukti tetap melekat pada riwayat. Untuk koreksi bukti atau perubahan PIC, buat catatan serah terima baru agar audit tetap jelas.
            </div>
          </GlassCard>

          <StickyActionCard
            icon={<Save size={18} />}
            title="Simpan Perubahan"
            description="Perubahan hanya berlaku pada penugasan aktif ini."
            action={(
              <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                <ActionButton type="button" variant="outline" disabled={saving} onClick={() => router.back()}>Batal</ActionButton>
                <ActionButton type="submit" icon={Save} loading={saving} disabled={!valid || saving}>Simpan</ActionButton>
              </div>
            )}
          />
        </form>
      )}

      <BaseModal
        open={Boolean(feedback)}
        onClose={closeFeedback}
        title={feedback?.title}
        subtitle={feedback?.success ? "Perubahan berhasil diproses." : "Data belum berubah."}
        icon={feedback?.success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        closeOnOverlay={!feedback?.success}
        footer={(
          <>
            {!feedback?.success && <ActionButton variant="outline" onClick={() => setFeedback(null)}>Periksa Kembali</ActionButton>}
            <ActionButton onClick={closeFeedback}>{feedback?.success ? "Lihat Detail" : "Mengerti"}</ActionButton>
          </>
        )}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{feedback?.message}</p>
      </BaseModal>
    </div>
  );
}
