//===================================================================
// apps\web\shared\base-features\supplier\components\SupplierList.tsx
//===================================================================

"use client";

import {
  Eye,
  Pencil,
  Phone,
  Plus,
  Sparkles,
  Trash2,
  Truck,
} from "lucide-react";

import { useDashboard } from "@/app/dashboard/_core";
import GlassCard from "@/components/ui/cards/GlassCard";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import IconAction from "@/components/ui/buttons/IconAction";

import type {
  Supplier,
  SuppliersMode,
} from "../types/supplier.types";

interface Props {
  data: Supplier[];
  mode: SuppliersMode;
  open: boolean;
  onCreate: () => void;
  onToggle: () => void;
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
  onDetail: (supplier: Supplier) => void;
}

export default function SupplierList({
  data,
  mode,
  open,
  onCreate,
  onToggle,
  onEdit,
  onDelete,
  onDetail,
}: Props) {
  const {
    company,
    tenant,
  } = useDashboard();

  const ownerName =
    mode === "TENANT"
      ? tenant?.name || "Nama Tenant"
      : company?.company_name ||
        "Nama Perusahaan";

  const total = data.length;

  const active = data.filter(
    (supplier) =>
      supplier.is_active !== false,
  ).length;

  return (
    <div className="space-y-3">
      <GlassCard
        className="
          overflow-hidden
          border-[var(--border-soft)]
          bg-[var(--card)]
          shadow-[0_10px_35px_rgba(0,0,0,0.04)]
        "
      >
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

          <span
            className="
              shrink-0
              text-base
              text-[var(--text-soft)]
            "
          >
            |
          </span>

          <span
            className="
              min-w-0
              truncate
              text-base
              text-[var(--text-soft)]
            "
            title={ownerName}
          >
            {ownerName}
          </span>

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
                  description={`Belum ada data supplier yang terdaftar untuk ${mode === "TENANT" ? "tenant" : "perusahaan"} ini.`}
                />
              </GlassCard>
            ) : (
              <div className="space-y-0">
                {data.map(
                  (
                    supplier,
                    index,
                  ) => {
                    const isActive =
                      supplier.is_active !==
                      false;

                    return (
                      <div
                        key={
                          supplier.supplier_uuid
                        }
                        className="
                          group
                          flex
                          min-h-9
                          items-center
                          gap-2.5
                          rounded-xl
                          border
                          border-transparent
                          px-2
                          py-1
                          transition-all
                          duration-150
                          hover:border-[var(--border-soft)]
                          hover:bg-[var(--surface-soft)]
                        "
                      >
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

                        <span
                          className={`
                            h-2
                            w-2
                            shrink-0
                            rounded-full
                            ${
                              isActive
                                ? "bg-[var(--success)]"
                                : "bg-[var(--text-soft)]"
                            }
                          `}
                          title={
                            isActive
                              ? "Aktif"
                              : "Tidak aktif"
                          }
                        />

                        <div
                          className="
                            flex
                            min-w-0
                            flex-1
                            items-center
                            gap-x-3
                            overflow-hidden
                          "
                        >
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

                          <span
                            className="
                              shrink-0
                              text-xs
                              text-[var(--border)]
                            "
                          >
                            |
                          </span>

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

                          <span
                            className="
                              shrink-0
                              text-xs
                              text-[var(--border)]
                            "
                          >
                            |
                          </span>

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

                          <span
                            className="
                              shrink-0
                              text-xs
                              text-[var(--border)]
                            "
                          >
                            |
                          </span>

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
                            <Phone size={12} />
                            {supplier.phone ||
                              "-"}
                          </span>
                        </div>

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
                              isActive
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
                            isActive
                              ? "Aktif"
                              : "Tidak aktif"
                          }
                        >
                          o
                        </span>
                      </div>
                    );
                  },
                )}
              </div>
            )}
          </div>
        )}
      </GlassCard>
      
      <StickyActionCard
        icon={
          <Truck
            size={16}
            strokeWidth={1.8}
          />
        }
        title="Kelola supplier"
        description="Tambahkan dan kelola data supplier perusahaan."
        action={
          <ActionButton
            icon={Plus}
            onClick={onCreate}
            size="sm"
          >
            Tambah Supplier
          </ActionButton>
        }
      />
    </div>
  );
}