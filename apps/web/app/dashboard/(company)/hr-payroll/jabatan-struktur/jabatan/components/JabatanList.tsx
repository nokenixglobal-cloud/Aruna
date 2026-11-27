//==============================================================================
// apps\web\app\dashboard\(company)\hr-payroll\jabatan-struktur\jabatan\components\JabatanList.tsx
//==============================================================================

"use client";

import { useState } from "react";

import {
  Briefcase,
  ChevronDown,
  CheckCircle2,
  Edit,
  ListChecks,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";

import type { Jabatan } from "../types";

//==============================================================================
// TYPES
//==============================================================================

type Props = {
  data: Jabatan[];

  onAdd: () => void;

  onEdit: (
    jabatan: Jabatan,
  ) => void;

  onDelete: (
    jabatan: Jabatan,
  ) => void;
};

//==============================================================================
// COMPONENT
//==============================================================================

export default function JabatanList({
  data,
  onAdd,
  onEdit,
  onDelete,
}: Props) {
  const [expandedId, setExpandedId] =
    useState<string | null>(null);

  return (
    <div className="space-y-3">
    <GlassCard
      className="
        overflow-hidden
        p-0
      "
    >
      {/* =====================================================
          CARD HEADER
      ===================================================== */}

      <div
        className="
          flex
          items-center
          gap-3
          px-4
          py-4
          sm:px-5
        "
      >
        {/* ICON */}

        <div
          className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-[var(--brand-primary-soft)]
            text-[var(--brand-primary)]
          "
        >
          <Briefcase size={17} />
        </div>

        {/* TITLE */}

        <div className="min-w-0 flex-1">
          <h3
            className="
              text-base
              font-bold
              text-[var(--fg)]
            "
          >
            Master Jabatan
          </h3>

          <p
            className="
              mt-0.5
              text-[11px]
              text-[var(--text-soft)]
            "
          >
            Daftar jabatan umum beserta
            tugas dan tanggung jawabnya.
          </p>
        </div>

        {/* COUNT */}

        <span
          className="
            shrink-0
            rounded-full
            border
            border-[var(--brand-primary)]/20
            bg-[var(--brand-primary-soft)]
            px-2.5
            py-1
            text-[10px]
            font-semibold
            text-[var(--brand-primary)]
          "
        >
          {data.length} Jabatan
        </span>
      </div>

      {/* =====================================================
          DIVIDER
      ===================================================== */}

      <div
        className="
          border-t
          border-[var(--border-soft)]
        "
      />

      {/* =====================================================
          CONTENT
      ===================================================== */}

      <div
        className="
          px-3
          pb-3
          pt-3
          sm:px-4
        "
      >
        {/* ===================================================
            EMPTY
        =================================================== */}

        {data.length === 0 && (
          <EmptyState
            variant="compact"
            icon={
              <Briefcase
                size={36}
                strokeWidth={1.5}
              />
            }
            title="Belum Ada Jabatan"
            description="
              Tambahkan jabatan pertama untuk
              mulai membangun master jabatan.
            "
          />
        )}

        {/* ===================================================
            LIST
        =================================================== */}

        {data.length > 0 && (
          <div className="space-y-2">
            {data.map(
              (
                jabatan,
                index,
              ) => (
                <JabatanRow
                  key={jabatan.id}
                  jabatan={jabatan}
                  expanded={expandedId === jabatan.id}
                  onToggle={() =>
                    setExpandedId((current) =>
                      current === jabatan.id
                        ? null
                        : jabatan.id,
                    )
                  }
                  number={
                    index + 1
                  }
                  onEdit={() =>
                    onEdit(
                      jabatan,
                    )
                  }
                  onDelete={() =>
                    onDelete(
                      jabatan,
                    )
                  }
                />
              ),
            )}
          </div>
        )}

      </div>
    </GlassCard>
    <StickyActionCard
      icon={<Sparkles size={16} strokeWidth={1.8} />}
      title="Kelola Master Jabatan"
      description="Tambahkan jabatan beserta tugas dan tanggung jawabnya."
      action={
        <ActionButton icon={Plus} onClick={onAdd} size="sm">
          Tambah Jabatan
        </ActionButton>
      }
    />
    </div>
  );
}

//==============================================================================
// JABATAN ROW
//==============================================================================

function JabatanRow({
  jabatan,
  expanded,
  onToggle,
  number,
  onEdit,
  onDelete,
}: {
  jabatan: Jabatan;
  expanded: boolean;
  onToggle: () => void;
  number: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const tugasCount =
    jabatan.tugas_utama?.length ?? 0;

  const tanggungJawabCount =
    jabatan.tanggung_jawab?.length ?? 0;

  return (
    <GlassCard className="overflow-hidden p-0">
      <div className="flex items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4">
        <div className="flex w-8 shrink-0 justify-center text-sm font-semibold tabular-nums text-[var(--text-soft)]">
          {number}.
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={`jabatan-details-${jabatan.id}`}
          aria-label={`${expanded ? "Tutup" : "Buka"} detail ${jabatan.name}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-soft)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <ChevronDown
            size={18}
            className={`transition-transform duration-200 ${expanded ? "rotate-0" : "-rotate-90"}`}
          />
        </button>

        <div className="shrink-0">
          <RowActionMenu
            actions={[
              { label: "Edit", icon: <Edit size={16} />, onClick: onEdit },
              { label: "Hapus", icon: <Trash2 size={16} />, danger: true, onClick: onDelete },
            ]}
          />
        </div>

        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          <Briefcase size={16} strokeWidth={1.8} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--fg)]">{jabatan.name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[var(--text-soft)]">
              <ListChecks size={12} className="text-[var(--brand-primary)]" />
              {tugasCount} Tugas
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[var(--text-soft)]">
              <ShieldCheck size={12} className="text-[var(--brand-primary)]" />
              {tanggungJawabCount} Tanggung Jawab
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {jabatan.approval_status === "approved" && (
            <CheckCircle2 size={14} className="text-[var(--success)]" />
          )}
          <StatusPill status={jabatan.approval_status || "draft"} size="xs" />
        </div>

      </div>

      {expanded && (
        <div id={`jabatan-details-${jabatan.id}`} className="border-t border-[var(--border-soft)] px-4 py-4 sm:px-5">
          <p className="text-sm leading-6 text-[var(--text-soft)]">
            {jabatan.description || "Belum ada deskripsi jabatan."}
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <ProfileSection title="Tugas Utama" items={jabatan.tugas_utama?.map((item) => item.description) ?? []} />
            <ProfileSection title="Tanggung Jawab" items={jabatan.tanggung_jawab?.map((item) => item.description) ?? []} />
          </div>
        </div>
      )}
    </GlassCard>
  );
}

function ProfileSection({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  return (
    <div className="rounded-xl bg-[var(--surface-soft)] p-4">
      <h4 className="text-xs font-bold uppercase tracking-wide text-[var(--text-soft)]">{title}</h4>
      {items.length ? (
        <ul className="mt-3 space-y-2">
          {items.map((item, index) => (
            <li key={`${index}-${item}`} className="flex gap-2 text-sm leading-5 text-[var(--fg)]">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--primary)]" />
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs text-[var(--text-soft)]">Belum ada data.</p>
      )}
    </div>
  );
}
