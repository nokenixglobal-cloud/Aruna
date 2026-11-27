"use client";

import { useMemo, useState, type FormEvent } from "react";
import { FileWarning, LoaderCircle, Save, X } from "lucide-react";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import type { CreateAssetDisposalPayload, DisposalAsset } from "../types/asset-disposal";
import { formatDisposalCurrency, getApiErrorMessage } from "../utils/asset-disposal.utils";
import { createAssetDisposal } from "../services/asset-disposal.service";

type Props = { open: boolean; assets: DisposalAsset[]; onClose: () => void; onSaved: () => void };
const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const asNumber = (value: string) => Number(value.replace(/[^\d]/g, "")) || 0;

export default function AssetDisposalFormDrawer({ open, assets, onClose, onSaved }: Props) {
  const [assetId, setAssetId] = useState("");
  const [requestDate, setRequestDate] = useState(today());
  const [reason, setReason] = useState("");
  const [bookValue, setBookValue] = useState("");
  const [residualValue, setResidualValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const selectedAsset = useMemo(() => assets.find((asset) => asset.id === assetId), [assetId, assets]);
  const eligibleAssets = assets;

  function reset() {
    setAssetId(""); setRequestDate(today()); setReason(""); setBookValue(""); setResidualValue(""); setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedAsset || !requestDate || !reason.trim() || !bookValue) {
      setError("Lengkapi aset, tanggal, alasan, dan nilai buku sebelum mengajukan disposal.");
      return;
    }
    setSaving(true); setError("");
    try {
      const payload: CreateAssetDisposalPayload = {
        asset_id: selectedAsset.id,
        tanggal_pengajuan: requestDate,
        alasan: reason.trim(),
        nilai_buku: asNumber(bookValue),
        nilai_sisa: asNumber(residualValue),
      };
      await createAssetDisposal(payload);
      reset(); onSaved();
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Pengajuan disposal belum berhasil disimpan."));
    } finally { setSaving(false); }
  }

  return (
    <Drawer open={open} onClose={onClose} title="Ajukan Disposal Aset" description="Catat alasan dan nilai aset untuk diajukan sebelum penghapusan dilakukan." size="md" contentClassName="flex h-full flex-col">
      <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          <SearchableSelect label="Aset yang akan didisposal" placeholder="Pilih aset terdaftar" value={assetId} onChange={(value) => { setAssetId(String(value)); setBookValue(""); setResidualValue(""); }} options={eligibleAssets.map((asset) => ({ label: `${asset.nama_aset}${asset.kategori?.name ? ` · ${asset.kategori.name}` : ""}`, value: asset.id }))} required />
          {selectedAsset && <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 px-3 py-2.5 text-xs text-[var(--text-soft)]">Nilai perolehan tercatat: <span className="font-semibold text-[var(--fg)]">{formatDisposalCurrency(selectedAsset.nilai_perolehan)}</span>. Nilai buku di bawah diisi sesuai pencatatan terakhir.</div>}
          <DatePicker label="Tanggal Pengajuan" value={requestDate} onChange={(value) => setRequestDate(value ?? "")} required />
          <TextInput label="Nilai Buku Saat Pengajuan" placeholder="0" value={bookValue} format="thousand" inputMode="numeric" onChange={(value) => setBookValue(value)} required />
          <TextInput label="Nilai Sisa / Hasil Pelepasan" placeholder="0" value={residualValue} format="thousand" inputMode="numeric" onChange={(value) => setResidualValue(value)} helperText="Isi 0 jika aset tidak memiliki nilai hasil pelepasan." />
          <TextAreaInput label="Alasan Disposal" placeholder="Jelaskan kondisi atau alasan aset diajukan untuk dilepas" value={reason} onChange={setReason} rows={3} required />
          <div className="flex gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-[var(--text-soft)]"><FileWarning size={16} className="mt-0.5 shrink-0 text-amber-600" />Pengajuan ini belum menghapus aset. Aset baru dicatat selesai dilepas setelah disetujui dan dieksekusi.</div>
          {error && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2.5 text-xs text-rose-700 dark:text-rose-300">{error}</p>}
        </div>
        <div className="flex gap-3 border-t border-[var(--border-soft)] px-5 py-4">
          <ActionButton type="button" variant="outline" icon={X} disabled={saving} className="flex-1 justify-center" onClick={() => { reset(); onClose(); }}>Batal</ActionButton>
          <ActionButton type="submit" icon={saving ? LoaderCircle : Save} loading={saving} disabled={!selectedAsset || !requestDate || !reason.trim() || !bookValue} className="flex-1 justify-center">Kirim Pengajuan</ActionButton>
        </div>
      </form>
    </Drawer>
  );
}
