//======================================================
// apps/web/shared/unit-features/products/product-variants/ProductVariants.tsx
//======================================================

"use client";

import { useState } from "react";

import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Layers3,
  Package,
  Save,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import ProductOverview from "./components/ProductOverview";
import VariantAnalysis from "./components/VariantAnalysis";
import VariantForm from "./components/VariantForm";
import useProductVariants from "./hooks/useProductVariants";
import type { ProductVariantsProps } from "./types/productVariants.types";

/* ======================================================
   TYPES
====================================================== */

type AttributeType =
  | "warna"
  | "ukuran"
  | "dimensi";

/* ======================================================
   COMPONENT
====================================================== */

export default function ProductVariants(
  props: ProductVariantsProps
) {
  const {
    product,
    productUnits,
    warehouseOptions,
    showcaseOptions,
    variants,
    nextVariantNumber,
    stats,
    loading,
    saving,
    setVariantField,
    setVariantAttribute,
    addVariant,
    removeVariant,
    addUnit,
    removeUnit,
    setUnitField,
    handleSave,
    goBack,
  } = useProductVariants(props);

  /* ====================================================
     GLOBAL ATTRIBUTE TYPE

     Satu produk hanya boleh menggunakan satu jenis
     atribut untuk seluruh variant.

     Default:
     Ukuran

     Jika data existing sudah memiliki atribut,
     gunakan atribut yang sudah tersimpan.
  ==================================================== */

  const [
    attributeType,
    setAttributeType,
  ] = useState<AttributeType>("ukuran");

  const existingAttributeType =
    product?.variants?.reduce<
      AttributeType | null
    >((result, variant) => {
      if (result) {return result;}
      if (variant.attributes?.warna) {return "warna";}
      if (variant.attributes?.ukuran) {return "ukuran";}
      if (variant.attributes?.dimensi) {return "dimensi";}
      return null;
    }, null);

  const effectiveAttributeType =
    existingAttributeType ||
    attributeType;

  /* ====================================================
     CHANGE GLOBAL ATTRIBUTE TYPE

     Ketika variant pertama mengganti jenis atribut,
     seluruh variant dibersihkan dari atribut lama.

     Contoh:

     Variant 1 = Ukuran
     Variant 2 = Ukuran
     Variant 3 = Ukuran

     lalu Variant 1 memilih Warna.

     Hasil:

     Variant 1 = Warna
     Variant 2 = Warna
     Variant 3 = Warna

     Nilai atribut lama dihapus agar tidak ada data
     campuran seperti:
     warna + ukuran sekaligus.
  ==================================================== */

  const handleAttributeTypeChange = (
    type: AttributeType
  ) => {
    setAttributeType(type);

    variants.forEach(
      (_, variantIndex) => {
        setVariantAttribute(variantIndex, "warna", "");
        setVariantAttribute(variantIndex, "ukuran", "");
        setVariantAttribute(variantIndex, "dimensi", "");
      }
    );
  };

  /* ====================================================
     LOADING
  ==================================================== */

  if (loading) {
    return <LoadingState />;
  }

  /* ====================================================
     VIEW
  ==================================================== */

  return (
    <div className="min-h-screen px-3 pb-36">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* =================================================
            HEADER
        ================================================= */}

        <PageHeader
          title="Variant Produk"
          subtitle="Kelola turunan produk, harga, stok, atribut, dan satuan."
          icon={<Layers3 size={24} />}
          className="mt-3"
          actions={
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={goBack}
              disabled={saving}
            >
              Kembali
            </ActionButton>
          }
        />

        {/* =================================================
            MAIN
        ================================================= */}

        <div className="space-y-6">

          {/* =================================================
              TOP ROW
          ================================================= */}

          <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-3">

            {/* =================================================
                PRODUK INDUK
            ================================================= */}

            <div className="h-full xl:col-span-2 [&>section]:h-full">
              <SectionShell
                number="01"
                icon={Package}
                title="Produk Induk"
                description="Informasi produk utama yang menjadi dasar seluruh variant."
              >
                <ProductOverview
                  product={product}
                />
              </SectionShell>
            </div>

            {/* =================================================
                LIVE ANALYSIS
            ================================================= */}

            <div className="h-full">
              <SectionShell
                number="02"
                icon={Layers3}
                title="Live Analysis"
                description="Pantau kesiapan variant sebelum disimpan."
                contentClassName="px-0 pt-3 pb-1"
              >
                <VariantAnalysis
                  product={product}
                  stats={stats}
                />
              </SectionShell>
            </div>
          </div>

          {/* =================================================
              KONFIGURASI VARIANT
          ================================================= */}

          <SectionShell
            number="03"
            icon={Layers3}
            title="Konfigurasi Variant"
            description="Tentukan identitas, satuan dasar, harga, stok, atribut, dan satuan konversi untuk setiap variant."
          >
              <div className="space-y-4">
                {variants.map(
                  (
                    variant,
                    index
                  ) => {
                    if (
                      props.isCreate &&
                      index !== variants.length - 1
                    ) {
                      return null;
                    }

                    return (
                    
                    <VariantForm
                      key={variant.id || `variant-${index}`}
                      variant={{...variant, name: product?.name || "",}}
                      index={index}
                      variantNumber={props.isCreate ? nextVariantNumber + index : index + 1}                      
                      canRemove={variants.length > 1}
                      isLastVariant={index === variants.length - 1}
                      isEditVariant={Boolean(props.variantId) || Boolean(props.isPreview)}
                      productUnits={productUnits}
                      warehouseOptions={warehouseOptions} 
                      showcaseOptions={showcaseOptions}                                      
                      /*
                      * Jenis atribut global.
                      * Semua VariantForm menerima nilai
                      * yang sama.
                      */
                      attributeType={effectiveAttributeType}

                      /*
                      * Hanya Variant #1 yang menjadi
                      * pengendali jenis atribut.
                      */
                      onAttributeTypeChange={index === 0 ? handleAttributeTypeChange : () => {}}
                      isAttributeTypeLocked={Boolean(existingAttributeType) && (props.isCreate || index !== 0)}
                      onAddVariant={addVariant}
                      onSetField={(key, value) => setVariantField(index, key, value)}
                      onSetAttribute={(key, value) => setVariantAttribute(index, key, value)}
                      onRemove={() => removeVariant(index)}
                      onAddUnit={() => addUnit(index)}
                      onRemoveUnit={(unitIndex) => removeUnit(index, unitIndex)}
                      onSetUnitField={(unitIndex, key, value) => setUnitField(index, unitIndex, key, value)}
                    />
                  )
                }
              )}
            </div>
          </SectionShell>
        </div>
      </div>

      {/* ==================================================
          STICKY ACTION
      ================================================== */}

      <StickyActionBar
        incompleteCount={
          stats.incompleteCount
        }
        saving={saving}
        onBack={goBack}
        onSave={handleSave}
      />
    </div>
  );
}

/* ======================================================
   SECTION SHELL
====================================================== */

function SectionShell({
  number,
  icon: Icon,
  title,
  description,
  children,
  contentClassName = "",
}: {
  number: string;
  icon: React.ElementType;
  title: string;
  description?: string;
  children: React.ReactNode;
  contentClassName?: string;
}) {
  return (
    <GlassCard
      className="
        h-full
        overflow-hidden
        border-[var(--border-soft)]
        bg-[var(--card)]
        shadow-[0_16px_50px_rgba(15,23,42,0.05)]
      "
    >
      {/* Header */}

      <div
        className="
          border-b
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]/45
          px-5 py-4
          md:px-6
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
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-2xl
              border
              border-[var(--brand-primary)]/15
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            "
          >
            <Icon size={18} />
          </div>

          <div className="min-w-0">
            <div
              className="
                flex
                items-center
                gap-2
              "
            >
              <span
                className="
                  text-[9px]
                  font-black
                  tracking-[0.18em]
                  text-[var(--brand-primary)]
                "
              >
                {number}
              </span>

              <h3
                className="
                  text-sm
                  font-black
                  text-[var(--fg)]
                "
              >
                {title}
              </h3>
            </div>

            {description && (
              <p
                className="
                  mt-1
                  text-[10px]
                  leading-relaxed
                  text-[var(--text-soft)]
                "
              >
                {description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Content */}

      <div
        className={
          contentClassName ||
          "px-1 pt-3 pb-1"
        }
      >
        {children}
      </div>
    </GlassCard>
  );
}

/* ======================================================
   STICKY ACTION BAR
====================================================== */

function StickyActionBar({
  incompleteCount,
  saving,
  onBack,
  onSave,
}: {
  incompleteCount: number;
  saving: boolean;
  onBack: () => void;
  onSave: () => void;
}) {
  const isComplete =
    incompleteCount === 0;

  return (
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
          px-3 py-4
          shadow-lg
          backdrop-blur-xl
        "
      >
        <div
          className="
            flex
            flex-col
            gap-3
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          {/* =================================================
              STATUS
          ================================================= */}

          <div
            className="
              flex
              min-w-0
              items-center
              gap-3
            "
          >
            <div
              className={[
                "flex h-9 w-9 shrink-0",
                "items-center justify-center",
                "rounded-xl",
                isComplete
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-amber-50 text-amber-600",
              ].join(" ")}
            >
              {isComplete ? (
                <CheckCircle2 size={17} />
              ) : (
                <AlertTriangle size={17} />
              )}
            </div>

            <div className="min-w-0">
              <p
                className="
                  truncate
                  text-xs
                  font-black
                  text-[var(--fg)]
                "
              >
                {isComplete
                  ? "Semua variant siap disimpan"
                  : `${incompleteCount} variant belum lengkap`}
              </p>

              <p
                className="
                  hidden
                  text-[10px]
                  text-[var(--text-soft)]
                  sm:block
                "
              >
                Periksa kembali data sebelum
                menyimpan konfigurasi.
              </p>
            </div>
          </div>

          {/* =================================================
              ACTIONS
          ================================================= */}

          <div
            className="
              flex
              items-center
              justify-end
              gap-2
            "
          >
            <ActionButton
              icon={Save}
              loading={saving}
              onClick={onSave}
            >
              Simpan Semua
            </ActionButton>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

/* ======================================================
   LOADING
====================================================== */

function LoadingState() {
  return (
    <div className="min-h-[70vh] px-3 py-10">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}

        <div
          className="
            h-20
            animate-pulse
            rounded-[28px]
            bg-[var(--surface-soft)]
          "
        />

        {/* Hero */}

        <div
          className="
            h-40
            animate-pulse
            rounded-[32px]
            bg-[var(--surface-soft)]
          "
        />

        {/* Main */}

        <div
          className="
            grid
            grid-cols-1
            gap-6
            xl:grid-cols-3
          "
        >
          <div
            className="
              h-[520px]
              animate-pulse
              rounded-[32px]
              bg-[var(--surface-soft)]
              xl:col-span-2
            "
          />

          <div
            className="
              h-[520px]
              animate-pulse
              rounded-[32px]
              bg-[var(--surface-soft)]
            "
          />

          <div
            className="
              h-[700px]
              animate-pulse
              rounded-[32px]
              bg-[var(--surface-soft)]
              xl:col-span-3
            "
          />
        </div>
      </div>
    </div>
  );
}
