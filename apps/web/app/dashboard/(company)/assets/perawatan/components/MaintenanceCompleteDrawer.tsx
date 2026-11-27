"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, LoaderCircle, Save, X } from "lucide-react";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import type { AssetMaintenance, CompleteMaintenancePayload } from "../types/asset-maintenance.types";
import { completeAssetMaintenance } from "../services/asset-maintenance.service";
import { maintenanceErrorMessage } from "../utils/asset-maintenance.utils";

type Props = { row: AssetMaintenance | null; onClose: () => void; onSaved: () => void };
const localToday = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const amountNumber = (value: string) => Number(value.replace(/[^\d]/g, "")) || 0;

export default function MaintenanceCompleteDrawer({ row, onClose, onSaved }: Props) {
  const [actualCost, setActualCost] = useState("");
  const [completedDate, setCompletedDate] = useState(localToday());
  const [note, setNote] = useState("");
  const [capitalReview, setCapitalReview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!row) return;
    setActualCost("");
    setCompletedDate(localToday());
    setNote("");
    setCapitalReview(false);
    setError("");
  }, [row]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!row) return;
    setSaving(true); setError("");
    const payload: CompleteMaintenancePayload = { actual_cost: amountNumber(actualCost), completed_date: completedDate, completion_note: note.trim() || undefined, capital_review_required: capitalReview };
    try { await completeAssetMaintenance(row.id, payload); onSaved(); }
    catch (cause) { setError(maintenanceErrorMessage(cause, "Pekerjaan belum berhasil diselesaikan.")); }
    finally { setSaving(false); }
  }

  return <Drawer open={Boolean(row)} onClose={onClose} title="Selesaikan Perawatan" description={row?.title} size="md" contentClassName="flex h-full flex-col">
    {row && <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        <TextInput label="Biaya Aktual" placeholder="0" value={actualCost} format="thousand" inputMode="numeric" onChange={setActualCost} helperText="Pembayaran tetap dicatat lewat modul Keuangan agar tidak terjadi pencatatan ganda." />
        <TextInput label="Tanggal Selesai" type="date" value={completedDate} onChange={setCompletedDate} required />
        <TextAreaInput label="Hasil Pekerjaan" placeholder="Tuliskan pekerjaan yang dilakukan dan kondisi aset setelah perawatan" value={note} onChange={setNote} rows={3} />
        <CheckboxFilterItem checked={capitalReview} onChange={setCapitalReview} label="Perlu tinjauan kapitalisasi aset" description="Centang jika pekerjaan berupa peningkatan atau penggantian komponen signifikan. Depresiasi tidak berubah otomatis; bagian keuangan meninjau penyesuaian aset." icon={<Check size={15} />} variant="soft" fullWidth />
        {error && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2.5 text-xs text-rose-700 dark:text-rose-300">{error}</p>}
      </div>
      <div className="flex gap-3 border-t border-[var(--border-soft)] px-5 py-4">
        <ActionButton type="button" variant="outline" icon={X} disabled={saving} className="flex-1 justify-center" onClick={onClose}>Batal</ActionButton>
        <ActionButton type="submit" icon={saving ? LoaderCircle : Save} loading={saving} className="flex-1 justify-center">Simpan Hasil</ActionButton>
      </div>
    </form>}
  </Drawer>;
}
