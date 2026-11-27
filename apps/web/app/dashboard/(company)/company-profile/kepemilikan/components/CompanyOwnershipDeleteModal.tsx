//=======================================================================================================
//apps\web\app\dashboard\(company)\company-profile\kepemilikan\components\CompanyOwnershipDeleteModal.tsx
//=======================================================================================================
"use client";

import BaseModal from '@/components/modals/BaseModal';
import ActionButton from '@/components/ui/buttons/ActionButton';

export default function CompanyOwnershipDeleteModal({ open, loading = false, error, onClose, onConfirm }: { open: boolean; loading?: boolean; error?: string | null; onClose: () => void; onConfirm: () => void }) {
  return (
    <BaseModal open={open} onClose={onClose} title="Hapus Data">
      <div className="space-y-5">
        <p className="text-sm leading-6 text-[var(--text-soft)]">Yakin ingin menghapus data kepemilikan ini? Data yang sudah dihapus tidak dapat dikembalikan.</p>
        {error && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2.5 text-xs text-rose-700 dark:text-rose-300">{error}</p>}
        <div className="flex justify-end gap-3">
          <ActionButton variant="outline" onClick={onClose} disabled={loading}>Batal</ActionButton>
          <ActionButton variant="destructive" onClick={onConfirm} loading={loading}>Hapus</ActionButton>
        </div>
      </div>
    </BaseModal>
  );
}
