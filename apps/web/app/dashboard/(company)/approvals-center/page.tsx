//==========================================================
//apps\web\app\dashboard\(company)\approvals-center\page.tsx
//==========================================================
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  ListChecks,
  Settings2,
  ShieldCheck,
  Workflow,
  XCircle,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import PageHeader from "@/components/ui/common/PageHeader";
import { useApprovals as useEngineApprovals } from "@/shared/base-features/approvals-center/hooks/useApprovals";
import { getApprovalEngineContext } from "@/shared/base-features/approvals-center/services/approval-engine.api";

type DashboardApprovalRow = {
  key: string;
  href: string;
  title: string;
  requester: string;
  createdAt: string;
};

const shortcuts = [
  {
    href: "/dashboard/approvals-center/workflow",
    title: "Daftar Pengajuan",
    description: "Tinjau pengajuan dan pantau tahapan persetujuannya.",
    icon: Workflow,
  },
  {
    href: "/dashboard/approvals-center/approval-config",
    title: "Konfigurasi Approval",
    description: "Atur cakupan approval untuk perusahaan.",
    icon: Settings2,
  },
];

export default function ApprovalCenterPage() {
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [contextLoading, setContextLoading] = useState(true);
  const [contextError, setContextError] = useState<string | null>(null);
  const engine = useEngineApprovals({ companyId, status: "ALL" });

  useEffect(() => {
    let mounted = true;

    getApprovalEngineContext()
      .then((context) => {
        if (mounted) setCompanyId(context.company_id || null);
      })
      .catch((error) => {
        if (mounted) {
          setContextError(
            error instanceof Error
              ? error.message
              : "Konteks perusahaan untuk Approval Engine tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (mounted) setContextLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const stats = engine.stats;
  const loading = contextLoading || engine.loading;
  const error = contextError || engine.error;

  const recentApprovals = useMemo<DashboardApprovalRow[]>(() => {
    return engine.approvals
      .filter((approval) => approval.status === "PENDING")
      .map((approval) => ({
        key: `engine-${approval.id}`,
        href: `/dashboard/approvals-center/workflow/${encodeURIComponent(approval.id)}`,
        title: approval.request_title || approval.menu_label || "Pengajuan approval",
        requester: approval.requester_name || "Pemohon",
        createdAt: approval.created_at,
      }))
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 5);
  }, [engine.approvals]);

  const reloadPending = () => {
    void engine.reload("ALL");
  };

  return (
    <div className="w-full space-y-6 pb-8">
      <PageHeader
        title="Ringkasan Approval"
        subtitle="Pantau pengajuan dan kelola proses persetujuan perusahaan dari satu tempat."
        badge="Approval Center"
        icon={ShieldCheck}
        gradient
      />

      <section aria-label="Statistik approval" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Menunggu" value={stats.pending} variant="warning" icon={<Clock3 />} size="sm" />
        <StatCard title="Disetujui" value={stats.approved} variant="success" icon={<CheckCircle2 />} size="sm" />
        <StatCard title="Ditolak" value={stats.rejected} variant="danger" icon={<XCircle />} size="sm" />
        <StatCard title="Total Pengajuan" value={stats.total} variant="info" icon={<ListChecks />} size="sm" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,1fr)]">
        <GlassCard className="overflow-hidden p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--fg)]">Perlu ditinjau</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Pengajuan terbaru yang masih menunggu keputusan.</p>
            </div>
            <button
              type="button"
              onClick={reloadPending}
              disabled={loading}
              className="rounded-xl border border-[var(--border-soft)] px-3 py-2 text-xs font-semibold text-[var(--fg)] transition hover:bg-[var(--surface-soft)] disabled:opacity-50"
            >
              {loading ? "Memuat…" : "Muat ulang"}
            </button>
          </div>

          {error ? (
            <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-500" role="alert">
              <p>{error}</p>
              <button type="button" onClick={reloadPending} className="mt-2 font-semibold underline">
                Coba lagi
              </button>
            </div>
          ) : loading ? (
            <div className="mt-5 space-y-3" aria-label="Memuat pengajuan" aria-busy="true">
              {[1, 2, 3].map((item) => <div key={item} className="h-[68px] animate-pulse rounded-xl bg-[var(--surface-soft)]" />)}
            </div>
          ) : recentApprovals.length ? (
            <div className="mt-4 divide-y divide-[var(--border-soft)]">
              {recentApprovals.map((approval) => (
                <Link
                  key={approval.key}
                  href={approval.href}
                  className="flex items-center justify-between gap-4 py-4 transition hover:bg-[var(--surface-soft)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--fg)]">
                      {approval.title}
                    </p>
                    <p className="mt-1 truncate text-xs text-[var(--text-soft)]">
                      {approval.requester}
                      {approval.createdAt ? ` · ${new Date(approval.createdAt).toLocaleDateString("id-ID")}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-600">Menunggu</span>
                </Link>
              ))}
              <Link href="/dashboard/approvals-center/workflow" className="flex items-center justify-center gap-2 py-4 text-sm font-semibold text-[var(--brand-primary)] hover:opacity-80">
                Buka semua pengajuan <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-[var(--border-soft)] px-5 py-10 text-center">
              <CheckCircle2 className="mx-auto text-emerald-500" size={30} />
              <p className="mt-3 text-sm font-semibold text-[var(--fg)]">Tidak ada pengajuan yang menunggu</p>
              <p className="mt-1 text-xs text-[var(--text-soft)]">Pengajuan baru akan muncul di sini saat membutuhkan persetujuan.</p>
            </div>
          )}
        </GlassCard>

        <GlassCard className="p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--fg)]">Akses cepat</h2>
          <p className="mt-1 text-sm text-[var(--text-soft)]">Pilih bagian approval yang ingin Anda kelola.</p>
          <div className="mt-4 space-y-2">
            {shortcuts.map(({ href, title, description, icon: Icon }) => (
              <Link key={title} href={href} className="group flex items-start gap-3 rounded-xl border border-[var(--border-soft)] p-3.5 transition hover:border-[var(--brand-primary)]/40 hover:bg-[var(--surface-soft)]">
                <span className="rounded-lg bg-[var(--surface-soft)] p-2 text-[var(--brand-primary)]"><Icon size={18} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[var(--fg)]">{title}</span>
                  <span className="mt-1 block text-xs leading-5 text-[var(--text-soft)]">{description}</span>
                </span>
                <ArrowRight className="mt-1 shrink-0 text-[var(--text-soft)] transition group-hover:translate-x-0.5" size={16} />
              </Link>
            ))}
          </div>
        </GlassCard>
      </section>
    </div>
  );
}
