//==============================================================================
//apps\web\shared\base-features\pengaturan\security\components\SecuritySettingsPage.tsx
//==============================================================================
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ArrowLeft, Clock3, Laptop, LockKeyhole, ShieldCheck, XCircle } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import { useBusinessSecurity } from "../hooks/useBusinessSecurity";
import type { BusinessLoginActivity, BusinessSecurityScope, BusinessSecuritySession, SecurityPagination } from "../types/security.types";
import { describeSecurityDevice, formatSecurityTimestamp } from "../utils/security.format";

type Section = "sessions" | "login";

export default function SecuritySettingsPage({
  scope,
  contextId,
  backHref,
  accessRulesHref,
}: {
  scope: BusinessSecurityScope;
  contextId?: string;
  backHref?: string;
  accessRulesHref?: string;
}) {
  const router = useRouter();
  const [sessionsPage, setSessionsPage] = useState(1);
  const [loginPage, setLoginPage] = useState(1);
  const [section, setSection] = useState<Section>("sessions");
  const [pendingSession, setPendingSession] = useState<BusinessSecuritySession | null>(null);
  const [notice, setNotice] = useState("");
  const { overview, loading, error, revokingId, revoke } = useBusinessSecurity(scope, contextId, sessionsPage, loginPage);
  const sessions = overview?.sessions ?? [];
  const loginRows = overview?.login_activity ?? [];
  const sessionPagination = overview?.pagination.sessions;
  const loginPagination = overview?.pagination.login_activity;
  const title = scope === "company" ? "Keamanan Company" : "Keamanan Tenant";

  const paginationFooter = (
    pagination: SecurityPagination | undefined,
    onPageChange: (page: number) => void,
    label: string,
    columns: number,
  ) => pagination && pagination.total > pagination.limit ? (
    <tr>
      <td colSpan={columns} className="border-t border-[var(--border-soft)] px-3 py-2">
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

  const sessionColumns: DataTableColumn<BusinessSecuritySession>[] = [
    { key: "user_name", label: "Pengguna", width: 190, headerClassName: "!pl-5 sm:!pl-6", cellClassName: "!pl-5 sm:!pl-6", render: (row) => <div><p className="font-semibold">{row.user_name}</p><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">{row.email}</p></div> },
    { key: "device", label: "Perangkat", render: (row) => <span className="block truncate text-xs" title={row.user_agent ?? ""}>{describeSecurityDevice(row.user_agent)}</span> },
    { key: "ip_address", label: "IP", width: 130, render: (row) => <span className="font-mono text-[11px]">{row.ip_address || "—"}</span> },
    { key: "last_seen_at", label: "Aktivitas terakhir", width: 170, render: (row) => <span className="text-xs">{formatSecurityTimestamp(row.last_seen_at)}</span> },
    { key: "action", label: "Aksi", align: "center", width: 120, headerClassName: "!pr-5 sm:!pr-6", cellClassName: "!pr-5 sm:!pr-6", render: (row) => row.is_current
      ? <span className="rounded-full bg-[var(--success)]/10 px-2 py-1 text-[10px] font-bold text-[var(--success)]">Sesi ini</span>
      : row.can_revoke
        ? <ActionButton size="xs" variant="danger" icon={XCircle} disabled={Boolean(revokingId)} onClick={() => setPendingSession(row)}>Akhiri</ActionButton>
        : <span className="text-[10px] text-[var(--text-soft)]">—</span> },
  ];
  const loginColumns: DataTableColumn<BusinessLoginActivity>[] = [
    { key: "attempted_at", label: "Waktu", width: 170, headerClassName: "!pl-5 sm:!pl-6", cellClassName: "!pl-5 sm:!pl-6", render: (row) => <span className="text-xs">{formatSecurityTimestamp(row.attempted_at)}</span> },
    { key: "user_name", label: "Akun", render: (row) => <div><p className="font-semibold">{row.user_name}</p><p className="text-[10px] text-[var(--text-soft)]">{row.email_snapshot}</p></div> },
    { key: "succeeded", label: "Hasil", align: "center", width: 115, render: (row) => <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${row.succeeded ? "bg-[var(--success)]/10 text-[var(--success)]" : "bg-[var(--danger)]/10 text-[var(--danger)]"}`}>{row.succeeded ? "Berhasil" : "Gagal"}</span> },
    { key: "failure_reason", label: "Keterangan", render: (row) => <span className="text-xs">{row.succeeded ? "Login berhasil" : row.failure_reason || "Autentikasi gagal"}</span> },
    { key: "ip_address", label: "IP", width: 130, headerClassName: "!pr-5 sm:!pr-6", cellClassName: "!pr-5 sm:!pr-6", render: (row) => <span className="font-mono text-[11px]">{row.ip_address || "—"}</span> },
  ];

  const confirmRevoke = async () => {
    if (!pendingSession) return;
    const selected = pendingSession;
    if (await revoke(selected.session_id)) {
      setNotice(`Sesi ${selected.user_name} telah diakhiri.`);
      setPendingSession(null);
    }
  };

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader
        title={title}
        subtitle="Pantau sesi anggota dan aktivitas login pada bisnis ini."
        icon={<LockKeyhole size={21} />}
        gradient
        actions={<div className="flex flex-wrap justify-end gap-2">
          {accessRulesHref && <ActionButton variant="outline" size="sm" icon={ShieldCheck} onClick={() => router.push(accessRulesHref)}>Aturan Akses</ActionButton>}
          <ActionButton variant="outline" size="sm" icon={ArrowLeft} onClick={() => backHref ? router.push(backHref) : router.back()}>Kembali</ActionButton>
        </div>}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryCard icon={<Laptop size={19} />} title="Sesi aktif" value={loading ? "…" : (sessionPagination?.total ?? 0).toLocaleString("id-ID")} description="Anggota pada bisnis ini" tone="info" variant="glass" />
        <SummaryCard icon={<ShieldCheck size={19} />} title="Login berhasil" value={loading ? "…" : (overview?.summary.successful_logins ?? 0).toLocaleString("id-ID")} description="Aktivitas login tercatat" tone="success" variant="glass" />
        <SummaryCard icon={<Activity size={19} />} title="Login gagal" value={loading ? "…" : (overview?.summary.failed_logins ?? 0).toLocaleString("id-ID")} description="Tinjau jika terjadi berulang" tone="warning" variant="glass" />
      </div>

      {notice && <div role="status" className="rounded-xl border border-[var(--success)]/20 bg-[var(--success)]/10 px-4 py-3 text-sm text-[var(--success)]">{notice}</div>}
      {error && <div role="alert" className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/10 px-4 py-3 text-sm text-[var(--danger)]">
        {error}
        {error.toLowerCase().includes("does not exist") && <span className="mt-1 block">Jalankan `business-security.sql` pada database terlebih dahulu, lalu masuk kembali agar sesi mulai tercatat.</span>}
      </div>}

      <div className="space-y-4">
        <GlassCard mode="glass" className="p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><LockKeyhole size={17} /></span>
              <div>
                <h2 className="text-sm font-bold">Aktivitas keamanan</h2>
                <p className="mt-1 text-xs text-[var(--text-soft)]">Data dibatasi pada anggota dan konteks bisnis yang Anda kelola.</p>
              </div>
            </div>
            <SegmentedControl<Section>
              size="sm" ariaLabel="Jenis aktivitas keamanan" value={section} onChange={setSection} className="sm:w-[360px]"
              options={[
                { value: "sessions", label: "Sesi aktif", icon: <Laptop size={15} /> },
                { value: "login", label: "Riwayat login", icon: <Clock3 size={15} /> },
              ]}
            />
          </div>
        </GlassCard>
        {section === "sessions" ? (
          <DataTable columns={sessionColumns} data={sessions} getRowKey={(row) => row.session_id} loading={loading} minWidth={900} emptyText="Belum ada sesi yang tercatat. Anggota perlu masuk kembali setelah pengaturan keamanan dipasang." headerVariant="theme" stickyHeader footer={paginationFooter(sessionPagination, setSessionsPage, "sesi", sessionColumns.length)} />
        ) : (
          <DataTable columns={loginColumns} data={loginRows} getRowKey={(row) => row.id} loading={loading} minWidth={850} emptyText="Belum ada aktivitas login pada bisnis ini." headerVariant="theme" stickyHeader footer={paginationFooter(loginPagination, setLoginPage, "aktivitas login", loginColumns.length)} />
        )}
      </div>

      <BaseModal
        open={Boolean(pendingSession)} onClose={() => setPendingSession(null)}
        title="Akhiri sesi anggota?" subtitle={pendingSession?.user_name}
        icon={<LockKeyhole size={20} />}
        footer={<div className="flex gap-3"><ActionButton className="flex-1" variant="outline" onClick={() => setPendingSession(null)}>Batal</ActionButton><ActionButton className="flex-1" variant="danger" loading={Boolean(revokingId)} onClick={() => void confirmRevoke()}>Akhiri Sesi</ActionButton></div>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">Sesi ini akan dicabut dari server. Pengguna harus masuk kembali pada perangkat tersebut. Riwayat login tetap tersimpan.</p>
      </BaseModal>
    </div>
  );
}
