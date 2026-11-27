//=============================================================================================================
//apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\domains\AssetMaintenanceDetail.tsx
//=============================================================================================================
"use client";

import { useEffect, useState } from "react";
import { CalendarDays, CircleDollarSign, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import axios from "@/lib/axios";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import type { AssetMaintenanceApprovalDetail } from "../../../types/approval.types";

const currency = (value: unknown) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value) || 0);
const dateLabel = (value?: string | null) => value ? new Date(value.slice(0, 10) + "T00:00:00").toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" }) : "—";

export default function AssetMaintenanceDetail({ entityId }: { entityId: string }) {
  const [row, setRow] = useState<AssetMaintenanceApprovalDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    axios.get("/assets/maintenance/" + entityId)
      .then(({ data }) => { if (active) setRow(data?.data ?? null); })
      .catch(() => { if (active) setRow(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [entityId]);

  if (loading) return <GlassCard className="p-5 text-sm text-[var(--text-soft)]">Memuat rincian perawatan aset…</GlassCard>;
  if (!row) return <EmptyState title="Rincian perawatan tidak tersedia" description="Data pekerjaan perawatan tidak ditemukan atau tidak dapat diakses." />;

  const maintenanceType = row.maintenance_type === "preventive" ? "Preventif" : "Perbaikan korektif";
  return <GlassCard className="space-y-4 p-4 sm:p-5">
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Wrench size={18} /></span>
      <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--primary)]">{maintenanceType}</p><h3 className="mt-1 text-lg font-bold text-[var(--fg)]">{row.title}</h3><p className="mt-1 text-sm text-[var(--text-soft)]">{row.asset?.nama_aset || "Aset"}</p></div>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      <Info icon={CalendarDays} label="Jadwal" value={dateLabel(row.scheduled_date)} />
      <Info icon={CircleDollarSign} label="Estimasi Biaya" value={currency(row.estimated_cost)} />
      <Info icon={Wrench} label="PIC / Vendor" value={row.assigned_to || "Belum ditentukan"} />
      <Info icon={Wrench} label="Kategori Aset" value={row.asset?.kategori?.name || "—"} />
    </div>
    {row.description && <div className="border-t border-[var(--border-soft)] pt-3"><p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Rincian / Keluhan</p><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[var(--fg)]">{row.description}</p></div>}
    <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-[var(--text-soft)]">Persetujuan ini memberi izin untuk menjalankan pekerjaan dan estimasi biaya. Pencatatan biaya aktual serta tinjauan kapitalisasi dilakukan setelah pekerjaan selesai.</p>
  </GlassCard>;
}

function Info({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return <div className="flex items-start gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-3"><Icon size={16} className="mt-0.5 text-[var(--primary)]" /><div><p className="text-[10px] text-[var(--text-soft)]">{label}</p><p className="mt-0.5 text-xs font-semibold text-[var(--fg)]">{value}</p></div></div>;
}
