"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ArrowLeft, Clock3, Laptop, LockKeyhole, ShieldCheck, XCircle } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import { useAdminSettingsModuleAccess } from "../../hooks/useAdminSettingsModuleAccess";
import { useAdminSecurity } from "../hooks/useAdminSecurity";
import type { AdminLoginActivity, AdminSecurityPagination, AdminSecuritySession } from "../types/admin-security.types";
import { formatAdminSecurityTimestamp } from "../utils/admin-security.format";

export default function AdminSecurityPage() {
  const router = useRouter();
  const access = useAdminSettingsModuleAccess();
  const [sessionsPage, setSessionsPage] = useState(1);
  const [loginPage, setLoginPage] = useState(1);
  const { overview, loading, error, revokingId, revoke } = useAdminSecurity(sessionsPage, loginPage);
  const [section, setSection] = useState<"sessions" | "login">("sessions");
  const [pendingSession, setPendingSession] = useState<AdminSecuritySession | null>(null);
  const [notice, setNotice] = useState("");

  const activeSessions = overview?.sessions ?? [];
  const loginRows = overview?.login_activity ?? [];
  const sessionPagination = overview?.pagination.sessions;
  const loginPagination = overview?.pagination.login_activity;
  const renderPagination = (
    pagination: AdminSecurityPagination | undefined,
    onPageChange: (page: number) => void,
    label: string,
  ) => pagination && pagination.total > pagination.limit ? (
    <tr>
      <td colSpan={5} className="border-t border-[var(--border-soft)] px-3 py-2">
        <div className="flex items-center justify-between gap-3 text-xs text-[var(--text-soft)]">
          <span>Halaman {pagination.page} dari {pagination.page_count} · {pagination.total.toLocaleString("id-ID")} {label}</span>
          <div className="flex gap-2">
            <ActionButton size="xs" variant="outline" disabled={pagination.page <= 1 || loading} onClick={() => onPageChange(pagination.page - 1)}>‹</ActionButton>
            <ActionButton size="xs" variant="outline" disabled={pagination.page >= pagination.page_count || loading} onClick={() => onPageChange(pagination.page + 1)}>›</ActionButton>
          </div>
        </div>
      </td>
    </tr>
  ) : undefined;
  const sessionColumns: DataTableColumn<AdminSecuritySession>[] = [
    { key: "admin_name", label: "Administrator", width: 190, headerClassName: "!pl-5 sm:!pl-6", cellClassName: "!pl-5 sm:!pl-6", render: (row) => <div><p className="font-semibold">{row.admin_name}</p><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">{row.email}</p></div> },
    { key: "device", label: "Perangkat", render: (row) => <span className="block truncate text-xs" title={row.user_agent ?? ""}>{row.user_agent || "Informasi perangkat tidak tersedia"}</span> },
    { key: "ip_address", label: "IP", width: 130, render: (row) => <span className="font-mono text-[11px]">{row.ip_address || "—"}</span> },
    { key: "last_seen_at", label: "Aktivitas terakhir", width: 170, render: (row) => <span className="text-xs">{formatAdminSecurityTimestamp(row.last_seen_at)}</span> },
    { key: "action", label: "Aksi", align: "center", width: 120, headerClassName: "!pr-5 sm:!pr-6", cellClassName: "!pr-5 sm:!pr-6", render: (row) => row.is_current
      ? <span className="rounded-full bg-[var(--success)]/10 px-2 py-1 text-[10px] font-bold text-[var(--success)]">Sesi ini</span>
            : row.can_revoke
        ? <ActionButton size="xs" variant="danger" icon={XCircle} disabled={Boolean(revokingId)} onClick={() => setPendingSession(row)}>Akhiri</ActionButton>
        : <span className="text-[10px] text-[var(--text-soft)]">—</span> },
  ];
  const loginColumns: DataTableColumn<AdminLoginActivity>[] = [
    { key: "attempted_at", label: "Waktu", width: 170, headerClassName: "!pl-5 sm:!pl-6", cellClassName: "!pl-5 sm:!pl-6", render: (row) => <span className="text-xs">{formatAdminSecurityTimestamp(row.attempted_at)}</span> },
    { key: "admin_name", label: "Akun", render: (row) => <div><p className="font-semibold">{row.admin_name}</p><p className="text-[10px] text-[var(--text-soft)]">{row.email_snapshot}</p></div> },
    { key: "succeeded", label: "Hasil", align: "center", width: 115, render: (row) => <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${row.succeeded ? "bg-[var(--success)]/10 text-[var(--success)]" : "bg-[var(--danger)]/10 text-[var(--danger)]"}`}>{row.succeeded ? "Berhasil" : "Gagal"}</span> },
    { key: "failure_reason", label: "Keterangan", render: (row) => <span className="text-xs">{row.succeeded ? "Login berhasil" : row.failure_reason || "Autentikasi gagal"}</span> },
    { key: "ip_address", label: "IP", width: 130, headerClassName: "!pr-5 sm:!pr-6", cellClassName: "!pr-5 sm:!pr-6", render: (row) => <span className="font-mono text-[11px]">{row.ip_address || "—"}</span> },
  ];

  const confirmRevoke = async () => {
    if (!pendingSession) return;
    const success = await revoke(pendingSession.session_id);
    if (success) {
      setNotice(`Sesi ${pendingSession.admin_name} telah diakhiri.`);
      setPendingSession(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Keamanan Admin"
        subtitle="Pantau sesi aktif dan aktivitas login administrator sesuai cakupan akses."
        icon={LockKeyhole}
        actions={<div className="flex flex-wrap justify-end gap-2">
          <ActionButton variant="outline" size="sm" icon={ShieldCheck} onClick={() => router.push("/admin/settings/keamanan/access-rules")}>Aturan Akses</ActionButton>
          <ActionButton variant="outline" size="sm" icon={ArrowLeft} onClick={() => router.push("/admin/settings")}>Kembali</ActionButton>
        </div>}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryCard icon={<Laptop size={20} />} title="Sesi aktif" value={loading ? "…" : (sessionPagination?.total ?? 0).toLocaleString("id-ID")} description="Administrator dalam cakupan Anda" tone="info" variant="glass" />
        <SummaryCard icon={<ShieldCheck size={20} />} title="Login berhasil" value={loading ? "…" : (overview?.summary.successful_logins ?? 0).toLocaleString("id-ID")} description="Sesuai cakupan administrator" tone="success" variant="glass" />
        <SummaryCard icon={<Activity size={20} />} title="Login gagal" value={loading ? "…" : (overview?.summary.failed_logins ?? 0).toLocaleString("id-ID")} description="Perlu ditinjau bila berulang" tone="warning" variant="glass" />
      </div>

      {notice && <div role="status" className="rounded-xl border border-[var(--success)]/20 bg-[var(--success)]/10 px-4 py-3 text-sm text-[var(--success)]">{notice}</div>}
      {error && <div role="alert" className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/10 px-4 py-3 text-sm text-[var(--danger)]">{error}{error.toLowerCase().includes("does not exist") && <span className="mt-1 block">Jalankan `admin-settings-operational.sql` pada database terlebih dahulu.</span>}</div>}

      {access !== "allowed" ? (
        <GlassCard mode="glass" className="p-5 text-center text-sm text-[var(--text-soft)]">{access === "checking" ? "Memeriksa hak akses…" : "Role Anda belum memiliki izin baca Keamanan Admin."}</GlassCard>
      ) : (
        <div className="space-y-4">
          <GlassCard mode="glass" className="p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
                  <LockKeyhole size={17} />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[var(--fg)]">Aktivitas keamanan</h2>
                  <p className="mt-1 text-xs text-[var(--text-soft)]">Sesi Admin dicatat terpisah dari sesi pengguna marketplace.</p>
                </div>
              </div>
              <SegmentedControl<"sessions" | "login">
                size="sm"
                ariaLabel="Jenis aktivitas keamanan"
                value={section}
                onChange={setSection}
                className="sm:w-[360px]"
                options={[
                  { value: "sessions", label: "Sesi aktif", icon: <Laptop size={15} /> },
                  { value: "login", label: "Riwayat login", icon: <Clock3 size={15} /> },
                ]}
              />
            </div>
          </GlassCard>
          {section === "sessions" ? (
            <DataTable columns={sessionColumns} data={activeSessions} getRowKey={(row) => row.session_id} loading={loading} minWidth={900} emptyText="Tidak ada sesi aktif pada cakupan ini." headerVariant="theme" stickyHeader footer={renderPagination(sessionPagination, setSessionsPage, "sesi")} />
          ) : (
            <DataTable columns={loginColumns} data={loginRows} getRowKey={(row) => row.id} loading={loading} minWidth={850} emptyText="Belum ada aktivitas login pada cakupan ini." headerVariant="theme" stickyHeader footer={renderPagination(loginPagination, setLoginPage, "aktivitas login")} />
          )}
        </div>
      )}

      <BaseModal
        open={Boolean(pendingSession)}
        onClose={() => setPendingSession(null)}
        title="Akhiri sesi administrator?"
        subtitle={pendingSession?.admin_name}
        icon={<LockKeyhole size={20} />}
        footer={<div className="flex gap-3"><ActionButton className="flex-1" variant="outline" onClick={() => setPendingSession(null)}>Batal</ActionButton><ActionButton className="flex-1" variant="danger" loading={Boolean(revokingId)} onClick={() => void confirmRevoke()}>Akhiri Sesi</ActionButton></div>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">Administrator tersebut akan diminta masuk kembali pada perangkat ini. Aksi ini tidak menghapus riwayat login.</p>
      </BaseModal>
    </div>
  );
}
