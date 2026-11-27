//===============================================================================
// apps\web\shared\unit-features\products\product-form\ProductSupplierSection.tsx
//===============================================================================

"use client";

import {
  Building2,
  MapPin,
  Phone,
  Truck,
} from "lucide-react";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import type {
  SelectOption,
  Supplier,
} from "../products-create/types/productCreate.types";

type ProductSupplierSectionProps = {
  supplierId: string | null;
  suppliers: Supplier[];
  selectedSupplier?: Supplier;

  onSupplierChange: (
    supplierId: string
  ) => void;

  readOnly?: boolean;
};

export default function ProductSupplierSection({
  supplierId,
  suppliers,
  selectedSupplier,
  onSupplierChange,
  readOnly = false,
}: ProductSupplierSectionProps) {
  const supplierOptions: SelectOption[] =
    suppliers.map((supplier) => ({
      value: supplier.supplier_uuid,
      label: supplier.name,
    }));

  return (
    <Section
      eyebrow="05"
      icon={<Truck size={18} />}
      title="Supplier"
      description="Hubungkan produk dengan supplier untuk memudahkan pembelian dan pengelolaan pemasok."
    >
      <div className="space-y-5">

        {/* =================================================
            SUPPLIER
        ================================================= */}

        {!readOnly && (
          <SearchableSelect
            label="Supplier"
            options={supplierOptions}
            value={supplierId ?? ""}
            onChange={(value) =>
              onSupplierChange(
                String(value ?? "")
              )
            }
            placeholder="Pilih supplier..."
          />
        )}

        {/* =================================================
            PREVIEW SUPPLIER
        ================================================= */}

        {readOnly && selectedSupplier && (
          <SupplierCard
            supplier={selectedSupplier}
          />
        )}

        {/* =================================================
            EDIT / CREATE SELECTED SUPPLIER INFO
        ================================================= */}

        {!readOnly && selectedSupplier && (
          <SupplierCard
            supplier={selectedSupplier}
          />
        )}

        {/* =================================================
            EMPTY STATE
        ================================================= */}

        {!selectedSupplier && (
          <div
            className="
              flex
              items-center
              gap-3
              rounded-2xl
              border
              border-dashed
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-4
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
                bg-[var(--surface)]
                text-[var(--text-soft)]
              "
            >
              <Truck size={15} />
            </div>

            <p className="text-xs leading-5 text-[var(--text-soft)]">
              Supplier bersifat opsional. Pilih supplier jika
              produk ini memiliki pemasok utama.
            </p>
          </div>
        )}

      </div>
    </Section>
  );
}

/* ===================================================
   SUPPLIER CARD
=================================================== */

function SupplierCard({
  supplier,
}: {
  supplier: Supplier;
}) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-5
      "
    >
      <div className="flex items-start gap-4">

        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-xl
            border
            border-[var(--brand-primary-soft)]
            bg-[var(--brand-primary-soft)]
            text-[var(--brand-primary)]
          "
        >
          <Building2 size={18} />
        </div>

        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center gap-2">

            <h3 className="text-sm font-semibold text-[var(--fg)]">
              {supplier.name}
            </h3>

            {supplier.type && (
              <span
                className="
                  rounded-full
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  px-2.5
                  py-1
                  text-[10px]
                  font-medium
                  text-[var(--text-soft)]
                "
              >
                {supplier.type}
              </span>
            )}

          </div>

          {(supplier.phone ||
            supplier.address) && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">

              {supplier.phone && (
                <SupplierInfo
                  icon={
                    <Phone size={14} />
                  }
                  label="Telepon"
                  value={
                    supplier.phone
                  }
                />
              )}

              {supplier.address && (
                <SupplierInfo
                  icon={
                    <MapPin size={14} />
                  }
                  label="Alamat"
                  value={
                    supplier.address
                  }
                />
              )}

            </div>
          )}

        </div>
      </div>
    </div>
  );
}

/* ===================================================
   SUPPLIER INFO
=================================================== */

function SupplierInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">

      <div
        className="
          mt-0.5
          shrink-0
          text-[var(--text-soft)]
        "
      >
        {icon}
      </div>

      <div className="min-w-0">

        <p className="text-[10px] font-medium text-[var(--text-soft)]">
          {label}
        </p>

        <p className="mt-0.5 truncate text-xs font-medium text-[var(--fg)]">
          {value}
        </p>

      </div>
    </div>
  );
}

/* ===================================================
   SECTION
=================================================== */

function Section({
  eyebrow,
  icon,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="
        overflow-hidden
        rounded-3xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        shadow-[0_8px_30px_rgba(15,23,42,0.035)]
        backdrop-blur-xl
      "
    >
      <div className="p-6 md:p-7">

        <div className="mb-7 flex items-start gap-4">

          {icon && (
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              {icon}
            </div>
          )}

          <div className="min-w-0 flex-1">

            <div className="flex items-center gap-2">

              {eyebrow && (
                <span
                  className="
                    text-[10px]
                    font-bold
                    tracking-[0.12em]
                    text-[var(--brand-primary)]
                  "
                >
                  {eyebrow}
                </span>
              )}

              <h2 className="text-base font-semibold text-[var(--fg)]">
                {title}
              </h2>

            </div>

            {description && (
              <p className="mt-1 max-w-3xl text-xs leading-5 text-[var(--text-soft)]">
                {description}
              </p>
            )}

          </div>
        </div>

        {children}

      </div>
    </div>
  );
}