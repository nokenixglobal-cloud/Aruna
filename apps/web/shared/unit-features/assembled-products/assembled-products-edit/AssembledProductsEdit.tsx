//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-edit\AssembledProductsEdit.tsx
//===============================================================================

"use client";

import {
  useState,
  type ReactNode,
} from "react";

import {
  ArrowLeft,
  Boxes,
  CheckCircle2,
  Layers,
  Save,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";

import AssembledProductBasicForm from "../form/AssembledProductBasicForm";
import AssembledProductMaterialForm from "../form/AssembledProductMaterialForm";
import AssembledProductCostForm from "../form/AssembledProductCostForm";
import AssembledProductMediaForm from "../form/AssembledProductMediaForm";

import AssembledProductEditConfirmModal from "./components/AssembledProductEditConfirmModal";
import useAssembledProductEdit from "./hooks/useAssembledProductEdit";

import {
  formatCurrency,
} from "./utils/assembledProductEdit.utils";

import type {
  AssembledProductEditProps,
} from "./types/assembledProductEdit.types";

/* ============================================================
   PAGE
============================================================ */

export default function AssembledProductsEdit({
  mode = "UNIT",
  entityId,
  productId,
  companyId,
  showBackButton = true,
  onBack,
}: AssembledProductEditProps) {
  const {
    /* ========================================================
       MASTER
    ======================================================== */

    categories,
    brands,
    productTypes,
    productUnits,
    masterLoading,

    /* ========================================================
       BASIC
    ======================================================== */

    categoryId,
    productTypeId,
    brandId,
    name,
    productionType,
    baseUnit,

    setCategoryId,
    setProductTypeId,
    setBrandId,
    setName,
    setProductionType,
    setBaseUnit,

    /* ========================================================
       MEDIA & DESCRIPTION
    ======================================================== */

    shortDescription,
    description,
		gallery,
		existingMedia,

    setShortDescription,
    setDescription,
    setGallery,

    /* ========================================================
       MATERIAL
    ======================================================== */

    materials,
    materialItems,
    materialSubtotal,
    validMaterialCount,

    addMaterial,
    removeMaterial,
    updateMaterial,

    /* ========================================================
       COST
    ======================================================== */

    overheadValue,
    overheadType,
    laborValue,
    laborType,
    profitValue,
    profitType,

    setOverheadValue,
    setOverheadType,
    setLaborValue,
    setLaborType,
    setProfitValue,
    setProfitType,

    totalPrice,

    /* ========================================================
       SUBMIT
    ======================================================== */

    loading,
    handleSubmit,

    /* ========================================================
       NAVIGATION
    ======================================================== */

    router,
  } = useAssembledProductEdit({
    mode,
    entityId,
    productId,
    companyId,
    showBackButton,
    onBack,
  });

  const [confirmOpen, setConfirmOpen] =
    useState(false);

  return (
    <div className="w-full space-y-6 px-4 pb-32">
      {/* ============================================================
          HEADER
      ============================================================ */}

      <PageHeader
        title="Edit Produk Rakitan"
        subtitle="Perbarui struktur, material, biaya, dan informasi produk"
        icon={<Layers size={24} />}
        gradient
        className="mt-3"
        actions={
          showBackButton ? (
            <ActionButton
              variant="outline"
              icon={<ArrowLeft size={18} />}
              onClick={() => {
                if (onBack) {
                  onBack();
                  return;
                }

                router.back();
              }}
              disabled={loading}
            >
              Kembali
            </ActionButton>
          ) : undefined
        }
      />

      {/* ============================================================
          SUMMARY
      ============================================================ */}

      <GlassCard
        className="
          relative
          overflow-hidden
          rounded-3xl
          p-6
          md:p-7
        "
      >
        <div
          className="
            pointer-events-none
            absolute
            -right-16
            -top-20
            h-48
            w-48
            rounded-full
            bg-[var(--brand-primary-soft)]
            opacity-50
            blur-3xl
          "
        />

        <div className="relative grid gap-4 md:grid-cols-3">
          <SummaryItem
            icon={<Layers size={18} />}
            label="Produk"
            value={name || "Belum diisi"}
          />

          <SummaryItem
            icon={<Boxes size={18} />}
            label="Material"
            value={`${validMaterialCount} item`}
          />

          <SummaryItem
            icon={<CheckCircle2 size={18} />}
            label="Estimasi Harga"
            value={formatCurrency(totalPrice)}
          />
        </div>
      </GlassCard>

      {/* ============================================================
          BASIC
      ============================================================ */}

      <AssembledProductBasicForm
        categories={categories}
        productTypes={productTypes}
        brands={brands}
        productUnits={productUnits}
        categoryId={categoryId}
        productTypeId={productTypeId}
        brandId={brandId}
        name={name}
        productionType={productionType}
        baseUnit={baseUnit}
        masterLoading={masterLoading}
        onCategoryChange={(value) => {
          setCategoryId(value);
          setProductTypeId("");
        }}
        onProductTypeChange={setProductTypeId}
        onBrandChange={setBrandId}
        onNameChange={setName}
        onProductionTypeChange={setProductionType}
        onBaseUnitChange={setBaseUnit}
      />

      {/* ============================================================
          MATERIAL
      ============================================================ */}

      <AssembledProductMaterialForm
        materials={materials}
        materialItems={materialItems}
        materialSubtotal={materialSubtotal}
        onAddMaterial={addMaterial}
        onRemoveMaterial={removeMaterial}
        onUpdateMaterial={updateMaterial}
      />

      {/* ============================================================
          COST
      ============================================================ */}

      <AssembledProductCostForm
        materialSubtotal={materialSubtotal}
        overheadValue={overheadValue}
        overheadType={overheadType}
        laborValue={laborValue}
        laborType={laborType}
        profitValue={profitValue}
        profitType={profitType}
        totalPrice={totalPrice}
        onOverheadValueChange={setOverheadValue}
        onOverheadTypeChange={setOverheadType}
        onLaborValueChange={setLaborValue}
        onLaborTypeChange={setLaborType}
        onProfitValueChange={setProfitValue}
        onProfitTypeChange={setProfitType}
      />

      {/* ============================================================
          MEDIA & DESCRIPTION
      ============================================================ */}

      <AssembledProductMediaForm
        gallery={gallery}
				existingMedia={existingMedia}
        shortDescription={shortDescription}
        description={description}
        onGalleryChange={setGallery}
        onShortDescriptionChange={setShortDescription}
        onDescriptionChange={setDescription}
      />

      {/* ============================================================
          STICKY ACTION CARD
      ============================================================ */}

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
                <Save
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
                  Simpan perubahan
                </p>

                <p
                  className="
                    mt-0.5
                    text-[10px]
                    leading-4
                    text-[var(--text-soft)]
                  "
                >
                  Pastikan perubahan produk sudah
                  sesuai sebelum disimpan.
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
                sm:w-auto
              "
            >
              <ActionButton
                variant="primary"
                icon={Save}
                onClick={() =>
                  setConfirmOpen(true)
                }
                disabled={loading || masterLoading}
                loading={loading}
                size="sm"
                className="
                  min-w-[180px]
                  justify-center
                "
              >
                Simpan Perubahan
              </ActionButton>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* ============================================================
          CONFIRM MODAL
      ============================================================ */}

      <AssembledProductEditConfirmModal
        open={confirmOpen}
        loading={loading}
        name={name}
        validMaterialCount={validMaterialCount}
        totalPrice={totalPrice}
        onClose={() =>
          setConfirmOpen(false)
        }
        onConfirm={() => {
          setConfirmOpen(false);
          handleSubmit();
        }}
      />
    </div>
  );
}

/* ============================================================
   SUMMARY ITEM
============================================================ */

function SummaryItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        flex
        items-center
        gap-3
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-4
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
          rounded-xl
          border
          border-[var(--brand-primary-soft)]
          bg-[var(--brand-primary-soft)]
          text-[var(--brand-primary)]
        "
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p
          className="
            text-[11px]
            font-medium
            uppercase
            tracking-[0.08em]
            text-[var(--text-soft)]
          "
        >
          {label}
        </p>

        <p
          className="
            mt-1
            truncate
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {value}
        </p>
      </div>
    </div>
  );
}
