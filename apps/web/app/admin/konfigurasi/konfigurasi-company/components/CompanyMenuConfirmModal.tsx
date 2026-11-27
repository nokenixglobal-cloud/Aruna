"use client";

import { Building2, Save, Trash2 } from "lucide-react";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import type { CompanyMenuConfirmAction } from "../types/company-menu.types";

type Props = {
  open: boolean;
  loading: boolean;
  action: CompanyMenuConfirmAction;
  companyName?: string;
  onClose: () => void;
  onConfirm: () => void;
};

export default function CompanyMenuConfirmModal({ open, loading, action, companyName, onClose, onConfirm }: Props) {
  const isDelete = action?.type === "delete";
  return <BaseModal open={open} onClose={onClose} title={isDelete ? "Hapus Konfigurasi Company" : "Simpan Konfigurasi Menu"} subtitle={isDelete ? "Konfigurasi Base Menu untuk Company Type ini akan dikosongkan." : "Perubahan Base Menu akan diterapkan pada Company Type yang diubah."} icon={isDelete ? <Trash2 size={18} /> : <Save size={18} />} role="alertdialog">
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
        <p className="text-xs font-semibold text-[var(--fg)]">{isDelete ? `Yakin menghapus konfigurasi ${companyName || "Company Type"}?` : "Lanjutkan menyimpan seluruh perubahan konfigurasi?"}</p>
        <p className="mt-1 text-[10px] leading-5 text-[var(--text-soft)]">{isDelete ? "Company Type tetap tersedia. Yang dihapus hanya pilihan Base Menu yang telah disimpan." : "Company Type baru dan perubahan pilihan menu akan disimpan sekaligus."}</p>
      </div>
      <div className="flex justify-end gap-2 border-t border-[var(--border-soft)] pt-4">
        <ActionButton variant="outline" onClick={onClose} disabled={loading}>Batal</ActionButton>
        <ActionButton icon={isDelete ? Trash2 : Building2} onClick={onConfirm} disabled={loading}>{loading ? "Memproses..." : isDelete ? "Hapus Konfigurasi" : "Simpan Perubahan"}</ActionButton>
      </div>
    </div>
  </BaseModal>;
}
