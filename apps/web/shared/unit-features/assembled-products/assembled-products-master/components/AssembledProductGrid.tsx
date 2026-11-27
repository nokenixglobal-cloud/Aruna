//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-master\components\AssembledProductGrid.tsx
//===============================================================================

"use client";

import {
  Eye,
  Pencil,
  Globe2,
  Power,
  Trash2,
  Layers,
} from "lucide-react";

import SmartImage from "@/components/ui/common/SmartImage";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";

import {
  formatAssembledProductCost,
  getAssembledProductCardStatus,
  getAssembledProductStatusLabel,
  getAssembledProductStatusTone,
} from "../utils/assembledProductsMaster.utils";

import type { AssembledProduct } from "../types/assembledProductsMaster.types";

/* ============================================================
   PROPS
============================================================ */

type AssembledProductGridProps = {
  items: AssembledProduct[];
  onEdit: (product: AssembledProduct) => void;
  onPreview: (product: AssembledProduct) => void;
  onPublish: (product: AssembledProduct) => void;
  onToggle: (product: AssembledProduct) => void;
  onDelete: (product: AssembledProduct) => void;
};

/* ============================================================
   COMPONENT
============================================================ */

export default function AssembledProductGrid({
  items,
  onEdit,
  onPreview,
  onPublish,
  onToggle,
  onDelete,
}: AssembledProductGridProps) {
  return (
    <div
      className="
        grid
        grid-cols-1
        gap-4
        sm:grid-cols-2
        md:grid-cols-3
        lg:grid-cols-5
      "
    >
      {items.map((item) => {
        const isDraft = item.component_count === 0;
        const inactive = item.is_active === false;

        return (
          <article
            key={item.id}
            className="
              group
              relative
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border)]
              bg-[var(--surface)]
              shadow-[0_1px_2px_rgba(15,23,42,0.03)]
              transition-all
              duration-300
              ease-out
              hover:-translate-y-0.5
              hover:border-[var(--border-strong)]
              hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]
            "
          >
            {/* ================================================================
                IMAGE
            ================================================================ */}

            <div
              className="
                relative
                aspect-square
                overflow-hidden
                bg-[var(--surface-soft)]
              "
            >
              <SmartImage
                src={item.image_url}
                alt={item.name}
                sizes="
                  (max-width: 640px) 50vw,
                  (max-width: 1024px) 33vw,
                  (max-width: 1280px) 25vw,
                  20vw
                "
                className={`
                  h-full
                  w-full
                  object-cover
                  transition-transform
                  duration-700
                  ease-out
                  group-hover:scale-[1.025]
                  ${isDraft ? "grayscale-[0.18]" : ""}
                `}
                fallback={
                  <div
                    className="
                      flex
                      h-full
                      w-full
                      items-center
                      justify-center
                      bg-[radial-gradient(circle_at_center,var(--surface),var(--surface-soft))]
                    "
                  >
                    <div
                      className="
                        flex
                        h-16
                        w-16
                        items-center
                        justify-center
                        rounded-2xl
                        border
                        border-[var(--border)]
                        bg-[var(--surface)]
                        text-[var(--text-soft)]
                        shadow-sm
                      "
                    >
                      <Layers
                        size={27}
                        strokeWidth={1.5}
                      />
                    </div>
                  </div>
                }
              />

              {/* ================================================================
                  IMAGE TOP FADE
              ================================================================ */}

              <div
                className="
                  pointer-events-none
                  absolute
                  inset-x-0
                  top-0
                  h-24
                  bg-gradient-to-b
                  from-black/25
                  via-black/5
                  to-transparent
                "
              />

              {/* ================================================================
                  PRODUCT TYPE
              ================================================================ */}

              <div
                className="
                  absolute
                  left-3
                  top-3
                "
              >
                <span
                  className="
                    inline-flex
                    items-center
                    gap-1.5
                    rounded-full
                    border
                    border-white/20
                    bg-black/40
                    px-2.5
                    py-1
                    text-[9px]
                    font-semibold
                    uppercase
                    tracking-[0.08em]
                    text-white
                    shadow-sm
                    backdrop-blur-md
                  "
                >
                  <Layers
                    size={10}
                    strokeWidth={2}
                  />

                  Produk Rakitan
                </span>
              </div>

              {/* ================================================================
                  STATUS
              ================================================================ */}

              <div
                className="
                  absolute
                  right-3
                  top-3
                "
              >
                <StatusPill
                  status={getAssembledProductCardStatus(item)}
                  size="xs"
                  variant="soft"
                />
              </div>

              {/* ================================================================
                  ACTION MENU
              ================================================================ */}

              <div
                className="
                  absolute
                  bottom-3
                  right-3
                "
              >
                <div
                  className="
                    rounded-xl
                    bg-[var(--surface)]/90
                    shadow-lg
                    backdrop-blur-md
                  "
                >
                  <RowActionMenu
                    actions={[
                      {
                        label: "Preview",
                        icon: <Eye size={16} />,
                        onClick: () => onPreview(item),
                      },
                      {
                        label: "Edit Product",
                        icon: <Pencil size={16} />,
                        onClick: () => onEdit(item),
                      },
                      {
                        label: item.is_published
                          ? "Unpublish"
                          : "Publish",
                        icon: <Globe2 size={16} />,
                        onClick: () => onPublish(item),
                      },
                      {
                        label: inactive
                          ? "Aktifkan"
                          : "Nonaktifkan",
                        icon: <Power size={16} />,
                        onClick: () => onToggle(item),
                      },
                      {
                        label: "Hapus",
                        icon: <Trash2 size={16} />,
                        onClick: () => onDelete(item),
                        danger: true,
                      },
                    ]}
                  />
                </div>
              </div>
            </div>

            {/* ================================================================
                CONTENT
            ================================================================ */}

            <div
              className="
                px-4
                pb-4
                pt-3.5
              "
            >
              <h3
                title={item.name}
                className="
                  line-clamp-2
                  min-h-[2.5rem]
                  text-[13px]
                  font-semibold
                  leading-5
                  tracking-[-0.012em]
                  text-[var(--fg)]
                  transition-colors
                  duration-200
                  group-hover:text-[var(--primary)]
                "
              >
                {item.name}
              </h3>

              <div
                className="
                  mt-2.5
                  flex
                  items-baseline
                  gap-2
                "
              >
                <span
                  className="
                    text-[18px]
                    font-bold
                    leading-6
                    tracking-[-0.03em]
                    text-[var(--fg)]
                  "
                >
                  {formatAssembledProductCost(
                    item.cost_estimate,
                  )}
                </span>
              </div>

              <div className="mt-1 text-xs text-[var(--text-soft)]">
                Berat total: {item.component_count === 0 ? "—" : item.weight_complete === false ? "Lengkapi berat bahan" : `${Number(item.total_weight_kg ?? 0).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg`}
              </div>

              <div
                className="
                  mt-3.5
                  flex
                  items-center
                  justify-between
                  gap-4
                  border-t
                  border-[var(--border)]
                  pt-3
                "
              >
                <div className="min-w-0">
                  <div
                    className="
                      text-[9px]
                      font-semibold
                      uppercase
                      tracking-[0.08em]
                      text-[var(--text-soft)]
                    "
                  >
                    Komponen
                  </div>

                  <div
                    className="
                      mt-0.5
                      text-[13px]
                      font-semibold
                      leading-5
                      tabular-nums
                      text-[var(--fg)]
                    "
                  >
                    {item.component_count}
                  </div>
                </div>

                <div className="min-w-0 text-right">
                  <div
                    className="
                      text-[9px]
                      font-semibold
                      uppercase
                      tracking-[0.08em]
                      text-[var(--text-soft)]
                    "
                  >
                    Status
                  </div>

                  <div
                    className="
                      mt-0.5
                      text-[11px]
                      font-semibold
                      text-[var(--fg-muted)]
                    "
                  >
                    {getAssembledProductStatusLabel(item)}
                  </div>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
