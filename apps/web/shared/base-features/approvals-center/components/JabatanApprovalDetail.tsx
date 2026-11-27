"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { BriefcaseBusiness, ListChecks, ShieldCheck } from "lucide-react";

import axios from "@/lib/axios";
import EmptyState from "@/components/ui/common/EmptyState";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

type JabatanApprovalData = {
  name?: string | null;
  description?: string | null;
  tugas_utama?: Array<{ id?: string; description?: string | null }>;
  tanggung_jawab?: Array<{ id?: string; description?: string | null }>;
};

function unwrap(payload: any) {
  return payload?.data?.data ?? payload?.data ?? payload;
}

export default function JabatanApprovalDetail({ jabatanId }: { jabatanId: string }) {
  const [data, setData] = useState<JabatanApprovalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    axios.get(`/company-hrd/jabatan/${encodeURIComponent(jabatanId)}`)
      .then((response) => { if (active) setData(unwrap(response.data)); })
      .catch((requestError) => {
        if (active) setError(requestError?.response?.data?.message || "Rincian Jabatan belum dapat dimuat.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [jabatanId]);

  if (loading) return <GlassCard className="h-40 animate-pulse bg-[var(--surface-soft)]" />;
  if (error || !data) {
    return <GlassCard className="p-5"><EmptyState variant="compact" icon={<BriefcaseBusiness size={24} />} title="Rincian Jabatan belum tersedia" description={error || "Data Jabatan tidak ditemukan."} /></GlassCard>;
  }

  const tasks = data.tugas_utama ?? [];
  const responsibilities = data.tanggung_jawab ?? [];
  return (
    <section className="space-y-3" aria-label="Rincian pengajuan Jabatan">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <SummaryCard icon={BriefcaseBusiness} title="Jabatan" value={data.name || "Jabatan"} tone="info" variant="glass" iconStyle="soft" />
        <SummaryCard icon={ListChecks} title="Tugas Utama" value={tasks.length} tone="warning" variant="glass" iconStyle="soft" />
        <SummaryCard icon={ShieldCheck} title="Tanggung Jawab" value={responsibilities.length} tone="success" variant="glass" iconStyle="soft" />
      </div>
      {data.description && <GlassCard className="p-4"><p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-soft)]">Ringkasan Jabatan</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--fg)]">{data.description}</p></GlassCard>}
      <div className="grid gap-3 lg:grid-cols-2">
        <ListPanel title="Tugas Utama" icon={<ListChecks size={17} />} rows={tasks} empty="Belum ada tugas utama yang dicantumkan." />
        <ListPanel title="Tanggung Jawab" icon={<ShieldCheck size={17} />} rows={responsibilities} empty="Belum ada tanggung jawab yang dicantumkan." />
      </div>
    </section>
  );
}

function ListPanel({ title, icon, rows, empty }: { title: string; icon: ReactNode; rows: Array<{ id?: string; description?: string | null }>; empty: string }) {
  return (
    <GlassCard className="space-y-3 p-4 sm:p-5">
      <div className="flex items-center gap-2 text-[var(--brand-primary)]">{icon}<h3 className="text-sm font-bold text-[var(--fg)]">{title}</h3></div>
      {rows.length ? <ol className="space-y-2">{rows.map((row, index) => <li key={row.id || index} className="flex gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg)] px-3 py-2.5"><span className="text-xs font-bold tabular-nums text-[var(--brand-primary)]">{index + 1}.</span><p className="text-xs leading-5 text-[var(--fg)]">{row.description || "—"}</p></li>)}</ol> : <EmptyState variant="compact" title={empty} />}
    </GlassCard>
  );
}
