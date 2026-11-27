//================================================================================
// apps/web/app/dashboard/(company)/business-partners/purchase-order/components/PurchaseOrderDetailDrawer.tsx
//================================================================================

"use client";

import {
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Landmark,
  Package,
  Truck,
  UserRound,
  XCircle,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  PurchaseOrder,
} from "./PurchaseOrderFormDrawer";

/* =====================================================
   PROPS
===================================================== */

interface PurchaseOrderDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  purchaseOrder:
    | PurchaseOrder
    | null;
}

/* =====================================================
   HELPERS
===================================================== */

function numberValue(
  value:
    | string
    | number
    | null
    | undefined,
) {
  const parsed =
    Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : 0;
}

function formatCurrency(
  value:
    | string
    | number
    | null
    | undefined,
) {
  return new Intl.NumberFormat(
    "id-ID",
    {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    },
  ).format(
    numberValue(value),
  );
}

function formatDate(
  value?:
    | string
    | null,
) {
  if (!value) {
    return "-";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "id-ID",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    },
  ).format(date);
}

function formatDateTime(
  value?:
    | string
    | null,
) {
  if (!value) {
    return "-";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "id-ID",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  ).format(date);
}

/* =====================================================
   STATUS
===================================================== */

function getStatusLabel(
  status?: string,
) {
  switch (status) {
    case "submitted":
      return "Diajukan";

    case "approved":
      return "Disetujui";

    case "rejected":
      return "Ditolak";

    case "completed":
      return "Selesai";

    case "cancelled":
      return "Dibatalkan";

    case "draft":
    default:
      return "Draft";
  }
}

function getStatusClass(
  status?: string,
) {
  switch (status) {
    case "submitted":
      return `
        border-[var(--warning)]/20
        bg-[var(--warning)]/10
        text-[var(--warning)]
      `;

    case "approved":
      return `
        border-[var(--success)]/20
        bg-[var(--success)]/10
        text-[var(--success)]
      `;

    case "rejected":
      return `
        border-[var(--danger)]/20
        bg-[var(--danger)]/10
        text-[var(--danger)]
      `;

    case "completed":
      return `
        border-[var(--info)]/20
        bg-[var(--info)]/10
        text-[var(--info)]
      `;

    case "cancelled":
      return `
        border-[var(--text-soft)]/20
        bg-[var(--text-soft)]/10
        text-[var(--text-soft)]
      `;

    case "draft":
    default:
      return `
        border-[var(--border-soft)]
        bg-[var(--surface)]
        text-[var(--text-soft)]
      `;
  }
}

function StatusIcon({
  status,
}: {
  status?: string;
}) {
  switch (status) {
    case "approved":
      return (
        <CheckCircle2
          size={14}
        />
      );

    case "rejected":
      return (
        <XCircle
          size={14}
        />
      );

    case "submitted":
      return (
        <Clock3
          size={14}
        />
      );

    case "completed":
      return (
        <BadgeCheck
          size={14}
        />
      );

    case "cancelled":
      return (
        <XCircle
          size={14}
        />
      );

    default:
      return (
        <FileText
          size={14}
        />
      );
  }
}

/* =====================================================
   INFO ITEM
===================================================== */

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?:
    | string
    | null;
}) {
  return (
    <div
      className="
        rounded-xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        p-3
      "
    >
      <div
        className="
          flex
          items-start
          gap-3
        "
      >
        <div
          className="
            flex
            h-8
            w-8
            shrink-0
            items-center
            justify-center
            rounded-lg
            bg-[var(--brand-primary-soft)]
            text-[var(--primary)]
          "
        >
          {icon}
        </div>

        <div
          className="
            min-w-0
            flex-1
          "
        >
          <p
            className="
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
            "
          >
            {label}
          </p>

          <p
            className="
              mt-1
              break-words
              text-sm
              font-medium
              leading-5
              text-[var(--fg)]
            "
          >
            {value?.trim() || "-"}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =====================================================
   SECTION
===================================================== */

function DetailSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-4
        sm:p-5
      "
    >
      <div className="mb-4">
        <h3
          className="
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {title}
        </h3>

        {description && (
          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-muted)]
            "
          >
            {description}
          </p>
        )}
      </div>

      {children}
    </section>
  );
}

/* =====================================================
   COMPONENT
===================================================== */

export default function PurchaseOrderDetailDrawer({
  open,
  onClose,
  purchaseOrder,
}: PurchaseOrderDetailDrawerProps) {
  if (!purchaseOrder) {
    return null;
  }

  /*
   * PurchaseOrder dari PurchaseOrderFormDrawer
   * memiliki items yang bisa undefined.
   *
   * Normalisasi menjadi array agar aman
   * digunakan dengan .length dan .map().
   */
  const items =
    Array.isArray(
      purchaseOrder.items,
    )
      ? purchaseOrder.items
      : [];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Detail Purchase Order"
      description="Informasi lengkap purchase order."
      size="lg"
      contentClassName="
        px-4
        pb-8
        pt-5
        sm:px-5
      "
      footer={
        <ActionButton
          variant="outline"
          className="
            w-full
            justify-center
          "
          onClick={onClose}
        >
          Tutup
        </ActionButton>
      }
    >
      <div className="space-y-5">

        {/* =================================================
            HEADER
        ================================================= */}

        <div
          className="
            overflow-hidden
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
          "
        >
          <div
            className="
              flex
              flex-col
              gap-4
              p-5
              sm:flex-row
              sm:items-start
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
                  h-12
                  w-12
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--primary)]
                "
              >
                <Truck size={22} />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-[0.14em]
                    text-[var(--text-soft)]
                  "
                >
                  Purchase Order
                </p>

                <h2
                  className="
                    mt-1
                    truncate
                    text-base
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {purchaseOrder.po_number ||
                    "PO Tanpa Nomor"}
                </h2>

                <p
                  className="
                    mt-0.5
                    text-xs
                    text-[var(--text-soft)]
                  "
                >
                  {formatDate(
                    purchaseOrder.po_date,
                  )}
                </p>
              </div>
            </div>

            <div
              className={`
                inline-flex
                w-fit
                shrink-0
                items-center
                gap-2
                rounded-full
                border
                px-3
                py-1.5
                text-[10px]
                font-semibold
                ${getStatusClass(
                  purchaseOrder.status,
                )}
              `}
            >
              <StatusIcon
                status={
                  purchaseOrder.status
                }
              />

              {getStatusLabel(
                purchaseOrder.status,
              )}
            </div>
          </div>
        </div>

        {/* =================================================
            INFORMASI PO
        ================================================= */}

        <DetailSection
          title="Informasi Purchase Order"
          description="Informasi dasar purchase order."
        >
          <div
            className="
              grid
              grid-cols-1
              gap-3
              sm:grid-cols-2
            "
          >
            <InfoItem
              icon={
                <FileText
                  size={15}
                />
              }
              label="Nomor PO"
              value={
                purchaseOrder.po_number
              }
            />

            <InfoItem
              icon={
                <CalendarDays
                  size={15}
                />
              }
              label="Tanggal PO"
              value={formatDate(
                purchaseOrder.po_date,
              )}
            />

            <InfoItem
              icon={
                <CalendarDays
                  size={15}
                />
              }
              label="Perkiraan Pengiriman"
              value={formatDate(
                purchaseOrder.expected_delivery_date,
              )}
            />

            <InfoItem
              icon={
                <Building2
                  size={15}
                />
              }
              label="Unit Usaha"
              value={
                purchaseOrder.unit_uuid
              }
            />

            <InfoItem
              icon={
                <Landmark
                  size={15}
                />
              }
              label="Supplier"
              value={
                purchaseOrder.supplier_uuid
              }
            />
          </div>
        </DetailSection>

        {/* =================================================
            ITEMS
        ================================================= */}

        <DetailSection
          title="Daftar Product"
          description={`${items.length} item dalam purchase order.`}
        >
          {items.length > 0 ? (
            <div className="space-y-3">
              {items.map(
                (
                  item,
                  index,
                ) => {
                  const quantity =
                    numberValue(
                      item.quantity,
                    );

                  const unitPrice =
                    numberValue(
                      item.unit_price,
                    );

                  const discount =
                    numberValue(
                      item.discount,
                    );

                  const tax =
                    numberValue(
                      item.tax,
                    );

                  const subtotal =
                    numberValue(
                      item.subtotal,
                    );

                  return (
                    <div
                      key={`${item.product_id}-${index}`}
                      className="
                        rounded-xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--surface)]
                        p-4
                      "
                    >
                      <div
                        className="
                          flex
                          items-start
                          gap-3
                        "
                      >
                        <div
                          className="
                            flex
                            h-9
                            w-9
                            shrink-0
                            items-center
                            justify-center
                            rounded-lg
                            bg-[var(--brand-primary-soft)]
                            text-[var(--primary)]
                          "
                        >
                          <Package
                            size={17}
                          />
                        </div>

                        <div
                          className="
                            min-w-0
                            flex-1
                          "
                        >
                          <div
                            className="
                              flex
                              flex-col
                              gap-1
                              sm:flex-row
                              sm:items-start
                              sm:justify-between
                            "
                          >
                            <div>
                              <p
                                className="
                                  text-xs
                                  font-semibold
                                  text-[var(--fg)]
                                "
                              >
                                {item.product_name ||
                                  item.description ||
                                  `Product ${index + 1}`}
                              </p>

                              {item.description &&
                                item.product_name &&
                                item.description !==
                                  item.product_name && (
                                  <p
                                    className="
                                      mt-0.5
                                      text-[10px]
                                      text-[var(--text-soft)]
                                    "
                                  >
                                    {
                                      item.description
                                    }
                                  </p>
                                )}
                            </div>

                            <p
                              className="
                                text-sm
                                font-bold
                                text-[var(--primary)]
                              "
                            >
                              {formatCurrency(
                                subtotal,
                              )}
                            </p>
                          </div>

                          <div
                            className="
                              mt-3
                              grid
                              grid-cols-2
                              gap-2
                              sm:grid-cols-4
                            "
                          >
                            <div>
                              <p
                                className="
                                  text-[9px]
                                  uppercase
                                  tracking-[0.1em]
                                  text-[var(--text-soft)]
                                "
                              >
                                Qty
                              </p>

                              <p
                                className="
                                  mt-0.5
                                  text-xs
                                  font-medium
                                  text-[var(--fg)]
                                "
                              >
                                {quantity}{" "}
                                {item.unit ||
                                  ""}
                              </p>
                            </div>

                            <div>
                              <p
                                className="
                                  text-[9px]
                                  uppercase
                                  tracking-[0.1em]
                                  text-[var(--text-soft)]
                                "
                              >
                                Harga
                              </p>

                              <p
                                className="
                                  mt-0.5
                                  text-xs
                                  font-medium
                                  text-[var(--fg)]
                                "
                              >
                                {formatCurrency(
                                  unitPrice,
                                )}
                              </p>
                            </div>

                            <div>
                              <p
                                className="
                                  text-[9px]
                                  uppercase
                                  tracking-[0.1em]
                                  text-[var(--text-soft)]
                                "
                              >
                                Diskon
                              </p>

                              <p
                                className="
                                  mt-0.5
                                  text-xs
                                  font-medium
                                  text-[var(--fg)]
                                "
                              >
                                {formatCurrency(
                                  discount,
                                )}
                              </p>
                            </div>

                            <div>
                              <p
                                className="
                                  text-[9px]
                                  uppercase
                                  tracking-[0.1em]
                                  text-[var(--text-soft)]
                                "
                              >
                                Pajak
                              </p>

                              <p
                                className="
                                  mt-0.5
                                  text-xs
                                  font-medium
                                  text-[var(--fg)]
                                "
                              >
                                {formatCurrency(
                                  tax,
                                )}
                              </p>
                            </div>
                          </div>

                          {item.notes && (
                            <div
                              className="
                                mt-3
                                rounded-lg
                                bg-[var(--surface-soft)]
                                px-3
                                py-2
                              "
                            >
                              <p
                                className="
                                  text-[10px]
                                  leading-5
                                  text-[var(--text-muted)]
                                "
                              >
                                {item.notes}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          ) : (
            <div
              className="
                rounded-xl
                border
                border-dashed
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-4
                py-8
                text-center
              "
            >
              <Package
                size={22}
                className="
                  mx-auto
                  text-[var(--text-soft)]
                "
              />

              <p
                className="
                  mt-2
                  text-xs
                  font-medium
                  text-[var(--fg)]
                "
              >
                Belum ada product
              </p>
            </div>
          )}
        </DetailSection>

        {/* =================================================
            TOTAL
        ================================================= */}

        <DetailSection
          title="Ringkasan Pembayaran"
          description="Rincian nilai purchase order."
        >
          <div
            className="
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              p-4
            "
          >
            <div className="space-y-3">
              <div
                className="
                  flex
                  items-center
                  justify-between
                  gap-4
                  text-xs
                "
              >
                <span className="text-[var(--text-soft)]">
                  Subtotal
                </span>

                <span className="font-medium text-[var(--fg)]">
                  {formatCurrency(
                    purchaseOrder.subtotal,
                  )}
                </span>
              </div>

              <div
                className="
                  flex
                  items-center
                  justify-between
                  gap-4
                  text-xs
                "
              >
                <span className="text-[var(--text-soft)]">
                  Diskon
                </span>

                <span className="font-medium text-[var(--fg)]">
                  {formatCurrency(
                    purchaseOrder.discount,
                  )}
                </span>
              </div>

              <div
                className="
                  flex
                  items-center
                  justify-between
                  gap-4
                  text-xs
                "
              >
                <span className="text-[var(--text-soft)]">
                  Pajak
                </span>

                <span className="font-medium text-[var(--fg)]">
                  {formatCurrency(
                    purchaseOrder.tax,
                  )}
                </span>
              </div>

              <div
                className="
                  flex
                  items-center
                  justify-between
                  gap-4
                  text-xs
                "
              >
                <span className="text-[var(--text-soft)]">
                  Pengiriman
                </span>

                <span className="font-medium text-[var(--fg)]">
                  {formatCurrency(
                    purchaseOrder.shipping_cost,
                  )}
                </span>
              </div>

              <div
                className="
                  border-t
                  border-[var(--border-soft)]
                  pt-3
                "
              >
                <div
                  className="
                    flex
                    items-center
                    justify-between
                    gap-4
                  "
                >
                  <span
                    className="
                      text-xs
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Grand Total
                  </span>

                  <span
                    className="
                      text-lg
                      font-bold
                      text-[var(--primary)]
                    "
                  >
                    {formatCurrency(
                      purchaseOrder.grand_total,
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </DetailSection>

        {/* =================================================
            APPROVAL
        ================================================= */}

        <DetailSection
          title="Approval"
          description="Informasi persetujuan purchase order."
        >
          <div
            className="
              grid
              grid-cols-1
              gap-3
              sm:grid-cols-2
            "
          >
            <InfoItem
              icon={
                <UserRound
                  size={15}
                />
              }
              label="Disetujui Oleh"
              value={
                purchaseOrder.approved_by ||
                "-"
              }
            />

            <InfoItem
              icon={
                <CalendarDays
                  size={15}
                />
              }
              label="Waktu Persetujuan"
              value={formatDateTime(
                purchaseOrder.approved_at,
              )}
            />
          </div>
        </DetailSection>

        {/* =================================================
            NOTES
        ================================================= */}

        <DetailSection
          title="Catatan"
          description="Catatan tambahan purchase order."
        >
          <div
            className="
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-4
              py-3
            "
          >
            <p
              className="
                whitespace-pre-wrap
                text-sm
                leading-6
                text-[var(--fg)]
              "
            >
              {purchaseOrder.notes?.trim() ||
                "Tidak ada catatan."}
            </p>
          </div>
        </DetailSection>

        {/* =================================================
            SYSTEM INFO
        ================================================= */}

        <DetailSection
          title="Informasi Sistem"
          description="Informasi pencatatan purchase order."
        >
          <div
            className="
              grid
              grid-cols-1
              gap-3
              sm:grid-cols-2
            "
          >
            <InfoItem
              icon={
                <CalendarDays
                  size={15}
                />
              }
              label="Dibuat"
              value={formatDateTime(
                purchaseOrder.created_at,
              )}
            />

            <InfoItem
              icon={
                <CalendarDays
                  size={15}
                />
              }
              label="Terakhir Diperbarui"
              value={formatDateTime(
                purchaseOrder.updated_at,
              )}
            />
          </div>
        </DetailSection>
      </div>
    </Drawer>
  );
}