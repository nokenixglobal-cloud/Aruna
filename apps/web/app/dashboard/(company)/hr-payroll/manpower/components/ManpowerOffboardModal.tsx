"use client";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import type { Manpower } from "../types/manpower";

type Props = {
  manpower: Manpower | null;
  password: string;
  loading?: boolean;
  onPasswordChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
};

export default function ManpowerOffboardModal({ manpower, password, loading = false, onPasswordChange, onClose, onConfirm }: Props) {
  return <BaseModal
    open={Boolean(manpower)}
    onClose={() => { if (!loading) onClose(); }}
    title="Nonaktifkan Manpower"
    subtitle={manpower?.nama}
    size="sm"
  >
    <div className="space-y-5 p-5 pt-4">
      <div className="rounded-xl border border-[var(--warning)]/25 bg-[var(--warning)]/10 px-4 py-3 text-sm leading-5 text-[var(--text-muted)]">
        Data Manpower tetap tersimpan dan tetap tampil di daftar. Akses Company akan dicabut, sedangkan akun dan role BUYER · PUBLIC tetap aktif.
      </div>
      <TextInput type="password" label="Password Owner" placeholder="Masukkan password Owner" value={password} onChange={(value) => onPasswordChange(String(value))} disabled={loading} />
      <div className="flex justify-end gap-2 border-t border-[var(--border-soft)] pt-4">
        <ActionButton variant="outline" disabled={loading} onClick={onClose}>Batal</ActionButton>
        <ActionButton variant="primary" disabled={loading || !password.trim()} onClick={onConfirm}>{loading ? "Memproses…" : "Nonaktifkan"}</ActionButton>
      </div>
    </div>
  </BaseModal>;
}
