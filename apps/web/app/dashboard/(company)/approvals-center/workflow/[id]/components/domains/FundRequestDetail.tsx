//========================================================================================================
//apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\domains\FundRequestDetail.tsx
//========================================================================================================
"use client";

import { useEffect, useState } from "react";
import { Banknote, Building2, CalendarDays, UserRound, FileText } from "lucide-react";
import axios from "@/lib/axios";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";

type FundRequest = {
  request_number?: string | null;
  amount?: number | string;
  tax_amount?: number | string;
  needed_date?: string | null;
  receiver_name?: string | null;
  description?: string | null;
  attachment_url?: string | null;
  budget_name?: string | null;
  expense_category_name?: string | null;
  expense_type_name?: string | null;
};

const rupiah = (value: unknown) => `Rp ${Number(value ?? 0).toLocaleString("id-ID")}`;

export default function FundRequestDetail({ entityId }: { entityId: string }) {
  const [request, setRequest] = useState<FundRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [openingAttachment, setOpeningAttachment] = useState(false);
  useEffect(() => {
    let active = true;
    axios.get(`/company/accounting/fund-requests/${entityId}`)
      .then(({ data }) => {
        if (active) setRequest(data?.data?.request ?? data?.data ?? data ?? null);
      })
      .catch(() => { if (active) setRequest(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [entityId]);

  if (loading) return <GlassCard className="p-5 text-sm text-[var(--text-soft)]">Memuat rincian permintaan dana…</GlassCard>;
  if (!request) return <EmptyState title="Rincian tidak tersedia" description="Permintaan dana tidak ditemukan atau tidak dapat diakses." />;

  const openAttachment = async () => {
    if (!request.attachment_url || openingAttachment) return;
    const popup = window.open("about:blank", "_blank");
    setOpeningAttachment(true);
    try {
      const { data } = await axios.get(request.attachment_url, { responseType: "blob" });
      const url = URL.createObjectURL(data);
      if (popup) popup.location.href = url;
      else window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      popup?.close();
    } finally {
      setOpeningAttachment(false);
    }
  };

  const fields = [
    { label: "Penerima", value: request.receiver_name || "-", icon: UserRound },
    { label: "Anggaran", value: request.budget_name || "-", icon: Building2 },
    { label: "Pos Pengeluaran", value: [request.expense_category_name, request.expense_type_name].filter(Boolean).join(" · ") || "-", icon: Banknote },
    { label: "Dibutuhkan", value: request.needed_date ? new Date(request.needed_date).toLocaleDateString("id-ID") : "-", icon: CalendarDays },
  ];

  return <GlassCard className="space-y-4">
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--primary)]">{request.request_number || "Permintaan Dana"}</p>
      <p className="mt-1 text-xl font-bold text-[var(--fg)]">{rupiah(Number(request.amount ?? 0) + Number(request.tax_amount ?? 0))}</p>
      {Number(request.tax_amount ?? 0) > 0 && <p className="mt-1 text-xs text-[var(--text-soft)]">Termasuk pajak {rupiah(request.tax_amount)}</p>}
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      {fields.map(({ label, value, icon: Icon }) => <div key={label} className="flex items-start gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-3">
        <Icon size={16} className="mt-0.5 text-[var(--primary)]" />
        <div><p className="text-[10px] text-[var(--text-soft)]">{label}</p><p className="mt-0.5 text-xs font-semibold text-[var(--fg)]">{value}</p></div>
      </div>)}
    </div>
    {request.description && <div className="border-t border-[var(--border-soft)] pt-3"><p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Keterangan</p><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[var(--fg)]">{request.description}</p></div>}
    {request.attachment_url && <div className="border-t border-[var(--border-soft)] pt-3"><button type="button" onClick={() => void openAttachment()} disabled={openingAttachment} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-2 text-xs font-semibold text-[var(--primary)] disabled:opacity-60"><FileText size={15} />{openingAttachment ? "Membuka dokumen..." : "Pratinjau Dokumen Pendukung"}</button></div>}
  </GlassCard>;
}
