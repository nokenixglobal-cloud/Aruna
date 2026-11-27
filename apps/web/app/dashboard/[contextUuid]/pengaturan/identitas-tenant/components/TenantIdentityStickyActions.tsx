//=================================================================================================
// apps\web\app\dashboard\[contextUuid]\pengaturan\identitas-tenant\components\TenantIdentityStickyActions.tsx
//=================================================================================================

"use client";
import { ArrowRight, RotateCcw, Save } from "lucide-react";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
type Props = { editing: boolean; saving: boolean; onEdit: () => void; onSave: () => void; onCancel: () => void };
export default function TenantIdentityStickyActions({ editing, saving, onEdit, onSave, onCancel }: Props) {
  return (
    <StickyActionCard
      icon={<Save size={16} strokeWidth={1.8} />}
      title={editing ? "Simpan identitas tenant" : "Identitas tenant"}
      description={editing ? "Perubahan profil diterapkan setelah disimpan." : "Lengkapi informasi usaha dan alamat pickup tenant."}
      actionsClassName="sm:w-auto"
      action={editing ? <><ActionButton variant="outline" icon={<RotateCcw size={15} />} size="sm" disabled={saving} onClick={onCancel}>Batal</ActionButton><ActionButton variant="primary" icon={<Save size={15} />} size="sm" loading={saving} disabled={saving} onClick={onSave}>{saving ? "Menyimpan..." : "Simpan perubahan"}</ActionButton></> : <ActionButton variant="primary" icon={<ArrowRight size={15} />} size="sm" onClick={onEdit}>Lengkapi identitas</ActionButton>}
    />
  );
}