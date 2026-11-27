//================================================================
// apps\web\app\admin\konfigurasi\konfigurasi-tenant\MenusPage.tsx
//================================================================

"use client";

import { AlertCircle, ArrowLeft, Database, FolderTree, Loader2, Settings2 } from "lucide-react";
import { useRouter } from "next/navigation";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import { AdminPageHeader } from "@/components/company/admin";
import { useMenus } from "./hooks/useMenus";
import TenantMenuCard from "./components/TenantMenuCard";
import TenantMenuConfirmModal from "./components/TenantMenuConfirmModal";

export default function MenusPage() {
  const router = useRouter();
  const menus = useMenus();

  return (
    <div className="space-y-6 pb-6">
      <AdminPageHeader
        title="Konfigurasi Menu Tenant"
        subtitle="Atur menu dasar yang tersedia bagi seluruh Tenant. Menu bidang usaha ditambahkan sesuai bidang usaha masing-masing."
        icon={FolderTree}
        actions={
          <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={<Settings2 size={21} />}
          title="Menu Tenant Aktif"
          value={menus.config.menu_ids.length}
          description="Menu dasar yang digunakan Tenant"
          tone="success"
          variant="glass"
        />
        <SummaryCard
          icon={<FolderTree size={21} />}
          title="Menu Utama"
          value={menus.getChildren(null).length}
          description="Menu utama yang dipilih"
          tone="info"
          variant="glass"
        />
        <SummaryCard
          icon={<Database size={21} />}
          title="Master Menu"
          value={menus.masterMenus.length}
          description="Pilihan menu yang tersedia"
          tone="warning"
          variant="glass"
        />
      </div>

      {menus.errorMessage && (
        <GlassCard className="border-[var(--danger)]">
          <div role="alert" className="flex items-start gap-3 p-4">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-[var(--danger)]" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--fg)]">Konfigurasi belum berhasil diproses</p>
              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{menus.errorMessage}</p>
            </div>
          </div>
        </GlassCard>
      )}

      {menus.loading ? (
        <GlassCard>
          <div role="status" className="flex items-center justify-center gap-3 px-5 py-12 text-sm text-[var(--text-soft)]">
            <Loader2 size={18} className="animate-spin text-[var(--brand-primary)] motion-reduce:animate-none" />
            Memuat konfigurasi menu tenant…
          </div>
        </GlassCard>
      ) : <TenantMenuCard menus={menus} />}

      <TenantMenuConfirmModal
        open={menus.confirmOpen}
        onClose={menus.cancelConfirm}
        loading={menus.saving}
        actionType={menus.confirmAction}
        onConfirm={menus.confirmActionHandler}
      />
    </div>
  );
}
