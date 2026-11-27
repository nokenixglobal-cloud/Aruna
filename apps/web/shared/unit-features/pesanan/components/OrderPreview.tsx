//===================================================================
// apps/web/shared/unit-features/pesanan/components/OrderPreview.tsx
//===================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  ArrowLeft,
  Banknote,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  Hash,
  Layers3,
  Mail,
  MapPin,
  Package,
  Phone,
  Printer,
  ReceiptText,
  RefreshCw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  Users,
  WalletCards,
  Wrench,
} from "lucide-react";

import { useRouter } from "next/navigation";

import ActionButton from "@/components/ui/buttons/ActionButton";
import QuickAction from "@/components/ui/buttons/QuickAction";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";
import IconWrapper from "@/components/ui/common/IconWrapper";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import BaseModal from "@/components/modals/BaseModal";

import type {
  Order,
  OrderItem,
  OrderItemAssembledSpec,
} from "../types/Orders.types";

import { mapOrder } from "../utils/orders.utils";
import { createShippingLabelPdf } from "../utils/shipping-label-pdf";

// =====================================================
// MODE
// =====================================================

export type OrderPreviewMode =
  | "TENANT"
  | "UNIT";

// =====================================================
// PROPS
// =====================================================

export type OrderPreviewProps = {
  mode: OrderPreviewMode;
  entityId: string;
  orderId: string;
  order?: Order | null;
  fetchUrl?: string;
  backUrl?: string;
};

function formatQuoteDecimalInput(value: string, fixed = false) {
  const cleaned = value.replace(/[^\d.]/g, "");
  const dotIndex = cleaned.indexOf(".");
  const integerDigits = (dotIndex < 0 ? cleaned : cleaned.slice(0, dotIndex)).replace(/^0+(?=\d)/, "");
  const groupedInteger = integerDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (dotIndex < 0) return fixed && value !== "" ? `${groupedInteger || "0"}.00` : groupedInteger;

  const decimals = cleaned.slice(dotIndex + 1).replace(/\./g, "").slice(0, 2);
  if (fixed) return `${groupedInteger || "0"}.${decimals.padEnd(2, "0")}`;
  return `${groupedInteger || "0"}.${decimals}`;
}

function formatQuoteIntegerInput(value: string) {
  const digits = value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function parseQuoteNumber(value: string) {
  return Number(value.replace(/,/g, ""));
}

// =====================================================
// API BASE
// =====================================================

function getApiBase(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  return raw
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");
}

// =====================================================
// NUMBER
// =====================================================

function numberValue(value: unknown): number {
  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : 0;
}

// =====================================================
// RUPIAH
// =====================================================

function rp(value: unknown): string {
  return `Rp ${numberValue(value).toLocaleString(
    "id-ID",
    {
      maximumFractionDigits: 0,
    },
  )}`;
}

// =====================================================
// TEXT
// =====================================================

function safeText(
  value: unknown,
  fallback = "-",
): string {
  const text = String(
    value ?? "",
  ).trim();

  return text || fallback;
}

function escapePrintHtml(value: unknown, fallback = "-"): string {
  return safeText(value, fallback).replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

// =====================================================
// TITLE CASE
// =====================================================

function titleCase(value: unknown): string {
  return safeText(value)
    .replace(/[\_-]+/g, " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase(),
    );
}

function formatMarketplaceShippingStatus(value: unknown): string {
  const status = String(value ?? "").toUpperCase();
  if (status === "QUOTE_PENDING") return "Menunggu penawaran ongkir";
  if (status === "QUOTE_OFFERED") return "Menunggu persetujuan pembeli";
  if (status === "QUOTE_ACCEPTED") return "Ongkir disetujui";
  if (status === "CANCELLED" || status === "CANCELED") return "Dibatalkan";
  return titleCase(value);
}

function formatMarketplaceOrderStatus(value: unknown): string {
  const status = String(value ?? "").toUpperCase();
  if (status === "CANCELLED" || status === "CANCELED") return "Dibatalkan";
  return titleCase(value);
}

// =====================================================
// DATE
// =====================================================

function formatDate(
  value?: string | null,
): string {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString(
    "id-ID",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    },
  );
}

// =====================================================
// DATETIME
// =====================================================

function formatDateTime(
  value?: string | null,
): string {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString(
    "id-ID",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  );
}

// =====================================================
// STATUS TONE
// =====================================================

type StatusTone =
  | "success"
  | "warning"
  | "danger"
  | "neutral";

function getStatusTone(
  value: unknown,
): StatusTone {
  const status = String(
    value ?? "",
  ).toLowerCase();

  if (
    [
      "paid",
      "completed",
      "complete",
      "done",
      "finished",
      "delivered",
      "success",
    ].some((item) =>
      status.includes(item),
    )
  ) {
    return "success";
  }

  if (
    [
      "waiting",
      "pending",
      "queue",
      "process",
      "production",
      "draft",
    ].some((item) =>
      status.includes(item),
    )
  ) {
    return "warning";
  }

  if (
    [
      "cancel",
      "reject",
      "failed",
      "void",
    ].some((item) =>
      status.includes(item),
    )
  ) {
    return "danger";
  }

  return "neutral";
}

function getStatusPillColor(value: unknown): "green" | "amber" | "red" | "gray" {
  const tone = getStatusTone(value);
  if (tone === "success") return "green";
  if (tone === "warning") return "amber";
  if (tone === "danger") return "red";
  return "gray";
}

// =====================================================
// STATUS CLASSES
// =====================================================

const statusClasses: Record<
  StatusTone,
  string
> = {
  success: `
    border-[color-mix(in_srgb,var(--success)_25%,transparent)]
    bg-[color-mix(in_srgb,var(--success)_10%,transparent)]
    text-[var(--success)]
  `,
  warning: `
    border-[color-mix(in_srgb,var(--warning)_28%,transparent)]
    bg-[color-mix(in_srgb,var(--warning)_10%,transparent)]
    text-[var(--warning)]
  `,
  danger: `
    border-[color-mix(in_srgb,var(--danger)_25%,transparent)]
    bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]
    text-[var(--danger)]
  `,
  neutral: `
    border-[var(--border)]
    bg-[var(--surface-soft)]
    text-[var(--text-soft)]
  `,
};

// =====================================================
// SECTION HEADER
// =====================================================

function SectionHeader({
  icon,
  title,
  subtitle,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-[14px]
          border
          border-[color-mix(in_srgb,var(--brand-primary)_18%,transparent)]
          bg-[color-mix(in_srgb,var(--brand-primary)_10%,var(--surface))]
          text-[var(--brand-primary)]
        "
      >
        {icon}
      </div>

      <div className="min-w-0">
        <h2
          className="
            text-base
            font-bold
            tracking-tight
            text-[var(--fg)]
          "
        >
          {title}
        </h2>

        {subtitle && (
          <p
            className="
              mt-0.5
              text-xs
              text-[var(--text-soft)]
            "
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

// =====================================================
// INFO ROW
// =====================================================

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div
        className="
          flex
          h-9
          w-9
          shrink-0
          items-center
          justify-center
          rounded-[12px]
          border
          border-[var(--border)]
          bg-[var(--surface-soft)]
          text-[var(--brand-primary)]
        "
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <div
          className="
            text-[10px]
            font-bold
            uppercase
            tracking-[0.12em]
            text-[var(--text-soft)]
          "
        >
          {label}
        </div>

        <div
          className="
            mt-1
            break-words
            text-sm
            font-semibold
            leading-5
            text-[var(--fg)]
          "
        >
          {value || "-"}
        </div>
      </div>
    </div>
  );
}

// =====================================================
// PAYMENT ROW
// =====================================================

function PaymentRow({
  label,
  value,
  strong = false,
  accent = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
  accent?: boolean;
}) {
  return (
    <div
      className="
        flex
        items-center
        justify-between
        gap-4
      "
    >
      <span
        className={`
          text-sm
          ${
            strong
              ? "font-bold text-[var(--fg)]"
              : "text-[var(--text-soft)]"
          }
        `}
      >
        {label}
      </span>

      <span
        className={`
          text-right
          ${
            strong
              ? "font-black"
              : "font-semibold"
          }
          ${
            accent
              ? "text-[var(--success)]"
              : "text-[var(--fg)]"
          }
        `}
      >
        {value}
      </span>
    </div>
  );
}

// =====================================================
// COST BOX
// =====================================================

function CostBox({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`
        rounded-[14px]
        border
        p-3
        ${
          highlight
            ? `
              border-[color-mix(in_srgb,var(--brand-primary)_25%,transparent)]
              bg-[color-mix(in_srgb,var(--brand-primary)_8%,var(--surface))]
            `
            : `
              border-[var(--border)]
              bg-[var(--surface)]
            `
        }
      `}
    >
      <div
        className="
          text-[9px]
          font-bold
          uppercase
          tracking-[0.12em]
          text-[var(--text-soft)]
        "
      >
        {label}
      </div>

      <div
        className={`
          mt-1
          text-sm
          font-bold
          ${
            highlight
              ? "text-[var(--brand-primary)]"
              : "text-[var(--fg)]"
          }
        `}
      >
        {value}
      </div>
    </div>
  );
}

// =====================================================
// MATERIAL
// =====================================================

function MaterialRow({
  material,
  index,
}: {
  material: unknown;
  index: number;
}) {
  if (typeof material === "string") {
    return (
      <div
        className="
          rounded-[12px]
          border
          border-[var(--border)]
          bg-[var(--surface)]
          px-3
          py-2.5
          text-sm
          font-medium
          text-[var(--fg)]
        "
      >
        {material}
      </div>
    );
  }

  if (
    material &&
    typeof material === "object"
  ) {
    const source =
      material as Record<
        string,
        unknown
      >;

    const name =
      source.name ||
      source.material_name ||
      source.label ||
      source.title ||
      `Material ${index + 1}`;

    const quantity =
      source.quantity ??
      source.qty;

    const unit =
      source.unit ||
      source.unit_name ||
      "";

    return (
      <div
        className="
          flex
          items-center
          justify-between
          gap-4
          rounded-[12px]
          border
          border-[var(--border)]
          bg-[var(--surface)]
          px-3
          py-2.5
        "
      >
        <div
          className="
            min-w-0
            truncate
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {String(name)}
        </div>

        {quantity !== undefined && (
          <div
            className="
              shrink-0
              text-xs
              font-medium
              text-[var(--text-soft)]
            "
          >
            {String(quantity)}{" "}
            {String(unit)}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="
        rounded-[12px]
        border
        border-[var(--border)]
        bg-[var(--surface)]
        px-3
        py-2.5
        text-sm
        text-[var(--fg)]
      "
    >
      Material {index + 1}
    </div>
  );
}

// =====================================================
// ASSEMBLED SPEC
// =====================================================

function AssembledSpecCard({
  spec,
}: {
  spec: OrderItemAssembledSpec;
}) {
  const materials =
    Array.isArray(spec.materials)
      ? spec.materials
      : [];

  return (
    <div
      className="
        mt-4
        overflow-hidden
        rounded-[20px]
        border
        border-[color-mix(in_srgb,var(--brand-primary)_18%,var(--border))]
        bg-[color-mix(in_srgb,var(--brand-primary)_5%,var(--surface))]
      "
    >
      <div
        className="
          flex
          items-center
          gap-3
          border-b
          border-[var(--border)]
          px-4
          py-4
        "
      >
        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-[13px]
            bg-[var(--brand-primary)]
            text-white
            shadow-sm
          "
        >
          <Wrench size={18} />
        </div>

        <div>
          <div
            className="
              text-sm
              font-bold
              text-[var(--fg)]
            "
          >
            Spesifikasi Produk Rakitan
          </div>

          <div
            className="
              mt-0.5
              text-xs
              text-[var(--text-soft)]
            "
          >
            Detail kalkulasi produksi
          </div>
        </div>
      </div>

      <div className="p-4">
        {materials.length > 0 && (
          <div className="mb-4">
            <div
              className="
                mb-2
                text-[9px]
                font-bold
                uppercase
                tracking-[0.12em]
                text-[var(--text-soft)]
              "
            >
              Material
            </div>

            <div
              className="
                grid
                gap-2
                sm:grid-cols-2
              "
            >
              {materials.map(
                (
                  material,
                  index,
                ) => (
                  <MaterialRow
                    key={index}
                    material={material}
                    index={index}
                  />
                ),
              )}
            </div>
          </div>
        )}

        <div
          className="
            grid
            gap-2
            sm:grid-cols-2
            lg:grid-cols-5
          "
        >
          <CostBox
            label="Material"
            value={rp(
              spec.subtotal_material,
            )}
          />

          <CostBox
            label="Overhead"
            value={rp(spec.overhead)}
          />

          <CostBox
            label="Labor"
            value={rp(spec.labor)}
          />

          <CostBox
            label="Profit"
            value={rp(spec.profit)}
          />

          <CostBox
            label="Total"
            value={rp(spec.total_price)}
            highlight
          />
        </div>
      </div>
    </div>
  );
}

// =====================================================
// ORDER ITEM CARD
// =====================================================

function OrderItemCard({
  item,
  index,
}: {
  item: OrderItem;
  index: number;
}) {
  const quantity =
    numberValue(item.quantity);

  const basePrice =
    numberValue(item.base_price);

  const totalPrice =
    numberValue(item.total_price);

  const meta =
    item.meta_json &&
    typeof item.meta_json === "object"
      ? item.meta_json
      : {};

  return (
    <div
      className="
        print-break-inside-avoid
        overflow-hidden
        rounded-[20px]
        border
        border-[var(--border)]
        bg-[var(--surface)]
        shadow-sm
        transition
        duration-200
        hover:-translate-y-px
        hover:shadow-md
      "
    >
      {/* HEADER */}

      <div
        className="
          flex
          flex-col
          gap-3
          border-b
          border-[var(--border)]
          bg-[var(--surface-soft)]
          p-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div
          className="
            flex
            min-w-0
            items-center
            gap-3
          "
        >
          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-[13px]
              border
              border-[color-mix(in_srgb,var(--brand-primary)_18%,transparent)]
              bg-[color-mix(in_srgb,var(--brand-primary)_9%,var(--surface))]
              text-[var(--brand-primary)]
            "
          >
            <Package size={18} />
          </div>

          <div className="min-w-0">
            <div
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.12em]
                text-[var(--text-soft)]
              "
            >
              Item #{index + 1}
            </div>

            <div
              className="
                truncate
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              {safeText(item.name)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <span
            className="
              rounded-full
              border
              border-[var(--border)]
              bg-[var(--surface)]
              px-3
              py-1
              text-xs
              font-semibold
              text-[var(--text-soft)]
            "
          >
            {titleCase(
              item.product_type,
            )}
          </span>

          {item.priority_level && (
            <span
              className="
                rounded-full
                border
                border-[color-mix(in_srgb,var(--warning)_25%,transparent)]
                bg-[color-mix(in_srgb,var(--warning)_10%,transparent)]
                px-3
                py-1
                text-xs
                font-semibold
                text-[var(--warning)]
              "
            >
              Prioritas{" "}
              {titleCase(
                item.priority_level,
              )}
            </span>
          )}
        </div>
      </div>

      {/* BODY */}

      <div className="p-4">
        <div
          className="
            grid
            gap-3
            sm:grid-cols-2
            lg:grid-cols-4
          "
        >
          <InfoRow
            icon={
              <ShoppingBag size={16} />
            }
            label="Quantity"
            value={quantity.toLocaleString(
              "id-ID",
              {
                maximumFractionDigits: 2,
              },
            )}
          />

          <InfoRow
            icon={
              <Banknote size={16} />
            }
            label="Harga Satuan"
            value={rp(basePrice)}
          />

          <InfoRow
            icon={
              <ReceiptText size={16} />
            }
            label="Total Item"
            value={rp(totalPrice)}
          />

          <InfoRow
            icon={
              <Layers3 size={16} />
            }
            label="Status Produksi"
            value={
              <span
                className={`
                  inline-flex
                  rounded-full
                  border
                  px-2.5
                  py-1
                  text-xs
                  font-semibold
                  ${statusClasses[
                    getStatusTone(
                      item.production_status,
                    )
                  ]}
                `}
              >
                {titleCase(
                  item.production_status,
                )}
              </span>
            }
          />
        </div>

        {/* META */}

        {Object.keys(meta).length > 0 && (
          <div
            className="
              mt-4
              rounded-[16px]
              border
              border-[var(--border)]
              bg-[var(--surface-soft)]
              p-3
            "
          >
            <div
              className="
                mb-2
                text-[9px]
                font-bold
                uppercase
                tracking-[0.12em]
                text-[var(--text-soft)]
              "
            >
              Detail Perhitungan
            </div>

            <div
              className="
                grid
                gap-2
                sm:grid-cols-2
                lg:grid-cols-4
              "
            >
              {Object.entries(meta)
                .filter(
                  ([, value]) =>
                    value !== null &&
                    value !==
                      undefined &&
                    value !== "",
                )
                .map(
                  (
                    [key, value],
                    metaIndex,
                  ) => (
                    <div
                      key={metaIndex}
                      className="
                        rounded-[10px]
                        border
                        border-[var(--border)]
                        bg-[var(--surface)]
                        px-3
                        py-2
                      "
                    >
                      <div
                        className="
                          text-[9px]
                          font-medium
                          text-[var(--text-soft)]
                        "
                      >
                        {titleCase(key)}
                      </div>

                      <div
                        className="
                          mt-0.5
                          break-words
                          text-xs
                          font-semibold
                          text-[var(--fg)]
                        "
                      >
                        {typeof value ===
                        "object"
                          ? JSON.stringify(
                              value,
                            )
                          : String(value)}
                      </div>
                    </div>
                  ),
                )}
            </div>
          </div>
        )}

        {/* PRODUCTION */}

        <div
          className="
            mt-4
            grid
            gap-3
            sm:grid-cols-2
            lg:grid-cols-4
          "
        >
          <InfoRow
            icon={
              <Wrench size={16} />
            }
            label="PIC Produksi"
            value={
              item.production_pic
            }
          />

          <InfoRow
            icon={
              <ShieldCheck size={16} />
            }
            label="QC"
            value={
              item.qc_status
                ? titleCase(
                    item.qc_status,
                  )
                : "-"
            }
          />

          <InfoRow
            icon={
              <Package size={16} />
            }
            label="Packing"
            value={
              item.packing_status
                ? titleCase(
                    item.packing_status,
                  )
                : "-"
            }
          />

          <InfoRow
            icon={
              <CalendarDays
                size={16}
              />
            }
            label="Deadline Produksi"
            value={
              item.production_deadline
                ? formatDateTime(
                    item.production_deadline,
                  )
                : "-"
            }
          />
        </div>

        {/* NOTES */}

        {item.production_notes && (
          <div
            className="
              mt-4
              rounded-[16px]
              border
              border-[color-mix(in_srgb,var(--warning)_22%,transparent)]
              bg-[color-mix(in_srgb,var(--warning)_8%,var(--surface))]
              p-3
            "
          >
            <div
              className="
                mb-1
                text-[9px]
                font-bold
                uppercase
                tracking-[0.12em]
                text-[var(--warning)]
              "
            >
              Catatan Produksi
            </div>

            <div
              className="
                whitespace-pre-line
                text-sm
                leading-6
                text-[var(--fg)]
              "
            >
              {item.production_notes}
            </div>
          </div>
        )}

        {/* ASSEMBLED SPEC */}

        {item.assembled_spec && (
          <AssembledSpecCard
            spec={item.assembled_spec}
          />
        )}
      </div>
    </div>
  );
}

// =====================================================
// MAIN COMPONENT
// =====================================================

export default function OrderPreview({
  mode,
  entityId,
  orderId,
  order: initialOrder = null,
  fetchUrl = "/api/inventory/orders",
  backUrl,
}: OrderPreviewProps) {
  const router = useRouter();

  const [order, setOrder] =
    useState<Order | null>(
      initialOrder,
    );

  const [loading, setLoading] =
    useState<boolean>(
      !initialOrder,
    );

  const [error, setError] =
    useState<string | null>(null);

  const [shippingDraft, setShippingDraft] = useState({ courier: "", service: "", tracking_number: "" });
  const [shippingSaving, setShippingSaving] = useState(false);
  const [shippingError, setShippingError] = useState<string | null>(null);
  const [shippingNotice, setShippingNotice] = useState<string | null>(null);
  const [quoteDraft, setQuoteDraft] = useState({ courier: "", service: "", amount: "", packaging_amount: "0", package_weight_kg: "", package_length_cm: "", package_width_cm: "", package_height_cm: "", estimated_min_days: "", estimated_max_days: "" });
  const [chargePackaging, setChargePackaging] = useState(false);
  const [quoteSaving, setQuoteSaving] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [quoteSuccessOpen, setQuoteSuccessOpen] = useState(false);
  const paymentConfirmed = ["PAID", "SETTLED", "SUCCESS"].includes(String(order?.payment_status ?? "").toUpperCase());
  const quoteMissingFields = [
    !quoteDraft.courier.trim() ? "kurir" : "",
    !quoteDraft.service.trim() ? "layanan" : "",
    !quoteDraft.amount.trim() || !Number.isFinite(parseQuoteNumber(quoteDraft.amount)) || parseQuoteNumber(quoteDraft.amount) < 0 ? "ongkir kurir" : "",
    !quoteDraft.package_weight_kg.trim() || parseQuoteNumber(quoteDraft.package_weight_kg) <= 0 ? "berat paket lebih dari 0" : "",
    !quoteDraft.package_length_cm.trim() || parseQuoteNumber(quoteDraft.package_length_cm) <= 0 ? "panjang paket lebih dari 0" : "",
    !quoteDraft.package_width_cm.trim() || parseQuoteNumber(quoteDraft.package_width_cm) <= 0 ? "lebar paket lebih dari 0" : "",
    !quoteDraft.package_height_cm.trim() || parseQuoteNumber(quoteDraft.package_height_cm) <= 0 ? "tinggi paket lebih dari 0" : "",
    !Number.isInteger(Number(quoteDraft.estimated_min_days)) || Number(quoteDraft.estimated_min_days) < 1 ? "estimasi paling cepat minimal 1 hari" : "",
    !Number.isInteger(Number(quoteDraft.estimated_max_days)) || Number(quoteDraft.estimated_max_days) < Number(quoteDraft.estimated_min_days) || Number(quoteDraft.estimated_max_days) > 365 ? "estimasi paling lama harus sama atau lebih besar (maksimal 365 hari)" : "",
    chargePackaging && (!quoteDraft.packaging_amount.trim() || parseQuoteNumber(quoteDraft.packaging_amount) <= 0) ? "biaya kemasan lebih dari 0 atau nonaktifkan opsinya" : "",
  ].filter(Boolean);
  const isMarketplaceQuotePending = Boolean(
    order?.customer_user_id
    && String(order.shipping_status ?? "").toUpperCase() === "QUOTE_PENDING",
  );
  const isMarketplaceQuoteOffered = Boolean(
    order?.customer_user_id
    && String(order.shipping_status ?? "").toUpperCase() === "QUOTE_OFFERED",
  );

  // ===================================================
  // OWNERSHIP
  // ===================================================

  const ownership = useMemo(() => {
    if (mode === "TENANT") {
      return {
        tenant_id: entityId,
        unit_uuid: null,
      };
    }

    return {
      tenant_id: null,
      unit_uuid: entityId,
    };
  }, [mode, entityId]);

  // ===================================================
  // LOAD ORDER
  // ===================================================

  useEffect(() => {
    let cancelled = false;

    const loadOrder = async () => {
      if (initialOrder) {
        const belongsToContext =
          mode === "TENANT"
            ? initialOrder.tenant_id ===
                entityId &&
              !initialOrder.unit_uuid
            : initialOrder.unit_uuid ===
                entityId &&
              !initialOrder.tenant_id;

        if (!belongsToContext) {
          setOrder(null);

          setError(
            "Pesanan tidak berada pada konteks tenant/unit ini.",
          );
        } else {
          setOrder(initialOrder);
          setError(null);
        }

        setLoading(false);

        return;
      }

      if (!orderId || !entityId) {
        setError(
          "Konteks pesanan tidak valid.",
        );

        setLoading(false);

        return;
      }

      try {
        setLoading(true);
        setError(null);

        const base =
          fetchUrl.startsWith("http")
            ? fetchUrl
            : `${getApiBase()}${fetchUrl}`;

        const normalizedBase =
          base.replace(
            /\/+$/,
            "",
          );

        const params =
          new URLSearchParams();

        if (mode === "TENANT") {
          params.set(
            "tenant_id",
            entityId,
          );
        } else {
          params.set(
            "unit_uuid",
            entityId,
          );
        }

        const response =
          await fetch(
            `${normalizedBase}/${encodeURIComponent(
              orderId,
            )}?${params.toString()}`,
            {
              method: "GET",
              credentials: "include",
              cache: "no-store",
            },
          );

        if (!response.ok) {
          throw new Error(
            `Gagal mengambil detail pesanan (${response.status}).`,
          );
        }

        const responseText =
          await response.text();

        if (!responseText.trim()) {
          throw new Error(
            "Respons detail pesanan kosong.",
          );
        }

        let payload: unknown;

        try {
          payload = JSON.parse(
            responseText,
          );
        } catch {
          throw new Error(
            "Respons detail pesanan bukan JSON yang valid.",
          );
        }

        const data =
          typeof payload === "object" &&
          payload !== null &&
          "data" in payload
            ? payload.data ?? payload
            : payload;

        if (!data) {
          throw new Error(
            "Data pesanan tidak ditemukan.",
          );
        }

        const mappedOrder =
          mapOrder(data);

        const belongsToContext =
          mode === "TENANT"
            ? mappedOrder.tenant_id ===
                entityId &&
              !mappedOrder.unit_uuid
            : mappedOrder.unit_uuid ===
                entityId &&
              !mappedOrder.tenant_id;

        if (!belongsToContext) {
          throw new Error(
            "Pesanan tidak berada pada konteks tenant/unit ini.",
          );
        }

        if (!cancelled) {
          setOrder(mappedOrder);
        }
      } catch (fetchError) {
        if (cancelled) {
          return;
        }

        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Gagal mengambil detail pesanan.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadOrder();

    return () => {
      cancelled = true;
    };
  }, [
    orderId,
    entityId,
    mode,
    fetchUrl,
    initialOrder,
  ]);

  useEffect(() => {
    if (!order) return;
    setShippingDraft({
      courier: order.shipping_courier ?? "",
      service: order.shipping_service ?? "",
      tracking_number: order.shipping_tracking_number ?? "",
    });
  }, [order?.id, order?.shipping_courier, order?.shipping_service, order?.shipping_tracking_number]);

  const saveMarketplaceShipping = async () => {
    if (!order) return;
    const currentStatus = String(order.shipping_status ?? "PENDING").toUpperCase();
    const nextStatus = currentStatus === "PENDING" || currentStatus === "UNSELECTED" ? "SHIPPED" : "IN_TRANSIT";
    setShippingSaving(true);
    setShippingError(null);
    setShippingNotice(null);
    try {
      const token = typeof window !== "undefined"
        ? localStorage.getItem("user_token") || localStorage.getItem("access_token")
        : null;
      const response = await fetch(`${getApiBase()}/api/inventory/orders/${encodeURIComponent(order.id)}/marketplace-shipping`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({
          mode,
          entity_id: entityId,
          ...(mode === "TENANT" ? { tenant_id: entityId } : { unit_uuid: entityId }),
          ...shippingDraft,
          status: nextStatus,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
        throw new Error(message || `Informasi pengiriman gagal disimpan (${response.status}).`);
      }
      const updated = payload?.data ?? payload;
      setOrder((current) => current ? { ...current, ...updated } : current);
      window.dispatchEvent(new Event("aruna:marketplace-orders-updated"));
      setShippingNotice(nextStatus === "SHIPPED" ? "Pengiriman dicatat. Pembeli sudah menerima informasi kurir dan resi." : "Status pengiriman diperbarui menjadi dalam perjalanan.");
    } catch (cause) {
      setShippingError(cause instanceof Error ? cause.message : "Informasi pengiriman gagal disimpan.");
    } finally {
      setShippingSaving(false);
    }
  };

  const saveMarketplaceShippingQuote = async () => {
    if (!order) return;
    setQuoteSaving(true);
    setQuoteError(null);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("user_token") || localStorage.getItem("access_token") : null;
      const response = await fetch(`${getApiBase()}/api/inventory/orders/${encodeURIComponent(order.id)}/marketplace-shipping-quote`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ mode, entity_id: entityId, ...quoteDraft, amount: parseQuoteNumber(quoteDraft.amount), packaging_amount: chargePackaging ? parseQuoteNumber(quoteDraft.packaging_amount) : 0, package_weight_kg: parseQuoteNumber(quoteDraft.package_weight_kg), package_length_cm: parseQuoteNumber(quoteDraft.package_length_cm), package_width_cm: parseQuoteNumber(quoteDraft.package_width_cm), package_height_cm: parseQuoteNumber(quoteDraft.package_height_cm), estimated_min_days: Number(quoteDraft.estimated_min_days), estimated_max_days: Number(quoteDraft.estimated_max_days) }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || "Penawaran ongkir gagal disimpan.");
      setOrder((current) => current ? { ...current, ...payload, status: "WAITING_SELLER_SHIPPING_QUOTE", shipping_status: "QUOTE_OFFERED", shipping_cost: parseQuoteNumber(quoteDraft.amount) + (chargePackaging ? parseQuoteNumber(quoteDraft.packaging_amount) : 0), shipping_courier: quoteDraft.courier, shipping_service: quoteDraft.service } : current);
      window.dispatchEvent(new Event("aruna:marketplace-orders-updated"));
      setQuoteSuccessOpen(true);
    } catch (cause) {
      setQuoteError(cause instanceof Error ? cause.message : "Penawaran ongkir gagal disimpan.");
    } finally { setQuoteSaving(false); }
  };

  // ===================================================
  // TOTALS
  // ===================================================

  const totals = useMemo(() => {
    if (!order) {
      return {
        subtotal: 0,
        tax: 0,
        service: 0,
        dp: 0,
        total: 0,
      };
    }

    const subtotal =
      order.items?.reduce(
        (
          sum: number,
          item: OrderItem,
        ) =>
          sum +
          numberValue(
            item.total_price,
          ),
        0,
      ) ?? 0;

    const tax =
      numberValue(
        order.tax_amount,
      );

    const service =
      numberValue(
        order.service_amount,
      );

    const total =
      numberValue(
        order.total_amount,
      );

    const dp =
      numberValue(
        order.dp_amount,
      );

    return {
      subtotal,
      tax,
      service,
      dp,
      total,
    };
  }, [order]);

  // ===================================================
  // BACK
  // ===================================================

  const handleBack = () => {
    if (backUrl) {
      router.push(backUrl);
      return;
    }

    router.back();
  };

  // ===================================================
  // PRINT
  // ===================================================

  const handlePrint = () => {
    window.print();
  };

  const handlePrintShippingLabel = async () => {
    const previewWindow = window.open("about:blank", "_blank");
    if (!previewWindow) {
      window.alert("Izinkan pop-up untuk membuka label pengiriman.");
      return;
    }

    previewWindow.opener = null;
    previewWindow.document.write("<!doctype html><html lang=\"id\"><head><meta charset=\"utf-8\"><title>Menyiapkan label</title></head><body style=\"font:14px Arial,sans-serif;padding:24px;color:#344054\">Menyiapkan label pengiriman…</body></html>");
    previewWindow.document.close();

    try {
      const pdf = await createShippingLabelPdf(order, shippingDraft);
      const pdfUrl = URL.createObjectURL(pdf);
      previewWindow.location.replace(pdfUrl);
      window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 60_000);
    } catch (cause) {
      previewWindow.close();
      window.alert(cause instanceof Error ? cause.message : "Label pengiriman gagal dibuat.");
    }
  };

  // ===================================================
  // LOADING
  // ===================================================

  if (loading) {
    return (
      <div
        className="
          min-h-screen
          bg-[var(--background)]
          p-6
        "
      >
        <div
          className="
            mx-auto
            max-w-7xl
            animate-pulse
            space-y-6
          "
        >
          <div
            className="
              h-10
              w-72
              rounded-[14px]
              bg-[var(--surface-soft)]
            "
          />

          <div
            className="
              h-52
              rounded-[28px]
              bg-[var(--surface-soft)]
            "
          />

          <div
            className="
              grid
              gap-6
              lg:grid-cols-3
            "
          >
            <div
              className="
                h-72
                rounded-[24px]
                bg-[var(--surface-soft)]
              "
            />

            <div
              className="
                h-72
                rounded-[24px]
                bg-[var(--surface-soft)]
                lg:col-span-2
              "
            />
          </div>
        </div>
      </div>
    );
  }

  // ===================================================
  // ERROR
  // ===================================================

  if (error || !order) {
    return (
      <div
        className="
          flex
          min-h-screen
          items-center
          justify-center
          bg-[var(--background)]
          p-6
        "
      >
        <div
          className="
            w-full
            max-w-lg
            rounded-[28px]
            border
            border-[var(--border)]
            bg-[var(--surface)]
            p-8
            text-center
            shadow-xl
          "
        >
          <div
            className="
              mx-auto
              mb-5
              flex
              h-16
              w-16
              items-center
              justify-center
              rounded-[20px]
              border
              border-[color-mix(in_srgb,var(--danger)_20%,transparent)]
              bg-[color-mix(in_srgb,var(--danger)_9%,var(--surface))]
              text-[var(--danger)]
            "
          >
            <FileText size={28} />
          </div>

          <h1
            className="
              text-xl
              font-bold
              text-[var(--fg)]
            "
          >
            Pesanan tidak ditemukan
          </h1>

          <p
            className="
              mt-2
              text-sm
              leading-6
              text-[var(--text-soft)]
            "
          >
            {error ||
              "Data pesanan tidak tersedia."}
          </p>

          <div className="mt-6">
            <ActionButton
              onClick={handleBack}
            >
              <ArrowLeft size={16} />
              Kembali
            </ActionButton>
          </div>
        </div>
      </div>
    );
  }

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div
      className="
        min-h-screen
        bg-[var(--background)]
        pb-28
        text-[var(--fg)]
      "
      data-order-mode={mode}
      data-entity-id={entityId}
      data-tenant-id={
        ownership.tenant_id || ""
      }
      data-unit-uuid={
        ownership.unit_uuid || ""
      }
    >
      {/* =================================================
          PRINT STYLE
      ================================================= */}

      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }

          body {
            background: white !important;
          }

          .print-hidden {
            display: none !important;
          }

          .screen-only {
            display: none !important;
          }

          .print-only {
            display: block !important;
          }

          #print-area {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            color: #111827 !important;
            font-size: 10pt !important;
          }

          #print-area,
          #print-area * {
            visibility: visible !important;
            color: #111827 !important;
            background-color: transparent !important;
            border-color: #d1d5db !important;
            box-shadow: none !important;
            -webkit-print-color-adjust: economy !important;
            print-color-adjust: economy !important;
          }

          #print-area .print-grid-single {
            grid-template-columns: minmax(0, 1fr) !important;
          }

          #print-area .print-break-inside-avoid {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          #print-area h1,
          #print-area h2,
          #print-area h3 {
            color: #111827 !important;
          }

          #print-area .print-document {
            display: block !important;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
            background: #fff !important;
          }

          #print-area .print-table th,
          #print-area .print-table td {
            padding: 7px 8px !important;
            border-bottom: 1px solid #d1d5db !important;
            vertical-align: top !important;
          }

          #print-area .print-table thead th {
            border-top: 1px solid #9ca3af !important;
            border-bottom: 1px solid #9ca3af !important;
            background: #f3f4f6 !important;
            font-size: 8pt !important;
            letter-spacing: .04em !important;
            text-transform: uppercase !important;
          }

          #print-area .print-table tr {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          #print-area .print-section {
            margin-top: 16px !important;
          }

          #print-area .print-section-title {
            margin-bottom: 8px !important;
            padding-bottom: 5px !important;
            border-bottom: 1px solid #d1d5db !important;
            font-size: 9pt !important;
            font-weight: 800 !important;
            letter-spacing: .08em !important;
            text-transform: uppercase !important;
          }

          #print-area .print-keep-together {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          .print-break-inside-avoid {
            break-inside: avoid;
          }

          * {
            box-shadow: none !important;
          }
        }
      `}</style>

      {/* =================================================
          MAIN
      ================================================= */}

      <main
        className="
          space-y-6
          px-3
          py-6
          sm:px-4
        "
      >
        <section id="print-area" className="print-only print-document hidden text-slate-900">
          <header className="border-b-2 border-slate-900 pb-4">
            <div className="flex items-start justify-between gap-8">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-slate-500">Aruna Marketplace</p>
                <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-950">Ringkasan Pesanan</h1>
                <p className="mt-1 text-xs text-slate-600">Dokumen pemrosesan dan pengiriman pesanan pembeli.</p>
              </div>
              <div className="min-w-[190px] text-right">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">Nomor Pesanan</p>
                <p className="mt-1 text-lg font-black text-slate-950">{safeText(order.order_number)}</p>
                <p className="mt-1 text-xs text-slate-600">Tanggal {formatDate(order.order_date)}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-200 pt-3 text-xs">
              <div><p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Status Pesanan</p><p className="mt-1 font-bold">{formatMarketplaceOrderStatus(order.status)}</p></div>
              <div><p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Pembayaran</p><p className="mt-1 font-bold">{titleCase(order.payment_status)}</p></div>
              <div><p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Dicetak</p><p className="mt-1 font-bold">{formatDateTime(new Date().toISOString())}</p></div>
            </div>
          </header>

          <section className="print-section print-keep-together">
            <h2 className="print-section-title">Informasi Penerima</h2>
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-xs">
              <div><p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Nama</p><p className="mt-1 font-semibold">{safeText(order.customer_name)}</p></div>
              <div><p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Nomor Telepon</p><p className="mt-1 font-semibold">{safeText(order.customer_phone)}</p></div>
              <div><p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Email</p><p className="mt-1 font-semibold">{safeText(order.customer_email)}</p></div>
              <div><p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Alamat Pengiriman</p><p className="mt-1 whitespace-pre-line font-semibold">{safeText(order.customer_address)}</p></div>
            </div>
          </section>

          <section className="print-section">
            <h2 className="print-section-title">Rincian Barang</h2>
            <table className="print-table w-full border-collapse text-xs">
              <thead><tr><th className="w-9 text-center">No.</th><th>Nama Barang</th><th className="w-20 text-right">Jumlah</th><th className="w-28 text-right">Harga Satuan</th><th className="w-32 text-right">Subtotal</th></tr></thead>
              <tbody>
                {order.items?.map((item, index) => (
                  <tr key={item.id}>
                    <td className="text-center">{index + 1}</td>
                    <td className="font-semibold">{safeText(item.name)}</td>
                    <td className="text-right tabular-nums">{numberValue(item.quantity).toLocaleString("id-ID")}</td>
                    <td className="text-right tabular-nums">{rp(item.base_price)}</td>
                    <td className="text-right font-semibold tabular-nums">{rp(item.total_price)}</td>
                  </tr>
                ))}
                {(!order.items || order.items.length === 0) && <tr><td colSpan={5} className="py-5 text-center text-slate-500">Tidak ada rincian barang.</td></tr>}
              </tbody>
            </table>
          </section>

          <div className="print-section grid grid-cols-2 gap-8">
            <section className="print-keep-together">
              <h2 className="print-section-title">Informasi Pengiriman</h2>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between gap-4"><span className="text-slate-500">Kurir / layanan</span><strong className="text-right">{safeText(order.shipping_courier)}{order.shipping_service ? ` · ${order.shipping_service}` : ""}</strong></div>
                <div className="flex justify-between gap-4"><span className="text-slate-500">Nomor resi</span><strong className="text-right font-mono">{safeText(order.shipping_tracking_number)}</strong></div>
                <div className="flex justify-between gap-4"><span className="text-slate-500">Status pengiriman</span><strong className="text-right">{titleCase(order.shipping_status || "Belum diproses")}</strong></div>
                <div className="flex justify-between gap-4"><span className="text-slate-500">Ongkos kirim</span><strong className="text-right tabular-nums">{rp(order.shipping_cost)}</strong></div>
              </div>
            </section>
            <section className="print-keep-together">
              <h2 className="print-section-title">Ringkasan Biaya</h2>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between gap-4"><span className="text-slate-500">Subtotal barang</span><strong className="tabular-nums">{rp(totals.subtotal)}</strong></div>
                {totals.tax > 0 && <div className="flex justify-between gap-4"><span className="text-slate-500">Pajak</span><strong className="tabular-nums">{rp(totals.tax)}</strong></div>}
                {totals.service > 0 && <div className="flex justify-between gap-4"><span className="text-slate-500">Biaya layanan</span><strong className="tabular-nums">{rp(totals.service)}</strong></div>}
                <div className="mt-2 flex justify-between gap-4 border-t border-slate-400 pt-2 text-sm"><span className="font-extrabold">Total Pesanan</span><strong className="font-black tabular-nums">{rp(totals.total)}</strong></div>
              </div>
            </section>
          </div>

          {order.notes && <section className="print-section print-keep-together"><h2 className="print-section-title">Catatan Pesanan</h2><p className="whitespace-pre-line text-xs leading-5">{order.notes}</p></section>}
          <footer className="mt-6 border-t border-slate-300 pt-3 text-center text-[9px] text-slate-500">Ringkasan operasional pesanan marketplace · Dokumen ini bukan invoice pajak.</footer>
        </section>

        <PageHeader
          title={`Pesanan ${safeText(order.order_number)}`}
          subtitle={`${safeText(order.customer_name, "Pelanggan")} · ${formatDate(order.order_date)}`}
          badge={`Preview ${mode}`}
          icon={ReceiptText}
          actions={
            <ActionButton variant="outline" size="sm" icon={ArrowLeft} onClick={handleBack}>
              Kembali
            </ActionButton>
          }
          gradient
          className="screen-only rounded-[24px]"
        />

        <GlassCard className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <IconWrapper icon={ReceiptText} variant="primary" size={19} />
            <div>
              <h2 className="text-sm font-bold text-[var(--fg)]">Status Pesanan</h2>
              <p className="text-xs text-[var(--text-soft)]">Ringkasan status pesanan saat ini</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusPill color={getStatusPillColor(order.status)} label={`Pesanan · ${formatMarketplaceOrderStatus(order.status)}`} size="sm" />
            <StatusPill color={getStatusPillColor(order.payment_status)} label={`Pembayaran · ${titleCase(order.payment_status)}`} size="sm" />
            <StatusPill color={getStatusPillColor(order.production_status)} label={`Produksi · ${titleCase(order.production_status)}`} size="sm" />
          </div>
        </GlassCard>

        {order.customer_user_id && (
          <section className="overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] shadow-sm">
            <div className="flex flex-col gap-4 border-b border-[var(--border)] bg-[var(--surface-soft)]/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <SectionHeader
                icon={<Truck size={18} />}
                title="Pengiriman Marketplace"
                subtitle="Catat kurir dan resi agar pembeli dapat memantau pesanannya."
              />
              <StatusPill color={getStatusPillColor(order.shipping_status || "PENDING")} label={formatMarketplaceShippingStatus(order.shipping_status || "PENDING")} size="sm" />
            </div>

            {["QUOTE_PENDING", "QUOTE_OFFERED"].includes(String(order.shipping_status ?? "").toUpperCase()) && (
              <div className="border-b border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <div className="w-full rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 sm:p-5">
                  <div className="mb-4 flex items-start gap-3">
                    <IconWrapper icon={Truck} variant="primary" size={17} />
                    <div><h3 className="text-sm font-bold text-[var(--fg)]">{String(order.shipping_status).toUpperCase() === "QUOTE_OFFERED" ? "Penawaran pengiriman terkirim" : "Tentukan ongkir produk rakitan"}</h3><p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Isi berat dan ukuran paket setelah dikemas, tarif kurir, serta estimasi tiba. Biaya kemasan dapat ditambahkan bila diperlukan. Pembeli meninjau total biaya sebelum pembayaran.</p></div>
                  </div>
                  {String(order.shipping_status).toUpperCase() === "QUOTE_PENDING" ? <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-9">
                      <label className="text-xs font-semibold text-[var(--text-soft)] lg:col-span-3">Kurir<input value={quoteDraft.courier} onChange={(e) => setQuoteDraft((v) => ({ ...v, courier: e.target.value }))} placeholder="Contoh: JNE" maxLength={50} className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--fg)]" /></label>
                      <label className="text-xs font-semibold text-[var(--text-soft)] lg:col-span-3">Layanan<input value={quoteDraft.service} onChange={(e) => setQuoteDraft((v) => ({ ...v, service: e.target.value }))} placeholder="Contoh: Reguler" maxLength={80} className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--fg)]" /></label>
                      <label className="text-xs font-semibold text-[var(--text-soft)] lg:col-span-3">Ongkir kurir (Rp)<input type="text" inputMode="numeric" value={quoteDraft.amount} onChange={(e) => setQuoteDraft((v) => ({ ...v, amount: formatQuoteIntegerInput(e.target.value) }))} onBlur={() => setQuoteDraft((v) => ({ ...v, amount: formatQuoteIntegerInput(v.amount) }))} placeholder="0" className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-right text-sm text-[var(--fg)] placeholder:text-[var(--text-soft)]/60 focus:placeholder:text-transparent" /></label>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-9">
                      <label className="text-xs font-semibold text-[var(--text-soft)] lg:col-span-3">Berat paket (kg)<input type="text" inputMode="decimal" value={quoteDraft.package_weight_kg} onChange={(e) => setQuoteDraft((v) => ({ ...v, package_weight_kg: formatQuoteDecimalInput(e.target.value) }))} onBlur={() => setQuoteDraft((v) => ({ ...v, package_weight_kg: formatQuoteDecimalInput(v.package_weight_kg, true) }))} placeholder="0.00" className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-right text-sm text-[var(--fg)] placeholder:text-[var(--text-soft)]/60 focus:placeholder:text-transparent" /></label>
                      <label className="text-xs font-semibold text-[var(--text-soft)] lg:col-span-2">Panjang (cm)<input type="text" inputMode="decimal" value={quoteDraft.package_length_cm} onChange={(e) => setQuoteDraft((v) => ({ ...v, package_length_cm: formatQuoteDecimalInput(e.target.value) }))} onBlur={() => setQuoteDraft((v) => ({ ...v, package_length_cm: formatQuoteDecimalInput(v.package_length_cm, true) }))} placeholder="0.00" className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-right text-sm text-[var(--fg)] placeholder:text-[var(--text-soft)]/60 focus:placeholder:text-transparent" /></label>
                      <label className="text-xs font-semibold text-[var(--text-soft)] lg:col-span-2">Lebar (cm)<input type="text" inputMode="decimal" value={quoteDraft.package_width_cm} onChange={(e) => setQuoteDraft((v) => ({ ...v, package_width_cm: formatQuoteDecimalInput(e.target.value) }))} onBlur={() => setQuoteDraft((v) => ({ ...v, package_width_cm: formatQuoteDecimalInput(v.package_width_cm, true) }))} placeholder="0.00" className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-right text-sm text-[var(--fg)] placeholder:text-[var(--text-soft)]/60 focus:placeholder:text-transparent" /></label>
                      <label className="text-xs font-semibold text-[var(--text-soft)] lg:col-span-2">Tinggi (cm)<input type="text" inputMode="decimal" value={quoteDraft.package_height_cm} onChange={(e) => setQuoteDraft((v) => ({ ...v, package_height_cm: formatQuoteDecimalInput(e.target.value) }))} onBlur={() => setQuoteDraft((v) => ({ ...v, package_height_cm: formatQuoteDecimalInput(v.package_height_cm, true) }))} placeholder="0.00" className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-right text-sm text-[var(--fg)] placeholder:text-[var(--text-soft)]/60 focus:placeholder:text-transparent" /></label>
                    </div>
                    <div className="grid gap-3 lg:grid-cols-3">
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)]/50 p-3 lg:col-span-2">
                        <div><p className="text-xs font-bold text-[var(--fg)]">Estimasi pengiriman</p><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Hari kerja setelah paket diserahkan ke kurir.</p></div>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          <label className="text-[11px] font-semibold text-[var(--text-soft)]">Paling cepat (hari)<input type="text" inputMode="numeric" value={quoteDraft.estimated_min_days} onChange={(e) => setQuoteDraft((v) => ({ ...v, estimated_min_days: e.target.value.replace(/\D/g, "").slice(0, 3) }))} placeholder="2" className="mt-1 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-right text-sm text-[var(--fg)] placeholder:text-[var(--text-soft)]/60 focus:placeholder:text-transparent" /></label>
                          <label className="text-[11px] font-semibold text-[var(--text-soft)]">Paling lama (hari)<input type="text" inputMode="numeric" value={quoteDraft.estimated_max_days} onChange={(e) => setQuoteDraft((v) => ({ ...v, estimated_max_days: e.target.value.replace(/\D/g, "").slice(0, 3) }))} placeholder="4" className="mt-1 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-right text-sm text-[var(--fg)] placeholder:text-[var(--text-soft)]/60 focus:placeholder:text-transparent" /></label>
                        </div>
                      </div>
                      <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)]/50 p-3">
                        <CheckboxFilterItem id="quote-packaging-toggle" size="sm" variant="soft" checked={chargePackaging} onChange={(checked) => { setChargePackaging(checked); setQuoteDraft((v) => ({ ...v, packaging_amount: checked ? "" : "0" })); }} label="Tambahkan biaya kemasan khusus" description="Opsional. Jika tidak dicentang, biaya kemasan Rp0." />
                        <label className="block text-[11px] font-semibold text-[var(--text-soft)]">Biaya kemasan (Rp)<input type="text" inputMode="numeric" value={chargePackaging ? quoteDraft.packaging_amount : "0"} onChange={(e) => setQuoteDraft((v) => ({ ...v, packaging_amount: formatQuoteIntegerInput(e.target.value) }))} onBlur={() => setQuoteDraft((v) => ({ ...v, packaging_amount: formatQuoteIntegerInput(v.packaging_amount) }))} disabled={!chargePackaging} placeholder="0" className="mt-1 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-right text-sm text-[var(--fg)] placeholder:text-[var(--text-soft)]/60 focus:placeholder:text-transparent disabled:opacity-50" /></label>
                      </div>
                    </div>
                    {quoteError && <p role="alert" className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs text-rose-600 sm:col-span-2 lg:col-span-3">{quoteError}</p>}
                    {quoteMissingFields.length > 0 && <p role="status" className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs leading-5 text-amber-800 dark:text-amber-200">Lengkapi atau periksa: {quoteMissingFields.join(", ")}.</p>}
                    <p className="text-xs text-[var(--text-soft)]">Setelah data lengkap, kirim penawaran menggunakan tombol sticky di bagian bawah halaman.</p>
                  </div> : <div className="space-y-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-3 text-sm text-emerald-800 dark:text-emerald-200"><p className="font-semibold">Menunggu pembeli meninjau dan menyetujui penawaran. Pembayaran baru terbuka setelah persetujuan.</p>{order.shipping_quote && <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-emerald-500/15 pt-2 text-xs font-medium"><span>{order.shipping_quote.courier} · {order.shipping_quote.service}</span><span>Estimasi {order.shipping_quote.estimated_min_days}–{order.shipping_quote.estimated_max_days} hari kerja</span><span>Ongkir kurir Rp {Math.round(Number(order.shipping_quote.shipping_amount || 0)).toLocaleString("id-ID")}</span>{Number(order.shipping_quote.packaging_amount || 0) > 0 && <span>Kemasan Rp {Math.round(Number(order.shipping_quote.packaging_amount)).toLocaleString("id-ID")}</span>}</div>}</div>}
                </div>
              </div>
            )}
            <div className={`${["QUOTE_PENDING", "QUOTE_OFFERED"].includes(String(order.shipping_status ?? "").toUpperCase()) ? "hidden" : "print-grid-single grid gap-5 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.9fr)]"}`}>
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <InfoRow icon={<Truck size={16} />} label="Kurir" value={order.shipping_courier || "Belum ditentukan"} />
                  <InfoRow icon={<Package size={16} />} label="Layanan" value={order.shipping_service || "Belum ditentukan"} />
                  <InfoRow icon={<Hash size={16} />} label="Nomor resi" value={order.shipping_tracking_number || "Belum tersedia"} />
                  <InfoRow icon={<Clock3 size={16} />} label="Pembaruan terakhir" value={order.updated_at ? formatDateTime(order.updated_at) : "Belum ada pembaruan"} />
                </div>
                <div className="rounded-2xl border border-[color-mix(in_srgb,var(--brand-primary)_16%,var(--border))] bg-[color-mix(in_srgb,var(--brand-primary)_5%,var(--surface))] p-4">
                  <div className="flex items-start gap-3">
                    <IconWrapper icon={ShieldCheck} variant="primary" size={17} />
                    <p className="text-xs leading-5 text-[var(--text-soft)]">
                      Dana penjual baru masuk rekap pembayaran setelah pembeli mengonfirmasi barang diterima. Status diterima tidak dapat ditetapkan dari akun penjual.
                    </p>
                  </div>
                </div>
              </div>

              {String(order.shipping_status ?? "PENDING").toUpperCase() === "DELIVERED" ? (
                <div className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-5 py-6 text-center">
                  <CheckCircle2 size={28} className="text-emerald-600" />
                  <p className="mt-2 text-sm font-bold text-[var(--fg)]">Pesanan sudah diterima</p>
                  <p className="mt-1 max-w-sm text-xs leading-5 text-[var(--text-soft)]">Pembeli telah mengonfirmasi penerimaan. Pesanan ini siap masuk rekap pembayaran penjual.</p>
                </div>
              ) : (
                <div className="print-hidden space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)]/45 p-4 sm:p-5">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--fg)]">Perbarui informasi pengiriman</h3>
                    <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                      {paymentConfirmed ? "Masukkan kurir dan resi setelah paket diserahkan kepada kurir." : "Form aktif setelah pembayaran pembeli dikonfirmasi."}
                    </p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="space-y-1.5 text-xs font-semibold text-[var(--text-soft)]">
                      Kurir <span className="text-rose-500">*</span>
                      <input value={shippingDraft.courier} onChange={(event) => setShippingDraft((value) => ({ ...value, courier: event.target.value }))} placeholder="Contoh: JNE, J&T, kurir toko" maxLength={50} disabled={shippingSaving || !paymentConfirmed} className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--fg)] outline-none transition placeholder:text-[var(--text-soft)]/70 focus:border-[var(--brand-primary)] disabled:opacity-55" />
                    </label>
                    <label className="space-y-1.5 text-xs font-semibold text-[var(--text-soft)]">
                      Layanan
                      <input value={shippingDraft.service} onChange={(event) => setShippingDraft((value) => ({ ...value, service: event.target.value }))} placeholder="Reguler, same day, dan lainnya" maxLength={80} disabled={shippingSaving || !paymentConfirmed} className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--fg)] outline-none transition placeholder:text-[var(--text-soft)]/70 focus:border-[var(--brand-primary)] disabled:opacity-55" />
                    </label>
                    <label className="space-y-1.5 text-xs font-semibold text-[var(--text-soft)] sm:col-span-2">
                      Nomor resi <span className="text-rose-500">*</span>
                      <input value={shippingDraft.tracking_number} onChange={(event) => setShippingDraft((value) => ({ ...value, tracking_number: event.target.value }))} placeholder="Masukkan nomor resi pengiriman" maxLength={100} disabled={shippingSaving || !paymentConfirmed} className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--fg)] outline-none transition placeholder:text-[var(--text-soft)]/70 focus:border-[var(--brand-primary)] disabled:opacity-55" />
                    </label>
                  </div>
                  {shippingError && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-xs text-rose-600">{shippingError}</p>}
                  {shippingNotice && <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">{shippingNotice}</p>}
                  {String(order.shipping_status ?? "PENDING").toUpperCase() !== "IN_TRANSIT" && (
                    <button type="button" onClick={() => void saveMarketplaceShipping()} disabled={shippingSaving || !paymentConfirmed || !shippingDraft.courier.trim() || !shippingDraft.tracking_number.trim()} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
                      {shippingSaving ? <RefreshCw size={15} className="animate-spin" /> : <Send size={15} />}
                      {shippingSaving ? "Menyimpan…" : ["SHIPPED", "BOOKED", "PICKED_UP"].includes(String(order.shipping_status ?? "PENDING").toUpperCase()) ? "Tandai dalam perjalanan" : "Catat paket dikirim"}
                    </button>
                  )}
                  {String(order.shipping_status ?? "PENDING").toUpperCase() === "IN_TRANSIT" && <p className="text-[11px] leading-5 text-[var(--text-soft)]">Status menunggu konfirmasi penerimaan dari pembeli.</p>}
                </div>
              )}
            </div>
          </section>
        )}
        {/* =================================================
            CUSTOMER + PIC
        ================================================= */}

        <section
          className="
            grid
            gap-6
            lg:grid-cols-2
          "
        >
          <div
            className="
              rounded-[24px]
              border
              border-[var(--border)]
              bg-[var(--surface)]
              p-5
              shadow-sm
              sm:p-6
            "
          >
            <SectionHeader
              icon={<User size={18} />}
              title="Informasi Pelanggan"
              subtitle="Data customer pada pesanan"
            />

            <div
              className="
                mt-5
                grid
                gap-4
                sm:grid-cols-2
              "
            >
              <InfoRow
                icon={<User size={16} />}
                label="Nama"
                value={
                  order.customer_name
                }
              />

              <InfoRow
                icon={
                  <Phone size={16} />
                }
                label="Telepon"
                value={
                  order.customer_phone
                }
              />

              <InfoRow
                icon={
                  <Mail size={16} />
                }
                label="Email"
                value={
                  order.customer_email
                }
              />

              <InfoRow
                icon={
                  <MapPin size={16} />
                }
                label="Alamat"
                value={
                  order.customer_address
                }
              />
            </div>
          </div>

          <div
            className="
              rounded-[24px]
              border
              border-[var(--border)]
              bg-[var(--surface)]
              p-5
              shadow-sm
              sm:p-6
            "
          >
            <SectionHeader
              icon={<Users size={18} />}
              title="Person In Charge"
              subtitle="PIC yang menangani pesanan"
            />

            <div
              className="
                mt-5
                grid
                gap-4
                sm:grid-cols-2
              "
            >
              <InfoRow
                icon={<Hash size={16} />}
                label="PIC ID"
                value={order.pic_id}
              />

              <InfoRow
                icon={<User size={16} />}
                label="Nama PIC"
                value={order.pic_name}
              />

              <InfoRow
                icon={
                  <Phone size={16} />
                }
                label="Telepon PIC"
                value={order.pic_phone}
              />

              <InfoRow
                icon={
                  <CalendarDays
                    size={16}
                  />
                }
                label="Tanggal Ambil"
                value={
                  order.pickup_date
                    ? formatDate(
                        order.pickup_date,
                      )
                    : "-"
                }
              />
            </div>

            {order.pickup_time && (
              <div className="mt-4">
                <InfoRow
                  icon={
                    <Clock3 size={16} />
                  }
                  label="Waktu Ambil"
                  value={
                    order.pickup_time
                  }
                />
              </div>
            )}
          </div>
        </section>

        {/* =================================================
            ITEMS
        ================================================= */}

        <section
          className="
            rounded-[24px]
            border
            border-[var(--border)]
            bg-[var(--surface)]
            p-5
            shadow-sm
            sm:p-6
          "
        >
          <SectionHeader
            icon={
              <ShoppingBag size={18} />
            }
            title="Detail Pesanan"
            subtitle={`${order.items?.length || 0} item dalam pesanan`}
          />

          <div className="mt-5 space-y-4">
            {order.items?.map(
              (
                item: OrderItem,
                index: number,
              ) => (
                <OrderItemCard
                  key={item.id}
                  item={item}
                  index={index}
                />
              ),
            )}

            {(!order.items ||
              order.items.length === 0) && (
              <div
                className="
                  rounded-[20px]
                  border
                  border-dashed
                  border-[var(--border)]
                  p-10
                  text-center
                  text-sm
                  text-[var(--text-soft)]
                "
              >
                Tidak ada item pada
                pesanan ini.
              </div>
            )}
          </div>
        </section>

        {/* =================================================
            PAYMENT + TOTAL
        ================================================= */}

        <section
          className="
            grid
            gap-6
            lg:grid-cols-5
          "
        >
          <div
            className="
              rounded-[24px]
              border
              border-[var(--border)]
              bg-[var(--surface)]
              p-5
              shadow-sm
              sm:p-6
              lg:col-span-2
            "
          >
            <SectionHeader
              icon={
                <CreditCard size={18} />
              }
              title="Status Pembayaran"
              subtitle="Ringkasan pembayaran"
            />

            <div
              className="
                mt-5
                space-y-4
              "
            >
              <PaymentRow
                label="Grand Total"
                value={rp(totals.total)}
                strong
              />

              <PaymentRow
                label="Uang Muka"
                value={rp(totals.dp)}
              />

              <div
                className="
                  border-t
                  border-[var(--border)]
                  pt-4
                "
              >
                <PaymentRow
                  label={
                    totals.dp >
                    totals.total
                      ? "Kelebihan"
                      : "Sisa Pembayaran"
                  }
                  value={rp(
                    Math.abs(
                      totals.total -
                        totals.dp,
                    ),
                  )}
                  strong
                  accent={
                    totals.dp >=
                    totals.total
                  }
                />
              </div>

              <div
                className="
                  rounded-[18px]
                  border
                  border-[color-mix(in_srgb,var(--brand-primary)_18%,transparent)]
                  bg-[color-mix(in_srgb,var(--brand-primary)_7%,var(--surface))]
                  p-4
                "
              >
                <div
                  className="
                    flex
                    items-center
                    gap-2
                    text-xs
                    font-bold
                    uppercase
                    tracking-[0.1em]
                    text-[var(--brand-primary)]
                  "
                >
                  <ShieldCheck size={15} />
                  Payment Status
                </div>

                <div
                  className="
                    mt-2
                    text-lg
                    font-black
                    text-[var(--fg)]
                  "
                >
                  {titleCase(
                    order.payment_status,
                  )}
                </div>
              </div>
            </div>
          </div>

          <div
            className="
              relative
              overflow-hidden
              rounded-[24px]
              border
              border-[color-mix(in_srgb,var(--success)_18%,var(--border))]
              bg-[color-mix(in_srgb,var(--success)_5%,var(--surface))]
              p-5
              shadow-sm
              sm:p-6
              lg:col-span-3
            "
          >
            <div
              className="
                pointer-events-none
                absolute
                -right-16
                -top-16
                h-48
                w-48
                rounded-full
                bg-[color-mix(in_srgb,var(--success)_15%,transparent)]
                blur-3xl
              "
            />

            <div className="relative">
              <SectionHeader
                icon={
                  <WalletCards
                    size={18}
                  />
                }
                title="Ringkasan Tagihan"
                subtitle="Perincian nilai pesanan"
              />

              <div
                className="
                  mt-5
                  space-y-2
                "
              >
                <PaymentRow
                  label="Sub Total"
                  value={rp(
                    totals.subtotal,
                  )}
                />

                <PaymentRow
                  label="PPN"
                  value={rp(totals.tax)}
                />

                <PaymentRow
                  label="Service"
                  value={rp(
                    totals.service,
                  )}
                />

                {String(order.shipping_status ?? "").toUpperCase() === "QUOTE_PENDING" && String(order.shipping_quote?.status ?? "").toUpperCase() !== "OFFERED" && (
                  <PaymentRow label="Ongkir produk rakitan" value="Menunggu penjual" />
                )}
                {["OFFERED", "ACCEPTED"].includes(String(order.shipping_quote?.status ?? "").toUpperCase()) && (
                  <div className="space-y-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-3">
                    <PaymentRow label="Ongkir kurir" value={rp(numberValue(order.shipping_quote?.shipping_amount))} />
                    {numberValue(order.shipping_quote?.packaging_amount) > 0 && <PaymentRow label="Biaya kemasan" value={rp(numberValue(order.shipping_quote?.packaging_amount))} />}
                    <PaymentRow label="Estimasi tiba" value={`${order.shipping_quote?.estimated_min_days}–${order.shipping_quote?.estimated_max_days} hari kerja`} />
                    <div className="border-t border-[var(--border-soft)] pt-1.5">
                      <PaymentRow label={String(order.shipping_quote?.status).toUpperCase() === "ACCEPTED" ? "Total biaya pengiriman" : "Total penawaran pengiriman"} value={rp(numberValue(order.shipping_quote?.shipping_amount) + numberValue(order.shipping_quote?.packaging_amount))} strong accent />
                    </div>
                    {String(order.shipping_quote?.status).toUpperCase() === "OFFERED" && <p className="pt-1 text-[10px] leading-4 text-[var(--text-soft)]">Belum masuk Grand Total; menunggu persetujuan buyer.</p>}
                  </div>
                )}

                <div
                  className="
                    my-3
                    border-t
                    border-[color-mix(in_srgb,var(--success)_20%,var(--border))]
                  "
                />

                <div
                  className="
                    flex
                    items-end
                    justify-between
                    gap-4
                  "
                >
                  <div>
                    <div
                      className="
                        text-xs
                        font-bold
                        uppercase
                        tracking-[0.1em]
                        text-[var(--success)]
                      "
                    >
                      Grand Total
                    </div>

                    <div
                      className="
                        mt-1
                        text-3xl
                        font-black
                        tracking-tight
                        text-[var(--success)]
                      "
                    >
                      {rp(totals.total)}
                    </div>
                  </div>

                  <CheckCircle2
                    size={32}
                    className="
                      text-[var(--success)]
                    "
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================
            PICKUP + NOTES
        ================================================= */}

        <section
          className="
            grid
            gap-6
            lg:grid-cols-2
          "
        >
          <div
            className="
              rounded-[24px]
              border
              border-[var(--border)]
              bg-[var(--surface)]
              p-5
              shadow-sm
              sm:p-6
            "
          >
            <SectionHeader
              icon={<Truck size={18} />}
              title="Pengambilan"
              subtitle="Jadwal pickup pesanan"
            />

            <div
              className="
                mt-5
                grid
                gap-4
                sm:grid-cols-2
              "
            >
              <InfoRow
                icon={
                  <CalendarDays
                    size={16}
                  />
                }
                label="Tanggal"
                value={
                  order.pickup_date
                    ? formatDate(
                        order.pickup_date,
                      )
                    : "-"
                }
              />

              <InfoRow
                icon={
                  <Clock3 size={16} />
                }
                label="Waktu"
                value={
                  order.pickup_time ||
                  "-"
                }
              />
            </div>
          </div>

          <div
            className="
              rounded-[24px]
              border
              border-[var(--border)]
              bg-[var(--surface)]
              p-5
              shadow-sm
              sm:p-6
            "
          >
            <SectionHeader
              icon={
                <FileText size={18} />
              }
              title="Catatan Pesanan"
              subtitle="Informasi tambahan"
            />

            <div
              className="
                mt-5
                min-h-[90px]
                whitespace-pre-line
                rounded-[18px]
                border
                border-[var(--border)]
                bg-[var(--surface-soft)]
                p-4
                text-sm
                leading-6
                text-[var(--fg)]
              "
            >
              {order.notes ||
                "Tidak ada catatan."}
            </div>
          </div>
        </section>

        {/* =================================================
            INFORMASI WAKTU
        ================================================= */}

        <GlassCard className="p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <InfoRow
              icon={<CalendarDays size={16} />}
              label="Dibuat"
              value={order.created_at ? formatDateTime(order.created_at) : "-"}
            />
            <InfoRow
              icon={<Clock3 size={16} />}
              label="Diperbarui"
              value={order.updated_at ? formatDateTime(order.updated_at) : "-"}
            />
          </div>
        </GlassCard>
      </main>

      <StickyActionCard
        icon={isMarketplaceQuotePending || isMarketplaceQuoteOffered ? <Truck size={17} /> : <Printer size={17} />}
        title={isMarketplaceQuotePending || isMarketplaceQuoteOffered ? "Penawaran ongkir" : "Dokumen pesanan"}
        description={isMarketplaceQuotePending
          ? "Lengkapi data paket dan tarif sebelum mengajukan penawaran kepada pembeli."
          : isMarketplaceQuoteOffered
            ? "Menunggu buyer meninjau dan menyetujui penawaran ongkir."
            : "Cetak ringkasan atau label pengiriman"}
        className="print-hidden w-full px-3 sm:px-4"
        bottomClassName="bottom-3 sm:bottom-4"
        actionsClassName="flex-col sm:flex-row"
        actions={
          isMarketplaceQuoteOffered ? null : isMarketplaceQuotePending ? (
            <QuickAction
              label={quoteSaving ? "Mengirim penawaran..." : "Ajukan Penawaran Ongkir"}
              icon={Send}
              variant="primary"
              onClick={() => void saveMarketplaceShippingQuote()}
              disabled={quoteMissingFields.length > 0}
              loading={quoteSaving}
              fullWidth
              className="sm:w-auto"
            />
          ) : (
            <>
              {order.customer_user_id && (
                <QuickAction label="Cetak Label Pengiriman" icon={Truck} variant="secondary" onClick={handlePrintShippingLabel} fullWidth className="sm:w-auto" />
              )}
              <QuickAction label="Cetak Ringkasan" icon={Printer} variant="primary" onClick={handlePrint} fullWidth className="sm:w-auto" />
            </>
          )
        }
      />
      <BaseModal
        open={quoteSuccessOpen}
        onClose={() => {
          setQuoteSuccessOpen(false);
          handleBack();
        }}
        title="Penawaran ongkir terkirim"
        subtitle="Pembeli sudah mendapat pemberitahuan untuk meninjau biaya pengiriman."
        icon={<CheckCircle2 size={19} />}
        size="sm"
        closeOnOverlay={false}
        closeOnEsc={false}
        footer={
          <div className="flex w-full justify-end">
            <QuickAction
              label="OK"
              variant="primary"
              onClick={() => {
                setQuoteSuccessOpen(false);
                handleBack();
              }}
            />
          </div>
        }
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">
          Penawaran berhasil disimpan. Buyer dapat menyetujui ongkir dan biaya kemasan sebelum melanjutkan pembayaran.
        </p>
      </BaseModal>
    </div>
  );
}
