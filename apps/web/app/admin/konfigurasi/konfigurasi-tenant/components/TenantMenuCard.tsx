//===========================================================================
// apps\web\app\admin\konfigurasi\konfigurasi-tenant\components\TenantMenuCard.tsx
//===========================================================================

"use client";

import { useId, useState } from "react";
import { CheckCircle2, FolderTree, Plus, Save } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import AddMenuForm from "./AddMenuForm";
import MenuChildren from "./MenuChildren";
import type { TenantMenuCardProps } from "../types/menu.types";

export default function TenantMenuCard({ menus }: TenantMenuCardProps) {
  const headingId = useId();
  const [open, setOpen] = useState(true);
  const [adding, setAdding] = useState(false);
  const rootMenus = menus.getChildren(null);
  const hasChanges = menus.isDirty();
  const canSave = hasChanges && !menus.loading && !menus.saving;
  const StatusIcon = hasChanges || menus.saving ? Save : CheckCircle2;
  const statusTitle = menus.saving
    ? "Menyimpan konfigurasi"
    : hasChanges ? "Perubahan belum disimpan" : "Tidak ada perubahan";
  const statusDescription = menus.saving
    ? "Mohon tunggu hingga proses penyimpanan selesai."
    : hasChanges
      ? "Simpan perubahan untuk memperbarui konfigurasi menu tenant."
      : "Konfigurasi sesuai data tersimpan. Tombol Simpan aktif setelah ada perubahan.";

  return (
    <section aria-labelledby={headingId} className="relative w-full space-y-4">
      <GlassCard className="overflow-hidden">
        <header className="relative overflow-hidden border-b border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-4 sm:px-5">
          <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full bg-[var(--brand-primary-soft)] blur-3xl" />
          <div className="relative flex items-center gap-2.5">
            <IconAction
              variant={open ? "chevron-down" : "chevron-right"}
              size="sm"
              title={open ? "Tutup Menu Tenant" : "Buka Menu Tenant"}
              onClick={() => setOpen((current) => !current)}
            />
            <RowActionMenu actions={[{
              label: "Tambah Menu",
              icon: <Plus size={16} />,
              onClick: () => {
                if (menus.loading || menus.saving) return;
                setOpen(true);
                setAdding(true);
              },
            }]} />
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--card)] text-[var(--brand-primary)] shadow-sm">
              <FolderTree size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id={headingId} className="text-sm font-semibold text-[var(--fg)]">Struktur Menu Tenant</h2>
              <p className="mt-1 text-xs text-[var(--text-soft)]">
                {rootMenus.length} menu utama · {menus.config.menu_ids.length} menu aktif
              </p>
            </div>
          </div>
        </header>

        {open && (
          <div className="space-y-4 bg-[var(--card)] px-4 py-4 sm:px-5">
            {adding && <AddMenuForm parentId={null} menus={menus} onClose={() => setAdding(false)} />}
            <MenuChildren parentId={null} menus={menus} />
            {rootMenus.length === 0 && !adding && (
              <div className="rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)] px-5 py-10 text-center">
                <FolderTree size={26} aria-hidden="true" className="mx-auto text-[var(--brand-primary)]" />
                <p className="mt-3 text-sm font-semibold text-[var(--fg)]">Belum ada Menu Tenant</p>
                <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-[var(--text-soft)]">
                  Tambahkan menu level 2 sebagai menu utama melalui tombol tambah pada header card.
                </p>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      <StickyActionCard
        className="w-full"
        icon={<StatusIcon size={18} />}
        title={statusTitle}
        description={statusDescription}
        actions={
          <ActionButton size="sm" icon={Save} loading={menus.saving} disabled={!canSave} onClick={menus.requestSave}>
            Simpan
          </ActionButton>
        }
      />
    </section>
  );
}
