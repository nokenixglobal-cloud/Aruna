"use client";

import { useState } from "react";
import { Building2, Pencil, Trash2 } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import EmptyState from "@/components/ui/common/EmptyState";
import type { CompanyTypePricingRow } from "../types/pricing-company-types.types";

interface Props {
  items: CompanyTypePricingRow[];
  loading?: boolean;
  onEdit: (row: CompanyTypePricingRow) => void;
  onDelete: (row: CompanyTypePricingRow) => void;
}

function rupiah(value?: number) {
  return value == null ? "Belum diatur" : `Rp ${Number(value).toLocaleString("id-ID")}`;
}

export default function CompanyTypePricingList({ items, loading = false, onEdit, onDelete }: Props) {
  const [open, setOpen] = useState(true);

  if (loading) return <GlassCard className="p-12 text-center text-sm text-[var(--text-soft)]">Memuat daftar harga Company Types…</GlassCard>;
  if (!items.length) return <GlassCard className="px-6 py-12"><EmptyState title="Company Type belum tersedia" description="Tambahkan Company Type terlebih dahulu sebelum mengatur harganya." icon={<Building2 size={24} />} /></GlassCard>;

  return (
    <GlassCard className="overflow-hidden p-0">
      <div className="flex items-center gap-3 px-4 py-4 sm:px-5">
        <IconAction variant={open ? "chevron-down" : "chevron-right"} size="sm" style="ghost" title={open ? "Tutup daftar" : "Buka daftar"} onClick={() => setOpen((value) => !value)} />
        <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Building2 size={18} /></span>
          <span className="min-w-0"><span className="block text-sm font-semibold text-[var(--fg)]">Daftar Harga Company Types</span><span className="mt-0.5 block text-xs font-normal text-[var(--text-soft)]">Bandingkan tarif bulanan dan tahunan per bentuk badan usaha.</span></span>
        </button>
        <span className="shrink-0 text-xs font-medium text-[var(--text-soft)]">{items.length} jenis</span>
      </div>
      {open && <div className="divide-y divide-[var(--border-soft)] border-t border-[var(--border-soft)]">
        {items.map((item, index) => (
          <div key={item.companyTypeId} className="flex items-center gap-3 px-4 py-4 transition-colors hover:bg-[var(--brand-primary-soft)]/20 sm:gap-4 sm:px-5">
            <span className="w-6 shrink-0 text-right text-xs tabular-nums text-[var(--text-soft)]">{index + 1}.</span>
            <RowActionMenu actions={[
              { label: "Atur Harga", icon: <Pencil size={16} />, onClick: () => onEdit(item) },
              ...((item.monthlyId || item.yearlyId) ? [{ label: "Hapus Harga", icon: <Trash2 size={16} />, danger: true, onClick: () => onDelete(item) }] : []),
            ]} />
            <span className={`size-2.5 shrink-0 rounded-full ${item.isActive ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"}`} title={item.isActive ? "Company Type aktif" : "Company Type nonaktif"} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-[var(--fg)]">{item.nama}</div>
              <div className="mt-0.5 text-xs text-[var(--text-soft)]">Kode: {item.kode}{item.description ? ` · ${item.description}` : ""}</div>
            </div>
            <div className="hidden w-40 shrink-0 text-right sm:block"><div className="text-sm font-semibold text-[var(--fg)]">{rupiah(item.monthlyPrice)}</div><div className="mt-0.5 text-[10px] text-[var(--text-soft)]">Bulanan</div></div>
            <div className="hidden w-40 shrink-0 text-right sm:block"><div className="text-sm font-semibold text-[var(--brand-primary)]">{rupiah(item.yearlyPrice)}</div><div className="mt-0.5 text-[10px] text-[var(--text-soft)]">Tahunan</div></div>
            <div className="ml-auto text-right sm:hidden"><div className="text-xs font-semibold text-[var(--fg)]">{rupiah(item.monthlyPrice)}</div><div className="text-[10px] text-[var(--text-soft)]">bulanan</div><div className="mt-1 text-xs font-semibold text-[var(--brand-primary)]">{rupiah(item.yearlyPrice)}</div><div className="text-[10px] text-[var(--text-soft)]">tahunan</div></div>
          </div>
        ))}
      </div>}
    </GlassCard>
  );
}
