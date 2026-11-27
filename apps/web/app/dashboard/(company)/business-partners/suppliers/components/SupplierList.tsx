//======================================================================
// apps\web\app\dashboard\(company)\business-partners\suppliers\components\SupplierList.tsx
//======================================================================

"use client";

import {
  Eye,
  Pencil,
  Phone,
  Plus,
  Ruler,
  Sparkles,
  Trash2,
  Truck,
} from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core";
import GlassCard from "@/components/ui/cards/GlassCard";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";

import type { Supplier } from "./SupplierFormDrawer";

interface Props {
  data: Supplier[];
  open: boolean;
  onCreate: () => void;
  onToggle: () => void;
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
  onDetail: (supplier: Supplier) => void;
}

export default function SupplierList({
  data,
  open,
  onCreate,
  onToggle,
  onEdit,
  onDelete,
  onDetail,
}: Props) {

  const { company } = useDashboard(); 
  const companyName = company?.company_name || "Nama Perusahaan";  
  const total = data.length;

  const active = data.filter(
    (supplier) =>
      supplier.is_active !== false,
  ).length;

  return (
    <div className="space-y-3">

      {/* =================================================
          LIST CARD
      ================================================= */}

      <GlassCard
        className="
          overflow-hidden
          border-[var(--border-soft)]
          bg-[var(--card)]
          shadow-[0_10px_35px_rgba(0,0,0,0.04)]
        "
      >

        {/* =================================================
            LIST HEADER
        ================================================= */}

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="
            flex
            w-full
            items-center
            gap-3
            px-4
            py-4
            text-left
            transition-colors
            duration-200
            hover:bg-[var(--surface-soft)]
            sm:px-5
          "
        >

          {/* Toggle */}

          <span
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--surface-soft)]
              text-[var(--primary)]
            "
          >
            <IconAction
              variant={
                open
                  ? "chevron-down"
                  : "chevron-right"
              }
              style="ghost"
              size="sm"
              interactive={false}
            />
          </span>

          {/* Supplier Icon */}

          <span
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <Truck
              size={18}
              strokeWidth={1.8}
            />
          </span>

          {/* Title */}

          <span
            className="
              shrink-0
              whitespace-nowrap
              text-base
              font-semibold
              text-[var(--fg)]
            "
          >
            Daftar Supplier
          </span>

          {/* Separator */}

          <span
            className="
              shrink-0
              text-base
              text-[var(--text-soft)]
            "
          >
            |
          </span>

          {/* Description */}

          <span
            className="
              min-w-0
              truncate
              text-base
              text-[var(--text-soft)]
            "
            title={companyName}
          >
            {companyName}
          </span>

          {/* Statistics */}

          <div
            className="
              ml-auto
              flex
              shrink-0
              items-center
              gap-4
              sm:gap-6
            "
          >

            {/* Total */}

            <div
              className="
                flex
                items-center
                gap-1.5
                whitespace-nowrap
              "
            >
              <span
                className="
                  text-base
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {total}
              </span>

              <span
                className="
                  text-sm
                  text-[var(--text-soft)]
                "
              >
                Supplier
              </span>
            </div>

            {/* Active */}

            <div
              className="
                flex
                items-center
                gap-2
                whitespace-nowrap
              "
            >
              <span
                className="
                  text-base
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {active}
              </span>

              <span
                className="
                  h-2
                  w-2
                  rounded-full
                  bg-[var(--success)]
                "
                title="Aktif"
              />
            </div>
          </div>
        </button>

        {/* =================================================
            LIST CONTENT
        ================================================= */}

        {open && (
          <div
            className="
              border-t
              border-[var(--border-soft)]
              px-4
              py-4
              sm:px-5
            "
          >

            {/* =================================================
                EMPTY STATE
            ================================================= */}

            {data.length === 0 ? (
              <GlassCard
                className="
                  overflow-hidden
                  border-[var(--border-soft)]
                  bg-[var(--card)]
                "
              >
                <EmptyState
                  variant="compact"
                  className="py-6"
                  icon={
                    <div
                      className="
                        relative
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-2xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--surface-soft)]
                        shadow-sm
                      "
                    >
                      <span
                        className="
                          pointer-events-none
                          absolute
                          inset-0
                          rounded-2xl
                          bg-[var(--brand-primary-soft)]
                          opacity-30
                          blur-xl
                        "
                      />

                      <Truck
                        size={21}
                        strokeWidth={1.5}
                        className="
                          relative
                          z-10
                          text-[var(--primary)]
                        "
                      />
                    </div>
                  }
                  title="Belum ada supplier"
                  description="Belum ada data supplier yang terdaftar untuk perusahaan ini."
                />
              </GlassCard>
            ) : (

              /* =================================================
                 SUPPLIER DATA
              ================================================= */

              <div className="space-y-3">
                {data.map(
                  (
                    supplier,
                    index,
                  ) => {
                    const active =
                      supplier.is_active !== false;

                    return (
                      <GlassCard
                        key={
                          supplier.supplier_uuid
                        }
                        className="
                          overflow-hidden
                          border-[var(--border-soft)]
                          bg-[var(--card)]
                          px-3
                          py-3
                          transition-all
                          duration-200
                          hover:border-[var(--primary)]/30
                        "
                      >
                        <div
                          className="
                            flex
                            min-w-0
                            items-center
                            gap-2.5
                          "
                        >

                          {/* NUMBER */}

                          <span
                            className="
                              w-5
                              shrink-0
                              text-center
                              font-mono
                              text-xs
                              font-semibold
                              text-[var(--text-soft)]
                            "
                          >
                            {index + 1}
                          </span>

                          {/* ACTION MENU */}

                          <RowActionMenu
                            actions={[
                              {
                                label: "Detail",
                                icon: (
                                  <Eye size={16} />
                                ),
                                onClick: () =>
                                  onDetail(
                                    supplier,
                                  ),
                              },
                              {
                                label: "Edit",
                                icon: (
                                  <Pencil
                                    size={16}
                                  />
                                ),
                                onClick: () =>
                                  onEdit(
                                    supplier,
                                  ),
                              },
                              {
                                label: "Hapus",
                                icon: (
                                  <Trash2
                                    size={16}
                                  />
                                ),
                                danger: true,
                                onClick: () =>
                                  onDelete(
                                    supplier,
                                  ),
                              },
                            ]}
                          />

                          {/* STATUS DOT */}

                          <span
                            className={`
                              h-2
                              w-2
                              shrink-0
                              rounded-full
                              ${
                                active
                                  ? "bg-[var(--success)]"
                                  : "bg-[var(--text-soft)]"
                              }
                            `}
                            title={
                              active
                                ? "Aktif"
                                : "Tidak aktif"
                            }
                          />

                          {/* SUPPLIER INFO */}

                          <div
                            className="
                              flex
                              min-w-0
                              flex-1
                              items-center
                              gap-x-3
                              gap-y-1
                              overflow-hidden
                            "
                          >

                            {/* NAMA */}

                            <button
                              type="button"
                              onClick={() =>
                                onDetail(
                                  supplier,
                                )
                              }
                              className="
                                min-w-0
                                max-w-[220px]
                                shrink-0
                                truncate
                                text-left
                                text-sm
                                font-semibold
                                text-[var(--fg)]
                                transition-colors
                                hover:text-[var(--primary)]
                              "
                              title={
                                supplier.name
                              }
                            >
                              {supplier.name}
                            </button>

                            {/* PEMISAH */}

                            <span
                              className="
                                shrink-0
                                text-xs
                                text-[var(--border)]
                              "
                            >
                              |
                            </span>

                            {/* LEGAL NAME */}

                            <span
                              className="
                                min-w-0
                                max-w-[220px]
                                shrink-0
                                truncate
                                text-xs
                                text-[var(--text-soft)]
                              "
                              title={
                                supplier.legal_name ||
                                ""
                              }
                            >
                              {supplier.legal_name ||
                                "-"}
                            </span>

                            {/* PEMISAH */}

                            <span
                              className="
                                shrink-0
                                text-xs
                                text-[var(--border)]
                              "
                            >
                              |
                            </span>

                            {/* ADDRESS */}

                            <span
                              className="
                                min-w-0
                                flex-1
                                truncate
                                text-xs
                                text-[var(--text-soft)]
                              "
                              title={
                                supplier.address ||
                                ""
                              }
                            >
                              {supplier.address ||
                                "-"}
                            </span>

                            {/* PEMISAH */}

                            <span
                              className="
                                shrink-0
                                text-xs
                                text-[var(--border)]
                              "
                            >
                              |
                            </span>

                            {/* PHONE */}

                            <span
                              className="
                                flex
                                shrink-0
                                items-center
                                gap-1.5
                                whitespace-nowrap
                                text-xs
                                text-[var(--text-soft)]
                              "
                            >
                              <Phone
                                size={12}
                              />

                              {supplier.phone ||
                                "-"}
                            </span>
                          </div>

                          {/* STATUS INDICATOR */}

                          <span
                            className={`
                              hidden
                              h-7
                              w-7
                              shrink-0
                              items-center
                              justify-center
                              rounded-full
                              text-[10px]
                              font-bold
                              sm:inline-flex
                              ${
                                active
                                  ? `
                                    bg-[var(--success)]/10
                                    text-[var(--success)]
                                  `
                                  : `
                                    bg-[var(--surface-soft)]
                                    text-[var(--text-soft)]
                                  `
                              }
                            `}
                            title={
                              active
                                ? "Aktif"
                                : "Tidak aktif"
                            }
                          >
                            o
                          </span>
                        </div>
                      </GlassCard>
                    );
                  },
                )}
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* =================================================
          STICKY ACTION CARD
      ================================================= */}

      <div
        className="
          sticky
          bottom-4
          z-30
        "
      >
        <GlassCard
          className="
            border-[var(--border-soft)]
            bg-[var(--card)]
            px-3
            py-5
            shadow-lg
            backdrop-blur-xl
          "
        >
          <div
            className="
              flex
              items-center
              justify-between
              gap-3
            "
          >

            {/* =================================================
                ACTION INFO
            ================================================= */}

            <div
              className="
                hidden
                min-w-0
                items-center
                gap-2.5
                sm:flex
              "
            >
              <span
                className="
                  flex
                  h-8
                  w-8
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--primary)]
                "
              >
                <Sparkles
                  size={16}
                  strokeWidth={1.8}
                />
              </span>

              <div className="min-w-0">
                <p
                  className="
                    text-xs
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Kelola supplier
                </p>

                <p
                  className="
                    mt-0.5
                    text-[10px]
                    leading-4
                    text-[var(--text-soft)]
                  "
                >
                  Tambahkan dan kelola data
                  supplier perusahaan.
                </p>
              </div>
            </div>

            {/* =================================================
                ACTION BUTTON
            ================================================= */}

            <div
              className="
                ml-auto
                flex
                w-full
                shrink-0
                items-center
                justify-end
                gap-2
                sm:w-auto
              "
            >
              <ActionButton
                icon={Plus}
                onClick={onCreate}
                size="sm"
              >
                Tambah Supplier
              </ActionButton>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}