"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Save, X } from "lucide-react";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import type { CreateMaintenancePayload, MaintenanceAsset, MaintenanceType } from "../types/asset-maintenance.types";
import { createAssetMaintenance } from "../services/asset-maintenance.service";
import { maintenanceErrorMessage } from "../utils/asset-maintenance.utils";

type Props = { open: boolean; assets: MaintenanceAsset[]; onClose: () => void; onSaved: (requiresApproval: boolean) => void };
const localToday = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const amountNumber = (value: string) => Number(value.replace(/[^\d]/g, "")) || 0;

export default function MaintenanceCreateDrawer({ open, assets, onClose, onSaved }: Props) {
  const [assetId, setAssetId] = useState("");
  const [type, setType] = useState<MaintenanceType>("preventive");
  const [title, setTitle] = useState("");
  const [scheduledDate, setScheduledDate] = useState(localToday());
  const [assignedTo, setAssignedTo] = useState("");
  const [estimatedCost, setEstimatedCost] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function reset() {
    setAssetId(""); setType("preventive"); setTitle(""); setScheduledDate(localToday());
    setAssignedTo(""); setEstimatedCost(""); setDescription(""); setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!assetId || !title.trim() || !scheduledDate) {
      setError("Pilih aset, tuliskan pekerjaan, dan tentukan tanggal sebelum menyimpan."); return;
    }
    setSaving(true); setError("");
    const amount = amountNumber(estimatedCost);
    const payload: CreateMaintenancePayload = {
      asset_id: assetId, maintenance_type: type, title: title.trim(), scheduled_date: scheduledDate,
      estimated_cost: amount, assigned_to: assignedTo.trim() || undefined, description: description.trim() || undefined,
    };
    try {
      const result = await createAssetMaintenance(payload);
      reset(); onSaved(result.approval_required);
    } catch (cause) { setError(maintenanceErrorMessage(cause, "Jadwal perawatan belum berhasil disimpan.")); }
    finally { setSaving(false); }
  }

  return <Drawer open={open} onClose={onClose} title="Jadwalkan Perawatan" description="Catat perawatan preventif atau perbaikan aset. Estimasi biaya mengikuti konfigurasi approval." size="md" contentClassName="flex h-full flex-col">
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        <SearchableSelect label="Aset" placeholder="Pilih aset yang dirawat" value={assetId} onChange={setAssetId} options={assets.map((asset) => ({ label: asset.nama_aset + (asset.kategori?.name ? " · " + asset.kategori.name : ""), value: asset.id }))} required />
        <SearchableSelect label="Jenis Pekerjaan" placeholder="Pilih jenis pekerjaan" value={type} onChange={(value) => setType(value as MaintenanceType)} options={[{ label: "Preventif · Perawatan terjadwal", value: "preventive" }, { label: "Korektif · Perbaikan kerusakan", value: "corrective" }]} required />
        <TextInput label="Nama Pekerjaan" placeholder="Contoh: Servis AC ruang server" value={title} onChange={setTitle} required />
        <DatePicker label="Tanggal Jadwal" value={scheduledDate} onChange={(value) => setScheduledDate(value ?? "")} required />
        <TextInput label="PIC / Vendor" placeholder="Nama teknisi atau vendor (opsional)" value={assignedTo} onChange={setAssignedTo} />
        <TextInput label="Estimasi Biaya" placeholder="0" value={estimatedCost} format="thousand" inputMode="numeric" onChange={setEstimatedCost} helperText="Biaya 0 langsung menjadi jadwal. Estimasi di atas 0 mengikuti konfigurasi approval Perawatan Aset." />
        <TextAreaInput label="Rincian / Keluhan" placeholder="Jelaskan pekerjaan yang direncanakan atau kerusakan aset" value={description} onChange={setDescription} rows={3} />
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-3 text-xs leading-5 text-[var(--text-soft)]">Pekerjaan ini hanya mencatat jadwal dan riwayat. Biaya perawatan rutin tidak mengubah depresiasi aset.</div>
        {error && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2.5 text-xs text-rose-700 dark:text-rose-300">{error}</p>}
      </div>
      <div className="flex gap-3 border-t border-[var(--border-soft)] px-5 py-4">
        <ActionButton type="button" variant="outline" icon={X} disabled={saving} className="flex-1 justify-center" onClick={() => { reset(); onClose(); }}>Batal</ActionButton>
        <ActionButton type="submit" icon={saving ? LoaderCircle : Save} loading={saving} disabled={!assetId || !title.trim() || !scheduledDate} className="flex-1 justify-center">Simpan Jadwal</ActionButton>
      </div>
    </form>
  </Drawer>;
}
