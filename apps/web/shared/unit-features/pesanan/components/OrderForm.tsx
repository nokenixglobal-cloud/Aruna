//==================================================================
// apps\web\shared\unit-features\pesanan\Orders\components\OrderForm.tsx
//==================================================================

"use client";

import type { ReactNode } from "react";

import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  CreditCard,
  FileText,
  Hash,
  Mail,
  MapPin,
  Phone,
  ReceiptText,
  User,
  UserRound,
  WalletCards,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import TextInput from "@/components/ui/forms/TextInput";
import PageHeader from "@/components/ui/common/PageHeader";

import type {
  OrderFormData,
  OrderItemFormData,
  OrderMode,
} from "../types/Orders.types";

//==================================================================
// PROPS
//==================================================================

export type OrderFormProps = {
  mode: OrderMode;

  loading: boolean;

  editId: string | null;

  form: OrderFormData;

  onClose: () => void;

  onSave: () => void;

  onChange: <
    K extends keyof OrderFormData,
  >(
    field: K,
    value: OrderFormData[K],
  ) => void;

  onCustomerChange: (
    field:
      | "name"
      | "phone"
      | "email"
      | "address",
    value: string,
  ) => void;

  onPicChange: (
    field:
      | "id"
      | "name"
      | "phone",
    value: string,
  ) => void;

  onItemsChange?: (
    items: OrderItemFormData[],
  ) => void;

  children?: ReactNode;
};

//==================================================================
// COMPONENT
//==================================================================

export default function OrderForm({
  mode,
  loading,
  editId,
  form,
  onClose,
  onSave,
  onChange,
  onCustomerChange,
  onPicChange,
  children,
}: OrderFormProps) {
  const isEdit =
    Boolean(editId);

  return (
    <div
      className="
        min-h-screen
        w-full
        bg-[var(--surface)]
        px-3
        pb-32
        text-[var(--fg)]
        sm:px-4
      "
    >
      {/* ==========================================================
          HEADER
      ========================================================== */}

      <div className="mb-6">
        <PageHeader
          title={isEdit ? "Edit Pesanan" : "Buat Pesanan"}
          subtitle={mode === "TENANT" ? "Pesanan Tenant" : "Pesanan Unit"}
          icon={isEdit ? <ReceiptText size={22} /> : <ClipboardList size={22} />}
          gradient
          actions={
            <div className="flex shrink-0 items-center gap-2">
              <ActionButton
                variant="outline"
                icon={<ArrowLeft size={16} />}
                onClick={onClose}
                disabled={loading}
              >
                <span className="hidden sm:inline">Batal</span>
                <span className="sm:hidden">Kembali</span>
              </ActionButton>

              <ActionButton
                onClick={onSave}
                disabled={loading}
              >
                {loading ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan Pesanan"}
              </ActionButton>
            </div>
          }
        />
      </div>

      {/* ==========================================================
          CONTENT
      ========================================================== */}

      <div>
        <div className="space-y-5">
          {/* ======================================================
              ORDER INFO
          ====================================================== */}

          <GlassCard className="space-y-4 p-4">
            <SectionTitle
              icon={
                <FileText
                  size={17}
                />
              }
              title="Informasi Pesanan"
            />

            <div
              className="
                grid
                grid-cols-1
                gap-4
                md:grid-cols-3
              "
            >
              <TextInput
                label="Nomor Order"
                value={
                  form.order_number
                }
                placeholder="Otomatis jika dikosongkan"
                icon={
                  <Hash
                    size={17}
                  />
                }
                onChange={(
                  value,
                ) =>
                  onChange(
                    "order_number",
                    String(
                      value,
                    ),
                  )
                }
              />

              <TextInput
                type="date"
                label="Tanggal Order"
                value={
                  form.order_date
                }
                placeholder="Pilih tanggal order"
                icon={
                  <CalendarDays
                    size={17}
                  />
                }
                onChange={(
                  value,
                ) =>
                  onChange(
                    "order_date",
                    String(
                      value,
                    ),
                  )
                }
              />

              <TextInput
                label="Status"
                value={
                  form.status
                }
                placeholder="Masukkan status pesanan"
                icon={
                  <ClipboardList
                    size={17}
                  />
                }
                onChange={(
                  value,
                ) =>
                  onChange(
                    "status",
                    String(
                      value,
                    ),
                  )
                }
              />
            </div>
          </GlassCard>

          {/* ======================================================
              CUSTOMER
          ====================================================== */}

          <GlassCard className="space-y-4 p-4">
            <SectionTitle
              icon={
                <User
                  size={17}
                />
              }
              title="Customer"
            />

            <div
              className="
                grid
                grid-cols-1
                gap-4
                md:grid-cols-2
              "
            >
              <TextInput
                label="Nama Customer"
                value={
                  form.customer.name
                }
                placeholder="Masukkan nama customer"
                icon={
                  <UserRound
                    size={17}
                  />
                }
                onChange={(
                  value,
                ) =>
                  onCustomerChange(
                    "name",
                    String(
                      value,
                    ),
                  )
                }
              />

              <TextInput
                label="No. Telepon"
                value={
                  form.customer.phone
                }
                placeholder="08xxxxxxxxxx"
                icon={
                  <Phone
                    size={17}
                  />
                }
                onChange={(
                  value,
                ) =>
                  onCustomerChange(
                    "phone",
                    String(
                      value,
                    ),
                  )
                }
              />

              <TextInput
                type="email"
                label="Email"
                value={
                  form.customer.email
                }
                placeholder="customer@email.com"
                icon={
                  <Mail
                    size={17}
                  />
                }
                onChange={(
                  value,
                ) =>
                  onCustomerChange(
                    "email",
                    String(
                      value,
                    ),
                  )
                }
              />

              <TextInput
                label="Alamat"
                value={
                  form.customer.address
                }
                placeholder="Masukkan alamat customer"
                icon={
                  <MapPin
                    size={17}
                  />
                }
                onChange={(
                  value,
                ) =>
                  onCustomerChange(
                    "address",
                    String(
                      value,
                    ),
                  )
                }
              />
            </div>
          </GlassCard>

          {/* ======================================================
              PIC
          ====================================================== */}

          <GlassCard className="space-y-4 p-4">
            <SectionTitle
              icon={
                <UserRound
                  size={17}
                />
              }
              title="PIC"
            />

            <div
              className="
                grid
                grid-cols-1
                gap-4
                md:grid-cols-3
              "
            >
              <TextInput
                label="PIC ID"
                value={
                  form.pic.id
                }
                placeholder="Masukkan UUID PIC"
                icon={
                  <Hash
                    size={17}
                  />
                }
                onChange={(
                  value,
                ) =>
                  onPicChange(
                    "id",
                    String(
                      value,
                    ),
                  )
                }
              />

              <TextInput
                label="Nama PIC"
                value={
                  form.pic.name
                }
                placeholder="Masukkan nama PIC"
                icon={
                  <UserRound
                    size={17}
                  />
                }
                onChange={(
                  value,
                ) =>
                  onPicChange(
                    "name",
                    String(
                      value,
                    ),
                  )
                }
              />

              <TextInput
                label="No. Telepon PIC"
                value={
                  form.pic.phone
                }
                placeholder="08xxxxxxxxxx"
                icon={
                  <Phone
                    size={17}
                  />
                }
                onChange={(
                  value,
                ) =>
                  onPicChange(
                    "phone",
                    String(
                      value,
                    ),
                  )
                }
              />
            </div>
          </GlassCard>

          {/* ======================================================
              ITEMS
          ====================================================== */}

          <GlassCard className="space-y-4 p-4">
            <SectionTitle
              icon={
                <ClipboardList
                  size={17}
                />
              }
              title="Item Pesanan"
            />

            {children ? (
              children
            ) : (
              <div
                className="
                  rounded-xl
                  border
                  border-dashed
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  p-6
                  text-center
                  text-sm
                  text-[var(--text-soft)]
                "
              >
                Item builder akan
                ditampilkan di sini.
              </div>
            )}
          </GlassCard>

          {/* ======================================================
              PICKUP / DEADLINE
          ====================================================== */}

          <GlassCard className="space-y-4 p-4">
            <SectionTitle
              icon={
                <CalendarDays
                  size={17}
                />
              }
              title="Pickup / Deadline"
            />

            <div
              className="
                grid
                grid-cols-1
                gap-4
                md:grid-cols-2
              "
            >
              <TextInput
                type="date"
                label="Tanggal Pickup"
                value={
                  form.pickup_date
                }
                placeholder="Pilih tanggal pickup"
                icon={
                  <CalendarDays
                    size={17}
                  />
                }
                onChange={(
                  value,
                ) =>
                  onChange(
                    "pickup_date",
                    String(
                      value,
                    ),
                  )
                }
              />

              <TextInput
                type="time"
                label="Waktu Pickup"
                value={
                  form.pickup_time
                }
                placeholder="Pilih waktu pickup"
                icon={
                  <CalendarDays
                    size={17}
                  />
                }
                onChange={(
                  value,
                ) =>
                  onChange(
                    "pickup_time",
                    String(
                      value,
                    ),
                  )
                }
              />
            </div>
          </GlassCard>

          {/* ======================================================
              NOTES
          ====================================================== */}

          <GlassCard className="space-y-4 p-4">
            <SectionTitle
              icon={
                <FileText
                  size={17}
                />
              }
              title="Catatan"
            />

            <TextInput
              label="Catatan Pesanan"
              value={
                form.notes
              }
              placeholder="Tambahkan catatan atau keterangan pesanan..."
              icon={
                <FileText
                  size={17}
                />
              }
              onChange={(
                value,
              ) =>
                onChange(
                  "notes",
                  String(
                    value,
                  ),
                )
              }
            />
          </GlassCard>

          {/* ======================================================
              PAYMENT
          ====================================================== */}

          <GlassCard className="space-y-4 p-4">
            <SectionTitle
              icon={
                <CreditCard
                  size={17}
                />
              }
              title="Pembayaran"
            />

            <div
              className="
                grid
                grid-cols-1
                gap-4
                md:grid-cols-2
                lg:grid-cols-4
              "
            >
              <TextInput
                label="Total"
                value={
                  form.total_amount
                }
                variant="soft"
                format="thousand"
                className="text-right"
                placeholder="0"
                icon={
                  <WalletCards
                    size={17}
                  />
                }
                prefix="Rp"
                onChange={(
                  value,
                ) =>
                  onChange(
                    "total_amount",
                    String(
                      value,
                    ),
                  )
                }
              />

              <TextInput
                label="DP"
                value={
                  form.dp_amount
                }
                variant="soft"
                format="thousand"
                className="text-right"
                placeholder="0"
                icon={
                  <WalletCards
                    size={17}
                  />
                }
                prefix="Rp"
                onChange={(
                  value,
                ) =>
                  onChange(
                    "dp_amount",
                    String(
                      value,
                    ),
                  )
                }
              />

              <TextInput
                label="Pajak"
                value={
                  form.tax_amount
                }
                variant="soft"
                format="thousand"
                className="text-right"
                placeholder="0"
                icon={
                  <ReceiptText
                    size={17}
                  />
                }
                prefix="Rp"
                onChange={(
                  value,
                ) =>
                  onChange(
                    "tax_amount",
                    String(
                      value,
                    ),
                  )
                }
              />

              <TextInput
                label="Service"
                value={
                  form.service_amount
                }
                variant="soft"
                format="thousand"
                className="text-right"
                placeholder="0"
                icon={
                  <CreditCard
                    size={17}
                  />
                }
                prefix="Rp"
                onChange={(
                  value,
                ) =>
                  onChange(
                    "service_amount",
                    String(
                      value,
                    ),
                  )
                }
              />
            </div>
          </GlassCard>

          {/* ======================================================
              BOTTOM ACTION
          ====================================================== */}

          <div
            className="
              flex
              items-center
              justify-end
              gap-2
              border-t
              border-[var(--border-soft)]
              pt-5
            "
          >
            <ActionButton
              variant="outline"
              onClick={
                onClose
              }
              disabled={
                loading
              }
            >
              Batal
            </ActionButton>

            <ActionButton
              onClick={
                onSave
              }
              disabled={
                loading
              }
            >
              {loading
                ? "Menyimpan..."
                : isEdit
                  ? "Simpan Perubahan"
                  : "Simpan Pesanan"}
            </ActionButton>
          </div>
        </div>
      </div>
    </div>
  );
}

//==================================================================
// SECTION TITLE
//==================================================================

function SectionTitle({
  icon,
  title,
}: {
  icon: ReactNode;
  title: string;
}) {
  return (
    <div
      className="
        flex
        items-center
        gap-2
        text-sm
        font-semibold
      "
    >
      <span
        className="
          flex
          h-7
          w-7
          items-center
          justify-center
          rounded-lg
          bg-[var(--surface-soft)]
          text-[var(--brand-primary)]
        "
      >
        {icon}
      </span>

      <span>
        {title}
      </span>
    </div>
  );
}
