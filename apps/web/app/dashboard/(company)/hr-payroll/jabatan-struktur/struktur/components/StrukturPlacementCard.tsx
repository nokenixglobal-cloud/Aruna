//==============================================================================
// apps\web\app\dashboard\(company)\hr-payroll\jabatan-struktur\struktur\components\StrukturPlacementCard.tsx
//==============================================================================

"use client";

import {
  Building2,
  ChevronDown,
  Edit,
  Plus,
  Trash2,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  Posisi,
  StrukturPlacement,
} from "../types";

//==============================================================================
// TYPES
//==============================================================================

type Props = {
  placement: StrukturPlacement;
  expanded: boolean;
  onToggle: () => void;
  onAdd: () => void;
  onEdit: (posisi: Posisi) => void;
  onDelete: (posisi: Posisi) => void;
};

//==============================================================================
// COMPONENT
//==============================================================================

export default function StrukturPlacementCard({
  placement,
  expanded,
  onToggle,
  onAdd,
  onEdit,
  onDelete,
}: Props) {
  return (
    <GlassCard className="overflow-hidden p-0">
      {/* =====================================================
          PLACEMENT HEADER
      ===================================================== */}

      <div
        className="
          flex
          items-center
          gap-3
          px-4
          py-3
          sm:px-5
        "
      >
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={`placement-content-${placement.id}`}
          aria-label={`${expanded ? "Tutup" : "Buka"} struktur ${placement.name}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-soft)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <ChevronDown
            size={18}
            className={`transition-transform duration-200 ${expanded ? "rotate-0" : "-rotate-90"}`}
          />
        </button>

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
          <Building2 size={17} />
        </div>

        {/* NAME */}

        <div className="min-w-0 flex-1">
          <h3
            className="
              truncate
              text-sm
              font-bold
              text-[var(--fg)]
            "
          >
            {placement.name}
          </h3>

          <p
            className="
              mt-0.5
              text-[10px]
              uppercase
              tracking-[0.14em]
              text-[var(--text-soft)]
            "
          >
            {placement.type === "company"
              ? "Company"
              : "Unit Usaha"}
          </p>
        </div>

        {/* COUNT */}

        <div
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
          {placement.positions.length}{" "}
          Jabatan
        </div>
      </div>

      {/* =====================================================
          CONTENT
      ===================================================== */}

      {expanded && <div
        id={`placement-content-${placement.id}`}
        className="
          border-t
          border-[var(--border-soft)]
          px-3
          pb-3
          pt-1
          sm:px-4
        "
      >
        {/* =================================================
            POSITION LIST
        ================================================= */}

        {placement.positions.length === 0 ? (
          <div
            className="
              rounded-2xl
              border
              border-dashed
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-8
              text-center
            "
          >
            <p
              className="
                text-sm
                font-medium
                text-[var(--text-soft)]
              "
            >
              Belum ada jabatan pada
              penempatan ini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-soft)]">
            {placement.positions.map(
              (posisi, index) => (
                <PositionRow
                  key={posisi.id}
                  posisi={posisi}
                  number={index + 1}
                  onEdit={() =>
                    onEdit(posisi)
                  }
                  onDelete={() =>
                    onDelete(posisi)
                  }
                />
              ),
            )}
          </div>
        )}
        {/* =================================================
            ADD POSITION
        ================================================= */}

        <div
          className="
            mt-3
            flex
            justify-end
            border-t
            border-[var(--border-soft)]
            pt-3
          "
        >
          <ActionButton
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={onAdd}
          >
            Tambah Posisi
          </ActionButton>
        </div>
      </div>}
    </GlassCard>
  );
}

//==============================================================================
// POSITION ROW
//==============================================================================

function PositionRow({
  posisi,
  number,
  onEdit,
  onDelete,
}: {
  posisi: Posisi;
  number: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const status =
    posisi.approval_status ??
    (posisi.is_active === false
      ? "inactive"
      : "approved");

  return (
    <div
      className="
        flex
        items-center
        gap-3
        py-3
      "
    >
      {/* ===================================================
          NUMBER
      =================================================== */}

      <div
        className="
          flex
          w-7
          shrink-0
          justify-center
          text-xs
          font-semibold
          tabular-nums
          text-[var(--text-soft)]
        "
      >
        {number}.
      </div>

      {/* ===================================================
          ACTION
      =================================================== */}

      <div className="shrink-0">
        <RowActionMenu
          actions={[
            {
              label: "Edit",
              icon: <Edit size={16} />,
              onClick: onEdit,
            },
            {
              label: "Hapus",
              icon: <Trash2 size={16} />,
              danger: true,
              onClick: onDelete,
            },
          ]}
        />
      </div>

      {/* ===================================================
          POSITION INFO
      =================================================== */}

      <div className="min-w-0 flex-1">
        <p
          className="
            truncate
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {posisi.jabatan?.name || "-"}
        </p>

        <p
          className="
            mt-1
            truncate
            text-xs
            text-[var(--text-soft)]
          "
        >
          {posisi.jabatan?.description ||
            posisi.description ||
            "Tidak ada keterangan"}
        </p>
      </div>

      {/* ===================================================
          STATUS
      =================================================== */}

      <div className="shrink-0">
        <StatusPill
          status={status}
          size="xs"
        />
      </div>
    </div>
  );
}
