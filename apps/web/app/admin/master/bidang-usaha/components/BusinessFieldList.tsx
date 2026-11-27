"use client";

import { useState } from "react";
import { Briefcase, ChevronDown, ChevronRight } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import BusinessFieldRow from "./BusinessFieldRow";
import type { BusinessFieldListProps } from "../types/business-field.types";

export default function BusinessFieldList({ items, loading, onEdit, onDelete, onToggle }: BusinessFieldListProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <GlassCard className="!p-0">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full items-center gap-2 rounded-xl p-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--primary)] sm:gap-3 sm:p-5"
      >
        <span className="flex size-4 shrink-0 items-center text-[var(--text-muted)] sm:size-5">
          {isOpen ? <ChevronDown size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
        </span>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)] sm:size-10">
          <Briefcase size={19} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold text-[var(--fg)]">Daftar Bidang Usaha</span>
          <span className="mt-0.5 block text-xs text-[var(--text-soft)]">Kode, nama, keterangan, dan status bidang usaha yang terdaftar.</span>
        </span>
      </button>

      {isOpen && (
        <div className="ml-20 mr-4 border-t border-[var(--border-soft)] pb-2 sm:ml-[6.5rem] sm:mr-5">
          {items.length > 0 ? (
            <ul className="divide-y divide-[var(--border-soft)]">
              {items.map((item, index) => (
                <BusinessFieldRow key={item.id} item={item} index={index} onEdit={onEdit} onDelete={onDelete} onToggle={onToggle} />
              ))}
            </ul>
          ) : (
            <p role="status" className="py-4 text-sm text-[var(--text-soft)]">
              {loading ? "Memuat bidang usaha..." : "Belum ada bidang usaha."}
            </p>
          )}
        </div>
      )}
    </GlassCard>
  );
}
