//=======================================================================
//apps\web\app\admin\konfigurasi\role-permissions\RolePermissionsPage.tsx
//=======================================================================
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  ListChecks,
  Loader2,
  Save,
  ShieldCheck,
  Users,
} from "lucide-react";
import AdminGuard from "../../adminGuard";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import SectionTitle from "@/components/ui/common/SectionTitle";
import RolePermissionStatistics from "./components/RolePermissionStatistics";
import RolePermissionSummaryList from "./components/RolePermissionSummaryList";
import RolePermissionTree from "./components/RolePermissionTree";
import useRolePermissions from "./hooks/useRolePermissions";
import useRolePermissionSummary from "./hooks/useRolePermissionSummary";
import type { RolePermissionSummary } from "./types/rolePermissions.types";

function LoadingPermissions({ message }: { message: string }) {
  return (
    <GlassCard className="flex min-h-40 items-center justify-center gap-2">
      <div role="status" className="flex items-center gap-2 text-sm text-[var(--text-soft)]">
        <Loader2 size={18} aria-hidden="true" className="animate-spin text-[var(--primary)]" />
        {message}
      </div>
    </GlassCard>
  );
}

function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <GlassCard className="space-y-3 p-5">
      <p role="alert" className="text-sm text-[var(--danger)]">{message}</p>
      <ActionButton variant="outline" size="sm" onClick={onRetry}>Muat Ulang</ActionButton>
    </GlassCard>
  );
}

type EditorProps = {
  role: RolePermissionSummary;
  onBack: () => void;
  onRefreshSummary: () => void;
};

function RolePermissionEditor({ role, onBack, onRefreshSummary }: EditorProps) {
  const permissions = useRolePermissions(role.role_id);
  const [dialog, setDialog] = useState<"save" | "leave" | null>(null);
  const { addedCount, removedCount, saving } = permissions;
  const hasChanges = addedCount + removedCount > 0;
  const changeDescription = `${addedCount} hak akses diberikan · ${removedCount} hak akses dicabut`;

  function goBack() {
    if (hasChanges) setDialog("leave");
    else onBack();
  }

  async function confirmSave() {
    await permissions.saveConfiguration();
    setDialog(null);
    onRefreshSummary();
  }

  return (
    <>
      <PageHeader
        title={role.role_name}
        subtitle="Tentukan tindakan yang boleh dilakukan role ini pada setiap menu dan fitur."
        icon={ShieldCheck}
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={goBack} disabled={saving}>Daftar Role</ActionButton>}
      />

      {permissions.loading ? (
        <LoadingPermissions message="Memuat hak akses role..." />
      ) : permissions.loadError ? (
        <LoadError message="Hak akses role gagal dimuat." onRetry={permissions.retryLoad} />
      ) : (
        <>
          <RolePermissionStatistics totalCount={permissions.totalCount} assignedCount={permissions.assignedCount} />
          <SectionTitle
            title="Hak Akses per Level Menu"
            subtitle="Buka level dan pilih menu untuk mengatur tindakan role."
            icon={<ListChecks size={21} className="mt-0.5 text-[var(--primary)]" />}
            className="!mb-0"
            divider={false}
          />

          {permissions.groups.length > 0 ? (
            <RolePermissionTree
              groups={permissions.groups}
              assigned={permissions.assigned}
              onChange={permissions.setPermissions}
              disabled={saving}
            />
          ) : (
            <GlassCard className="p-6">
              <EmptyState title="Belum Ada Hak Akses" description="Tindakan yang tersedia akan muncul pada level menunya." />
            </GlassCard>
          )}

          {permissions.saveError && (
            <p role="alert" className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger)]/5 p-4 text-sm text-[var(--danger)]">
              {permissions.saveError}
            </p>
          )}

          {permissions.groups.length > 0 && (
            <StickyActionCard
              icon={hasChanges ? <Save size={18} /> : <CheckCircle2 size={18} />}
              title={saving ? "Menyimpan perubahan" : hasChanges ? "Perubahan belum disimpan" : "Konfigurasi tersimpan"}
              description={hasChanges ? changeDescription : "Pilihan hak akses saat ini sudah tersimpan."}
              action={
                <ActionButton icon={Save} disabled={!hasChanges || saving} loading={saving} onClick={() => setDialog("save")}>
                  Simpan Perubahan
                </ActionButton>
              }
            />
          )}
        </>
      )}

      <BaseModal
        open={dialog !== null}
        role="alertdialog"
        title={dialog === "leave" ? "Buang perubahan?" : "Simpan perubahan hak akses?"}
        size="sm"
        closeOnEsc={!saving}
        closeOnOverlay={!saving}
        onClose={() => { if (!saving) setDialog(null); }}
        footer={
          <>
            <ActionButton variant="outline" disabled={saving} onClick={() => setDialog(null)}>Batal</ActionButton>
            {dialog === "leave" ? (
              <ActionButton variant="danger" onClick={onBack}>Buang Perubahan</ActionButton>
            ) : (
              <ActionButton icon={Save} disabled={saving || !hasChanges} loading={saving} onClick={confirmSave}>Simpan</ActionButton>
            )}
          </>
        }
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">
          {dialog === "leave"
            ? "Perubahan hak akses yang belum disimpan akan dibuang saat kembali ke daftar role."
            : `Terapkan perubahan hak akses untuk ${role.role_name}. ${changeDescription}.`}
        </p>
      </BaseModal>
    </>
  );
}

function RolePermissionsContent() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<RolePermissionSummary | null>(null);
  const overview = useRolePermissionSummary();
  const pageStart = useRef<HTMLDivElement>(null);
  const hasInteracted = useRef(false);

  useEffect(() => {
    if (!hasInteracted.current) return;

    pageStart.current?.focus({ preventScroll: true });
    pageStart.current?.scrollIntoView({ block: "start" });
  }, [selectedRole]);

  function selectRole(role: RolePermissionSummary) {
    hasInteracted.current = true;
    setSelectedRole(role);
  }

  return (
    <div ref={pageStart} tabIndex={-1} className="scroll-mt-4 space-y-6 pb-24 outline-none">
      {selectedRole ? (
        <RolePermissionEditor
          key={selectedRole.role_id}
          role={selectedRole}
          onBack={() => setSelectedRole(null)}
          onRefreshSummary={overview.reload}
        />
      ) : (
        <>
          <PageHeader
            title="Hak Akses Role"
            subtitle="Tentukan tindakan yang boleh dilakukan setiap role pada menu dan fitur."
            icon={ShieldCheck}
            actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/admin/konfigurasi")}>Kembali</ActionButton>}
          />

          {overview.loading ? (
            <LoadingPermissions message="Memuat daftar role..." />
          ) : overview.error ? (
            <LoadError message="Daftar role gagal dimuat." onRetry={overview.reload} />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <SummaryCard icon={<Users size={21} />} title="Total Role" value={overview.summary.length} description="Semua role yang terdaftar" />
                <SummaryCard icon={<CheckCircle2 size={21} />} title="Role Aktif" value={overview.summary.filter((role) => role.is_active).length} description="Role dengan status aktif" tone="success" />
                <SummaryCard icon={<KeyRound size={21} />} title="Role dengan Hak Akses" value={overview.summary.filter((role) => role.assigned_permissions > 0).length} description="Role yang sudah memiliki tindakan" />
              </div>
              <RolePermissionSummaryList
                roles={overview.filteredSummary}
                search={overview.search}
                onSearchChange={overview.setSearch}
                onSelectRole={selectRole}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}

export default function RolePermissionsPage() {
  return (
    <AdminGuard>
      <RolePermissionsContent />
    </AdminGuard>
  );
}
